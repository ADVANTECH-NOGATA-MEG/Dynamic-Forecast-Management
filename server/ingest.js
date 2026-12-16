// Automatic data intake: besides manual upload, admins can register sources (a drop folder or a URL that serves CSV)
// that are polled on a schedule. Each file goes through the SAME import endpoints as a manual upload (validation,
// exceptions, audit, cache invalidation, live updates), via a loopback call as the built-in "auto-import" account.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db } from './db.js';
import { readRfqBoms } from './rfqLink.js';
import { parseEsales, applyMasterData } from './esales.js';
import { hashPassword, signToken } from './auth.js';
import { parseCsvObjects, ORDER_ALIASES, LT_ALIASES, BOM_ALIASES, FORECAST_ALIASES } from '../src/lib/csv.js';

const httpError = (status, message) => Object.assign(new Error(message), { status });
export const KINDS = {
  orders: { endpoint: '/api/orders/import', aliases: ORDER_ALIASES, required: ['orderNo', 'partNo', 'qty'], label: 'Orders' },
  forecast: { endpoint: '/api/forecast/import', aliases: FORECAST_ALIASES, required: ['partNo', 'monthKey', 'qty'], label: 'Forecast' },
  esales: { endpoint: '/api/orders/import', aliases: {}, required: [], label: 'Orders (eSales backlog, Excel)' },
  boms: { endpoint: '/api/boms/import', aliases: BOM_ALIASES, required: ['topPartNo', 'componentPartNo', 'qty'], label: 'BOM' },
  'lead-times': { endpoint: '/api/lead-times/import', aliases: LT_ALIASES, required: ['partNo', 'ltDays'], label: 'Lead times' },
};
const MAX_BYTES = 20 * 1024 * 1024;
const SERVICE_USER = 'auto-import';

let ready = false;
function init() {
  if (ready) return;
  db.exec(`CREATE TABLE IF NOT EXISTS data_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, kind TEXT NOT NULL, type TEXT NOT NULL, location TEXT NOT NULL,
    auth_token TEXT, interval_min INTEGER NOT NULL DEFAULT 60, enabled INTEGER NOT NULL DEFAULT 1, archive INTEGER NOT NULL DEFAULT 1,
    last_run_at TEXT, last_status TEXT, last_message TEXT, last_fingerprint TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS ingest_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, source_id INTEGER NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE, started_at TEXT NOT NULL DEFAULT (datetime('now')),
    trigger TEXT NOT NULL, status TEXT NOT NULL, imported INTEGER NOT NULL DEFAULT 0, rejected INTEGER NOT NULL DEFAULT 0, message TEXT);`);
  ready = true;
}

function serviceToken() {
  let u = db.prepare('SELECT * FROM users WHERE username=?').get(SERVICE_USER);
  if (!u) {
    db.prepare("INSERT INTO users (username, password_hash, role, display_name, active) VALUES (?,?,?,?,1)")
      .run(SERVICE_USER, hashPassword(crypto.randomBytes(32).toString('hex')), 'manager', 'Automatic import (system)');
    u = db.prepare('SELECT * FROM users WHERE username=?').get(SERVICE_USER);
  } else if (!u.active || u.role !== 'manager') {
    db.prepare("UPDATE users SET active=1, role='manager' WHERE id=?").run(u.id);
    u = db.prepare('SELECT * FROM users WHERE id=?').get(u.id);
  }
  return signToken(u); // nobody knows the account's password: it can only be used from here
}

