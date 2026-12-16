// Automatic database backups + retention policy.
// - A consistent copy of the whole SQLite database (accounts, forecast, orders, versions, audit log) is written on a schedule.
// - Pruning keeps everything recent, then one per week, then one per month for RETENTION_YEARS+ years, so forecast
//   history stays recoverable for at least five years without the folder growing forever.
// - Forecast versions and customers' forecast history younger than RETENTION_YEARS cannot be deleted by accident.
import fs from 'node:fs';
import path from 'node:path';
import { db } from './db.js';

export const RETENTION_YEARS = Math.max(5, Number(process.env.FORECAST_RETENTION_YEARS) || 5); // never below five years
const DAILY_DAYS = 14; const WEEKLY_WEEKS = 12;
const NAME_RE = /^dfms-(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})(\d{2})(?:-([\w-]+))?\.db$/;

export const backupDir = () => path.resolve(process.env.BACKUP_DIR || path.join(path.dirname(process.env.DB_PATH || path.join('data', 'app.db')), 'backups'));
const parse = (name) => { const m = NAME_RE.exec(name); return m ? { name, at: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6])), tag: m[7] || 'auto' } : null; };
const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15).replace(/^(\d{4})(\d{2})(\d{2})_/, '$1-$2-$3_');

// Pure: which backup file names survive. Exported for tests.
export function selectKeep(names, now = new Date()) {
  const items = names.map(parse).filter(Boolean).sort((a, b) => b.at - a.at);
  const keep = new Set(); const weeks = new Set(); const months = new Set();
  const day = 86_400_000;
  const keepMonthsUntil = now.getTime() - (RETENTION_YEARS * 365 + 90) * day; // monthly copies for 5 years plus a safety margin
  items.forEach((b, i) => {
    const age = now - b.at; const wk = `${b.at.getUTCFullYear()}-${Math.floor(b.at.getTime() / (7 * day))}`; const mo = `${b.at.getUTCFullYear()}-${b.at.getUTCMonth()}`;
    if (i === 0 || b.tag !== 'auto' || age <= DAILY_DAYS * day) keep.add(b.name); // newest, manual / pre-restore copies, and all recent ones
    else if (age <= WEEKLY_WEEKS * 7 * day && !weeks.has(wk)) { keep.add(b.name); weeks.add(wk); }
    else if (b.at.getTime() >= keepMonthsUntil && !months.has(mo)) { keep.add(b.name); months.add(mo); }
  });
  // the oldest copy of each month already seen in the weekly window also counts for that month
  for (const b of items) if (keep.has(b.name)) months.add(`${b.at.getUTCFullYear()}-${b.at.getUTCMonth()}`);
  return keep;
}

export function listBackups() {
  const dir = backupDir();
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map(parse).filter(Boolean).sort((a, b) => b.at - a.at)
    .map((b) => ({ name: b.name, createdAt: b.at.toISOString(), kind: b.tag, sizeBytes: fs.statSync(path.join(dir, b.name)).size }));
}

export function prune(now = new Date()) {
  const dir = backupDir(); if (!fs.existsSync(dir)) return 0;
  const names = fs.readdirSync(dir); const keep = selectKeep(names, now); let removed = 0;
  for (const n of names) if (parse(n) && !keep.has(n)) { fs.rmSync(path.join(dir, n), { force: true }); removed += 1; }
  return removed;
}

export function backupNow(tag = 'auto', now = new Date()) {
  const dir = backupDir(); fs.mkdirSync(dir, { recursive: true });
  let name = `dfms-${stamp(now)}${tag === 'auto' ? '' : `-${tag}`}.db`;
  for (let n = 1; fs.existsSync(path.join(dir, name)); n += 1) name = `dfms-${stamp(new Date(now.getTime() + n * 1000))}${tag === 'auto' ? '' : `-${tag}`}.db`; // same second: take the next free one
  const tmp = path.join(dir, `${name}.tmp`);
  fs.writeFileSync(tmp, db.serialize()); fs.renameSync(tmp, path.join(dir, name)); // never leaves a half-written file under the real name
  const removed = prune(now);
  return { name, removed };
}

export function startBackupScheduler() {
  if (process.env.AUTO_BACKUP === '0') return null;
  const everyH = Math.max(1, Number(process.env.BACKUP_INTERVAL_HOURS) || 24);
  const tick = () => {
    try {
      const newest = listBackups().find((b) => b.kind === 'auto');
      if (!newest || Date.now() - new Date(newest.createdAt).getTime() >= everyH * 3_600_000) { const r = backupNow('auto'); console.log(`[backup] wrote ${r.name}${r.removed ? `, pruned ${r.removed}` : ''}`); }
    } catch (e) { console.error('[backup] failed:', e.message); }
  };
  setTimeout(tick, 15_000).unref(); // shortly after start, then every 10 minutes check whether one is due
  const t = setInterval(tick, 600_000); t.unref();
  return t;
}

// Retention guard for deletions of forecast history.
export const retentionCutoff = (now = new Date()) => new Date(now.getTime() - RETENTION_YEARS * 365 * 86_400_000).toISOString().slice(0, 10);
export const underRetention = (createdAt) => String(createdAt || '').slice(0, 10) > retentionCutoff();

export function registerBackupRoutes(app, { verifyToken, writeAudit }) {
  const admin = (req, _res, next) => (req.user?.role === 'admin' ? next() : next(Object.assign(new Error('Admin role required'), { status: 403 })));
  app.get('/api/backups', verifyToken, admin, (_req, res) => res.json({ retentionYears: RETENTION_YEARS, directory: backupDir(), auto: process.env.AUTO_BACKUP !== '0', intervalHours: Math.max(1, Number(process.env.BACKUP_INTERVAL_HOURS) || 24), backups: listBackups() }));
  app.post('/api/backups', verifyToken, admin, (req, res) => {
    const r = backupNow('manual'); writeAudit(req.user.username, 'backup', 'database-file', r.name, null, null); res.status(201).json(r);
  });
  app.get('/api/backups/:name', verifyToken, admin, (req, res) => {
    const b = listBackups().find((x) => x.name === req.params.name); // only names we listed: no path traversal
    if (!b) return res.status(404).json({ error: 'backup not found' });
    writeAudit(req.user.username, 'download', 'database-file', b.name, null, null);
    return res.download(path.join(backupDir(), b.name), b.name);
  });
}
