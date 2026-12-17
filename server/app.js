import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { db, initDb } from './db.js';
import { registerFeatureRoutes } from './features.js';
import { apiCache, cacheStats } from './cache.js';
import { guard, requireInScope } from './rbac.js';
import { registerUserRoutes } from './users.js';
import { registerIngestRoutes } from './ingest.js';
import { cleanMeta, parseMeta } from './meta.js';
import { registerDashboardRoutes } from './dashboard.js';
import { registerAnalyticsRoutes } from './analytics.js';
import { registerBackupRoutes, RETENTION_YEARS } from './backup.js';
import { changeNotifier, clientCount, sseHandler } from './events.js';
import { checkPassword, checkPasswordAsync, hashPassword, needsRehash, rehash, signToken, verifyToken } from './auth.js';

const MAX_QTY = 1_000_000_000;
const MAX_IMPORT_ROWS = 50_000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 10;

const CUSTOMER_SELECT = 'SELECT id, code, name, region, is_deleted as isDeleted FROM customers WHERE id=?';

const validQty = (qty) => Number.isFinite(qty) && qty >= 0 && qty <= MAX_QTY;
const httpError = (status, message) => Object.assign(new Error(message), { status });

export function ensureAdmin() {
  const row = db.prepare('SELECT * FROM users WHERE username=?').get('admin');
  const password = process.env.ADMIN_PASSWORD;
  if (!row) {
    if (!password) {
      if (process.env.NODE_ENV === 'production') throw new Error('ADMIN_PASSWORD is required when NODE_ENV=production');
      console.warn('[api] Using development default administrator password; set ADMIN_PASSWORD before deployment');
    }
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run('admin', hashPassword(password || 'admin'), 'admin');
  } else if (password) {
    // ADMIN_PASSWORD doubles as the recovery switch: it always restores the built-in administrator account
    if (!checkPassword(password, row.password_hash)) db.prepare('UPDATE users SET password_hash=?, token_version=token_version+1 WHERE username=?').run(hashPassword(password), 'admin');
    db.prepare("UPDATE users SET role='admin', active=1 WHERE username='admin'").run();
  }
}

const requireAdmin = (req, _res, next) => (
  req.user?.role === 'admin' ? next() : next(httpError(403, 'Admin role required'))
);