async function fetchContent(src) {
  if (src.type === 'rfq-db') { // linked RFQ system: mirror its BOMs
    const rfq = readRfqBoms(path.resolve(src.location));
    return { text: JSON.stringify([rfq.rows, [...rfq.products]]), rfq };
  }
  if (src.type === 'folder') {
    const dir = path.resolve(src.location);
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`Folder not found: ${dir}`);
    const files = fs.readdirSync(dir).filter((f) => (src.kind === 'esales' ? /\.xlsx$/i : /\.csv$/i).test(f)).map((f) => ({ f, p: path.join(dir, f), m: fs.statSync(path.join(dir, f)).mtimeMs }));
    if (!files.length) return { empty: true, what: src.kind === 'esales' ? 'Excel (.xlsx)' : 'CSV' };
    files.sort((a, b) => b.m - a.m);
    const pick = files[0];
    if (fs.statSync(pick.p).size > MAX_BYTES) throw new Error('File is larger than 20 MB');
    return { text: src.kind === 'esales' ? fs.readFileSync(pick.p) : fs.readFileSync(pick.p, 'utf8'), file: pick.p };
  }
  const url = new URL(src.location);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Only http(s) URLs are supported');
  const res = await fetch(url, { headers: src.auth_token ? { Authorization: `Bearer ${src.auth_token}` } : {}, signal: AbortSignal.timeout(30_000), redirect: 'follow' });
  if (!res.ok) throw new Error(`Source answered HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('Response is larger than 20 MB');
  return { text: buf.toString('utf8') };
}

const running = new Set();
export async function runSource(id, { baseUrl, trigger = 'schedule', force = false }) {
  init();
  const src = db.prepare('SELECT * FROM data_sources WHERE id=?').get(id);
  if (!src) throw httpError(404, 'source not found');
  if (running.has(id)) throw httpError(409, 'This source is already running');
  running.add(id);
  let status = 'ok'; let message = ''; let imported = 0; let rejected = 0; let fingerprint = src.last_fingerprint;
  try {
    const kind = KINDS[src.kind];
    const got = await fetchContent(src);
    if (got.empty) { status = 'unchanged'; message = `No ${got.what} file in the folder`; } else {
      fingerprint = crypto.createHash('sha256').update(got.text).digest('hex');
      if (!force && fingerprint === src.last_fingerprint) { status = 'unchanged'; message = 'Same content as the last import'; } else {
        let rows; let payload;
        if (src.kind === 'esales') {
          const parsed = parseEsales(got.text); applyMasterData(parsed); rows = payload = parsed.orders;
        } else if (got.rfq) {
          rows = payload = got.rfq.rows;
          if (!rows.length) throw new Error('The RFQ system has no BOM lines yet');
          // keep this app's BOM equal to the RFQ system's for the models it owns: drop lines removed there, add parts that are new
          db.transaction(() => {
            const addP = db.prepare('INSERT OR IGNORE INTO products (part_no, description) VALUES (?, ?)');
            for (const [partNo, description] of got.rfq.products) addP.run(partNo, description);
            const cur = db.prepare('SELECT id, component_part_no c FROM boms WHERE top_part_no=?'); const del = db.prepare('DELETE FROM boms WHERE id=?');
            for (const top of got.rfq.tops) { const keep = got.rfq.children.get(top) ?? new Set(); for (const l of cur.all(top)) if (!keep.has(l.c)) del.run(l.id); }
            for (const [owner, keep] of got.rfq.children) { if (got.rfq.tops.includes(owner)) continue; for (const l of cur.all(owner)) if (!keep.has(l.c)) del.run(l.id); }
          })();
        } else {
          const parsed = parseCsvObjects(got.text, kind.aliases); rows = parsed.rows; payload = rows;
          const lacking = parsed.missing.filter((m) => kind.required.includes(m));
          if (lacking.length) throw new Error(`Missing column(s): ${lacking.join(', ')}`);
          if (!rows.length) throw new Error('The file has no data rows');
        }
        if (src.kind === 'forecast') {
          const byCode = new Map(db.prepare('SELECT id, code FROM customers WHERE code IS NOT NULL').all().map((c) => [c.code, c.id]));
          payload = rows.map((r) => ({ ...r, customerId: r.customerId || byCode.get(r.customerCode) }));
        }
        const r = await fetch(`${baseUrl}${kind.endpoint}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${serviceToken()}` }, body: JSON.stringify({ rows: payload }) });
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error || `Import failed (HTTP ${r.status})`);
        imported = body.imported ?? 0; rejected = body.rejected ?? 0;
        status = rejected ? 'partial' : 'ok';
        message = `${imported} rows imported${rejected ? `, ${rejected} rejected (see Exceptions)` : ''}`;
        if (got.file && src.archive) {
          const dest = path.join(path.dirname(got.file), 'processed'); fs.mkdirSync(dest, { recursive: true });
          fs.renameSync(got.file, path.join(dest, `${new Date().toISOString().replace(/[:.]/g, '-')}_${path.basename(got.file)}`));
        }
      }
    }
  } catch (e) { status = 'error'; message = e.message; } finally { running.delete(id); }
  db.prepare("UPDATE data_sources SET last_run_at=datetime('now'), last_status=?, last_message=?, last_fingerprint=? WHERE id=?").run(status, message, status === 'error' ? src.last_fingerprint : fingerprint, id);
  if (status !== 'unchanged') db.prepare('INSERT INTO ingest_runs (source_id, trigger, status, imported, rejected, message) VALUES (?,?,?,?,?,?)').run(id, trigger, status, imported, rejected, message);
  db.prepare('DELETE FROM ingest_runs WHERE source_id=? AND id NOT IN (SELECT id FROM ingest_runs WHERE source_id=? ORDER BY id DESC LIMIT 50)').run(id, id);
  return { status, message, imported, rejected };
}

export function startIngestScheduler({ baseUrl }) {
  if (process.env.AUTO_INGEST === '0') return null;
  init();
  const t = setInterval(() => {
    const due = db.prepare(`SELECT id FROM data_sources WHERE enabled=1 AND (last_run_at IS NULL OR (strftime('%s','now') - strftime('%s',last_run_at)) >= interval_min*60)`).all();
    for (const { id } of due) runSource(id, { baseUrl }).catch((e) => console.error('[ingest]', e.message));
  }, 30_000);
  t.unref();
  return t;
}

export function registerIngestRoutes(app, { verifyToken, writeAudit }) {
  init();
  const shape = (s) => ({ id: s.id, name: s.name, kind: s.kind, type: s.type, location: s.location, hasToken: !!s.auth_token, intervalMin: s.interval_min, enabled: !!s.enabled, archive: !!s.archive,
    lastRunAt: s.last_run_at, lastStatus: s.last_status, lastMessage: s.last_message });
  const clean = (b, cur = {}) => {
    const kind = b.kind ?? cur.kind; const type = b.type ?? cur.type; const location = String(b.location ?? cur.location ?? '').trim(); const name = String(b.name ?? cur.name ?? '').trim();
    if (!name) throw httpError(400, 'Name is required');
    if (!KINDS[kind]) throw httpError(400, 'Unknown data type');
    if (kind === 'esales' && type !== 'folder') throw httpError(400, 'eSales backlog is read from a folder of .xlsx files');
    if (!['folder', 'url', 'rfq-db'].includes(type)) throw httpError(400, 'Source type must be folder, url or rfq-db');
    if (type === 'rfq-db' && kind !== 'boms') throw httpError(400, 'The RFQ system link provides BOMs only');
    if (!location) throw httpError(400, 'Location is required');
    if (type === 'url') { let u; try { u = new URL(location); } catch { throw httpError(400, 'Invalid URL'); } if (!['http:', 'https:'].includes(u.protocol)) throw httpError(400, 'Only http(s) URLs are supported'); }
    const interval = Math.round(Number(b.intervalMin ?? cur.interval_min ?? 60));
    if (!(interval >= 5 && interval <= 10080)) throw httpError(400, 'Interval must be 5 minutes to 7 days');
    return { name, kind, type, location, interval, enabled: (b.enabled ?? !!cur.enabled) ? 1 : 0, archive: (b.archive ?? (cur.archive === undefined ? true : !!cur.archive)) ? 1 : 0 };
  };
  const find = (req) => { const s = db.prepare('SELECT * FROM data_sources WHERE id=?').get(Number(req.params.id)); if (!s) throw httpError(404, 'source not found'); return s; };

  app.get('/api/data-sources', verifyToken, (_req, res) => res.json({ kinds: Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, { label: v.label, required: v.required, columns: Object.keys(v.aliases) }])),
    sources: db.prepare('SELECT * FROM data_sources ORDER BY id').all().map(shape) }));
  app.post('/api/data-sources', verifyToken, (req, res) => {
    const c = clean(req.body || {});
    const r = db.prepare('INSERT INTO data_sources (name, kind, type, location, auth_token, interval_min, enabled, archive) VALUES (?,?,?,?,?,?,?,?)').run(c.name, c.kind, c.type, c.location, req.body.authToken || null, c.interval, c.enabled, c.archive);
    writeAudit(req.user.username, 'create', 'data_sources', r.lastInsertRowid, null, { name: c.name, kind: c.kind, type: c.type });
    res.status(201).json(shape(db.prepare('SELECT * FROM data_sources WHERE id=?').get(r.lastInsertRowid)));
  });
  app.put('/api/data-sources/:id', verifyToken, (req, res) => {
    const cur = find(req); const c = clean(req.body || {}, cur);
    const token = req.body.authToken === undefined ? cur.auth_token : (req.body.authToken || null);
    db.prepare('UPDATE data_sources SET name=?, kind=?, type=?, location=?, auth_token=?, interval_min=?, enabled=?, archive=?, last_fingerprint=NULL WHERE id=?').run(c.name, c.kind, c.type, c.location, token, c.interval, c.enabled, c.archive, cur.id);
    writeAudit(req.user.username, 'update', 'data_sources', cur.id, null, { name: c.name });
    res.json(shape(db.prepare('SELECT * FROM data_sources WHERE id=?').get(cur.id)));
  });
  app.delete('/api/data-sources/:id', verifyToken, (req, res) => {
    const cur = find(req); db.prepare('DELETE FROM data_sources WHERE id=?').run(cur.id);
    writeAudit(req.user.username, 'delete', 'data_sources', cur.id, { name: cur.name }, null); res.json({ ok: true });
  });
  app.post('/api/data-sources/:id/run', verifyToken, async (req, res) => {
    const cur = find(req);
    const out = await runSource(cur.id, { baseUrl: `http://127.0.0.1:${req.socket.localPort}`, trigger: `manual:${req.user.username}`, force: !!req.body?.force });
    writeAudit(req.user.username, 'run', 'data_sources', cur.id, null, out); res.json(out);
  });
  app.get('/api/data-sources/:id/runs', verifyToken, (req, res) => res.json(db.prepare('SELECT id, started_at as startedAt, trigger, status, imported, rejected, message FROM ingest_runs WHERE source_id=? ORDER BY id DESC LIMIT 50').all(find(req).id)));
}