export function createApp() {
  initDb();
  ensureAdmin();

  const stmts = {
    audit: db.prepare(`INSERT INTO audit_logs (actor, action, entity, entity_key, before_json, after_json)
      VALUES (?, ?, ?, ?, ?, ?)`),
    exception: db.prepare('INSERT INTO import_exceptions (source,row_ref,customer_code,part_no,error) VALUES (?,?,?,?,?)'),
    upsertCell: db.prepare(`INSERT INTO forecast_rows (customer_id, part_no, month_key, qty, version_no)
      VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(customer_id, part_no, month_key)
      DO UPDATE SET qty=excluded.qty, version_no=forecast_rows.version_no+1, updated_at=datetime('now')`),
  };

  const writeAudit = (actor, action, entity, entityKey, before, after) => {
    stmts.audit.run(
      actor || 'system', action, entity, entityKey || null,
      before ? JSON.stringify(before) : null,
      after ? JSON.stringify(after) : null,
    );
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY === '1');

  const allowedOrigins = String(process.env.CORS_ORIGINS || '').split(',').map((v) => v.trim()).filter(Boolean);
  app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : undefined));
  app.use((_req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'same-origin' });
    next();
  });
  app.use(express.json({ limit: '5mb' }));
  app.use('/api', guard); // authentication + role/customer-scope authorization for every API call, before any cache
  app.use('/api', apiCache); // must precede changeNotifier so caches are cleared before clients are told to refetch
  app.use(changeNotifier);

  // Naive in-memory brute-force protection for the login endpoint.
  const failures = new Map();
  const loginBlocked = (ip) => {
    const rec = failures.get(ip);
    if (!rec) return false;
    if (Date.now() - rec.first > LOGIN_WINDOW_MS) { failures.delete(ip); return false; }
    return rec.count >= LOGIN_MAX_FAILURES;
  };
  const recordFailure = (ip) => {
    const rec = failures.get(ip);
    if (!rec || Date.now() - rec.first > LOGIN_WINDOW_MS) failures.set(ip, { count: 1, first: Date.now() });
    else rec.count += 1;
  };

  app.get('/api/health', (_req, res) => {
    db.prepare('SELECT 1').get();
    res.json({ ok: true });
  });

  app.post('/api/auth/login', async (req, res, next) => {
   try {
    const ip = req.ip || 'unknown';
    if (loginBlocked(ip)) return res.status(429).json({ error: 'Too many failed attempts. Try again later.' });
    const { username, password } = req.body || {};
    const user = db.prepare('SELECT * FROM users WHERE username=?').get(String(username || '').trim());
    if (!user || !(await checkPasswordAsync(String(password || ''), user.password_hash))) {
      recordFailure(ip);
      console.warn(`[auth] failed login for user "${String(username || '').trim().slice(0, 40)}" from ${ip}`); // never log the password
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (user.active === 0) { writeAudit(user.username, 'login-denied', 'users', String(user.id), null, { reason: 'disabled' }); return res.status(403).json({ error: 'This account is disabled. Contact an administrator.' }); }
    failures.delete(ip);
    db.prepare("UPDATE users SET last_login_at=datetime('now') WHERE id=?").run(user.id);
    if (needsRehash(user.password_hash)) rehash(String(password)).then((h) => db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(h, user.id)).catch(() => {}); // move legacy bcrypt users to scrypt
    return res.json({ token: signToken(user), user: { id: user.id, username: user.username, role: user.role, displayName: user.display_name, mustChange: !!user.must_change_password } });
   } catch (e) { return next(e); }
  });

  app.get('/api/bootstrap', verifyToken, (req, res) => {
    const mine = (rows, key) => (req.scope ? rows.filter((r) => req.scope.has(r[key])) : rows);
    res.json({
      customers: mine(db.prepare('SELECT id, code, name, region, is_deleted as isDeleted FROM customers').all(), 'id'),
      products: db.prepare('SELECT id, part_no as partNo, description FROM products').all(),
      boms: req.scope ? [] : db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all(),
      forecastRows: mine(db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows').all(), 'customerId'),
    });
  });

  app.post('/api/customers', verifyToken, (req, res) => {
    const code = String(req.body?.code || '').trim();
    const name = String(req.body?.name || '').trim();
    const region = String(req.body?.region || 'Asia').trim();
    if (!name) throw httpError(400, 'name required');
    if (code && db.prepare('SELECT 1 FROM customers WHERE code=?').get(code)) throw httpError(409, 'customer code already exists');
    const info = db.prepare('INSERT INTO customers (code, name, region, is_deleted, meta) VALUES (?, ?, ?, 0, ?)').run(code || null, name, region, cleanMeta(req.body?.meta));
    const row = db.prepare(CUSTOMER_SELECT).get(info.lastInsertRowid);
    writeAudit(req.user.username, 'create', 'customers', String(row.id), null, row);
    res.json(row);
  });

  app.get('/api/customers/:id', verifyToken, (req, res, next) => {
    if (!/^\d+$/.test(req.params.id)) return next();
    requireInScope(req, Number(req.params.id));
    const c = db.prepare('SELECT id, code, name, region, is_deleted as isDeleted, meta FROM customers WHERE id=?').get(Number(req.params.id));
    if (!c) throw httpError(404, 'customer not found');
    return res.json({ ...c, meta: parseMeta(c.meta) });
  });

  // Must be registered before '/api/customers/:id'.
  app.put('/api/customers/delete-all', verifyToken, requireAdmin, (req, res) => {
    const info = db.prepare("UPDATE customers SET is_deleted=1, updated_at=datetime('now') WHERE is_deleted=0").run();
    writeAudit(req.user.username, 'status-all', 'customers', null, null, { deactivated: info.changes });
    res.json({ ok: true, deactivated: info.changes });
  });

  app.put('/api/customers/:id', verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const before = db.prepare(CUSTOMER_SELECT).get(id);
    if (!before) throw httpError(404, 'customer not found');
    const code = String(req.body?.code ?? before.code ?? '').trim();
    const name = String(req.body?.name || before.name || '').trim();
    const region = String(req.body?.region || before.region || 'Asia').trim();
    if (code && db.prepare('SELECT 1 FROM customers WHERE code=? AND id<>?').get(code, id)) throw httpError(409, 'customer code already exists');
    if (req.body?.meta !== undefined) db.prepare('UPDATE customers SET meta=? WHERE id=?').run(cleanMeta(req.body.meta), id);
    db.prepare("UPDATE customers SET code=?, name=?, region=?, updated_at=datetime('now') WHERE id=?").run(code || null, name, region, id);
    const after = db.prepare(CUSTOMER_SELECT).get(id);
    writeAudit(req.user.username, 'update', 'customers', String(id), before, after);
    res.json(after);
  });

  app.put('/api/customers/:id/status', verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const before = db.prepare(CUSTOMER_SELECT).get(id);
    if (!before) throw httpError(404, 'customer not found');
    if (typeof req.body?.isDeleted !== 'boolean') throw httpError(400, 'isDeleted (boolean) required');
    db.prepare("UPDATE customers SET is_deleted=?, updated_at=datetime('now') WHERE id=?").run(req.body.isDeleted ? 1 : 0, id);
    const after = db.prepare(CUSTOMER_SELECT).get(id);
    writeAudit(req.user.username, 'status', 'customers', String(id), before, after);
    res.json(after);
  });

  app.delete('/api/customers/:id', verifyToken, requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const before = db.prepare(CUSTOMER_SELECT).get(id);
    if (!before) throw httpError(404, 'customer not found');
    if (req.query.override !== 'retention' && db.prepare('SELECT 1 FROM forecast_rows WHERE customer_id=? AND updated_at > ? LIMIT 1').get(id, `${new Date(Date.now() - RETENTION_YEARS * 365 * 86400000).toISOString().slice(0, 10)}`)) throw httpError(409, `Forecast history is kept for at least ${RETENTION_YEARS} years. Deactivate the customer instead, or confirm the permanent deletion.`);
    db.transaction(() => {
      db.prepare('DELETE FROM forecast_rows WHERE customer_id=?').run(id);
      db.prepare('DELETE FROM orders WHERE customer_id=?').run(id);
      db.prepare('DELETE FROM forecast_version_rows WHERE customer_id=?').run(id);
      db.prepare('DELETE FROM customers WHERE id=?').run(id);
    })();
    writeAudit(req.user.username, 'delete', 'customers', String(id), before, null);
    res.json({ ok: true });
  });

  app.post('/api/products', verifyToken, (req, res) => {
    const partNo = String(req.body?.partNo || '').trim();
    const description = String(req.body?.description || '').trim();
    if (!partNo) throw httpError(400, 'partNo required');
    db.prepare("INSERT INTO products (part_no, description) VALUES (?, ?) ON CONFLICT(part_no) DO UPDATE SET description=excluded.description, updated_at=datetime('now')").run(partNo, description);
    const row = db.prepare('SELECT id, part_no as partNo, description FROM products WHERE part_no=?').get(partNo);
    writeAudit(req.user.username, 'upsert', 'products', partNo, null, row);
    res.json(row);
  });

  app.put('/api/forecast/cell', verifyToken, (req, res) => {
    const customerId = Number(req.body?.customerId);
    const partNo = String(req.body?.partNo || '').trim();
    const monthKey = String(req.body?.monthKey ?? '').trim();
    const qty = Number(req.body?.qty ?? 0);
    if (!Number.isInteger(customerId) || !partNo || !monthKey) throw httpError(400, 'customerId/partNo/monthKey required');
    if (!validQty(qty)) throw httpError(400, 'invalid qty');
    requireInScope(req, customerId);
    if (!db.prepare('SELECT 1 FROM customers WHERE id=?').get(customerId)) throw httpError(404, 'customer not found');
    stmts.upsertCell.run(customerId, partNo, monthKey, Math.round(qty));
    writeAudit(req.user.username, 'upsert', 'forecast_rows', `${customerId}_${partNo}_${monthKey}`, null, { qty: Math.round(qty) });
    res.json({ ok: true });
  });

  app.post('/api/forecast/import', verifyToken, (req, res) => {
    if (req.scope) throw httpError(403, 'Bulk import is not available for customer-restricted accounts');
    const { rows = [], exceptions = [] } = req.body || {};
    if (!Array.isArray(rows) || !Array.isArray(exceptions)) throw httpError(400, 'rows and exceptions must be arrays');
    if (rows.length > MAX_IMPORT_ROWS) throw httpError(413, `too many rows (max ${MAX_IMPORT_ROWS})`);

    const customerIds = new Set(db.prepare('SELECT id FROM customers').all().map((c) => c.id));
    let imported = 0;
    let rejected = 0;
    db.transaction(() => {
      for (const r of rows) {
        const customerId = Number(r?.customerId);
        const partNo = String(r?.partNo || '').trim();
        const monthKey = String(r?.monthKey ?? '').trim();
        const qty = Number(r?.qty);
        let error = null;
        if (!customerIds.has(customerId)) error = 'Unknown customer';
        else if (!partNo || !monthKey) error = 'Missing partNo/monthKey';
        else if (!validQty(qty)) error = 'Invalid qty';
        if (error) {
          stmts.exception.run('forecast-import', r?.rowRef || null, r?.customerCode || null, partNo || null, error);
          rejected += 1;
          continue;
        }
        stmts.upsertCell.run(customerId, partNo, monthKey, Math.round(qty));
        imported += 1;
      }
      for (const e of exceptions) {
        stmts.exception.run('forecast-import', e?.rowRef || null, e?.customerCode || null, e?.partNo || null, e?.error || 'unknown');
      }
    })();
    writeAudit(req.user.username, 'import', 'forecast_rows', null, null, { imported, rejected, exceptions: exceptions.length });
    res.json({ ok: true, imported, rejected });
  });

  app.get('/api/audit-logs', verifyToken, (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 500, 1), 1000);
    res.json(db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?').all(limit));
  });

  app.get('/api/events', verifyToken, sseHandler);

  // Operational stats for monitoring and the load test (admin only).
  let lagMax = 0; let last = Date.now();
  setInterval(() => { const now = Date.now(); lagMax = Math.max(lagMax, now - last - 200); last = now; }, 200).unref();
  app.get('/api/system/stats', verifyToken, requireAdmin, (_req, res) => {
    const m = process.memoryUsage(); const lag = Math.max(0, lagMax); lagMax = 0;
    res.json({ uptimeSec: Math.round(process.uptime()), rssMb: Math.round(m.rss / 1048576), heapMb: Math.round(m.heapUsed / 1048576), liveClients: clientCount(), cache: { ...cacheStats }, eventLoopLagMs: lag });
  });
  registerUserRoutes(app, { verifyToken, writeAudit });
  registerIngestRoutes(app, { verifyToken, writeAudit });
  registerBackupRoutes(app, { verifyToken, writeAudit });
  registerDashboardRoutes(app, { verifyToken, writeAudit });
  registerAnalyticsRoutes(app, { verifyToken });
  registerFeatureRoutes(app, writeAudit);

  const distDir = path.resolve(process.cwd(), process.env.DIST_DIR || 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }));
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Payload too large' });
    const status = err.status && err.status < 500 ? err.status : 500;
    if (status === 500) console.error('[api] unhandled error:', err);
    res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
  });

  return app;
}
