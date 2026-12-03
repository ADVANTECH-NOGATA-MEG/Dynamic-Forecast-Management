import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db, initDb } from './db.js';
import { checkPassword, hashPassword, signToken, verifyToken } from './auth.js';

console.log('[api] boot: initDb start');
initDb();
console.log('[api] boot: initDb done');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const ensureAdmin = () => {
  console.log('[api] boot: ensureAdmin start');
  const row = db.prepare('SELECT * FROM users WHERE username=?').get('admin');
  if (!row) {
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run('admin', hashPassword('admin'), 'admin');
  }
  console.log('[api] boot: ensureAdmin done');
};
ensureAdmin();

const writeAudit = (actor, action, entity, entityKey, beforeObj, afterObj) => {
  db.prepare(`INSERT INTO audit_logs (actor, action, entity, entity_key, before_json, after_json)
    VALUES (?, ?, ?, ?, ?, ?)`).run(
    actor || 'system',
    action,
    entity,
    entityKey || null,
    beforeObj ? JSON.stringify(beforeObj) : null,
    afterObj ? JSON.stringify(afterObj) : null,
  );
};

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE username=?').get(String(username || '').trim());
  if (!user || !checkPassword(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = signToken(user);
  return res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

app.get('/api/bootstrap', verifyToken, (_req, res) => {
  const customers = db.prepare('SELECT id, code, name, is_deleted as isDeleted FROM customers').all();
  const products = db.prepare('SELECT id, part_no as partNo, description FROM products').all();
  const boms = db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all();
  const forecastRows = db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows').all();
  res.json({ customers, products, boms, forecastRows });
});

app.post('/api/customers', verifyToken, (req, res) => {
  const code = String(req.body?.code || '').trim();
  const name = String(req.body?.name || '').trim();
  const region = String(req.body?.region || 'Asia').trim();
  if (!name) return res.status(400).json({ error: 'name required' });
  const info = db.prepare('INSERT INTO customers (code, name, region, is_deleted) VALUES (?, ?, ?, 0)').run(code || null, name, region);
  const row = db.prepare('SELECT id, code, name, region, is_deleted as isDeleted FROM customers WHERE id=?').get(info.lastInsertRowid);
  writeAudit(req.user.username, 'create', 'customers', String(row.id), null, row);
  return res.json(row);
});

app.put('/api/customers/:id', verifyToken, (req, res) => {
  const id = Number(req.params.id);
  const before = db.prepare('SELECT id, code, name, region, is_deleted as isDeleted FROM customers WHERE id=?').get(id);
  if (!before) return res.status(404).json({ error: 'customer not found' });
  const code = String(req.body?.code || before.code || '').trim();
  const name = String(req.body?.name || before.name || '').trim();
  const region = String(req.body?.region || before.region || 'Asia').trim();
  db.prepare("UPDATE customers SET code=?, name=?, region=?, updated_at=datetime('now') WHERE id=?").run(code || null, name, region, id);
  const after = db.prepare('SELECT id, code, name, region, is_deleted as isDeleted FROM customers WHERE id=?').get(id);
  writeAudit(req.user.username, 'update', 'customers', String(id), before, after);
  return res.json(after);
});

app.post('/api/products', verifyToken, (req, res) => {
  const partNo = String(req.body?.partNo || '').trim();
  const description = String(req.body?.description || '').trim();
  if (!partNo) return res.status(400).json({ error: 'partNo required' });
  db.prepare("INSERT INTO products (part_no, description) VALUES (?, ?) ON CONFLICT(part_no) DO UPDATE SET description=excluded.description, updated_at=datetime('now')").run(partNo, description);
  const row = db.prepare('SELECT id, part_no as partNo, description FROM products WHERE part_no=?').get(partNo);
  writeAudit(req.user.username, 'upsert', 'products', partNo, null, row);
  return res.json(row);
});

app.put('/api/forecast/cell', verifyToken, (req, res) => {
  const customerId = String(req.body?.customerId || '').trim();
  const partNo = String(req.body?.partNo || '').trim();
  const monthKey = String(req.body?.monthKey || '').trim();
  const qty = Number(req.body?.qty || 0);
  if (!customerId || !partNo || !monthKey) return res.status(400).json({ error: 'customerId/partNo/monthKey required' });
  if (!Number.isFinite(qty) || qty < 0 || qty > 1000000000) return res.status(400).json({ error: 'invalid qty' });
  db.prepare("INSERT INTO forecast_rows (customer_id, part_no, month_key, qty, version_no) VALUES (?, ?, ?, ?, 1) ON CONFLICT(customer_id, part_no, month_key) DO UPDATE SET qty=excluded.qty, version_no=forecast_rows.version_no+1, updated_at=datetime('now')").run(customerId, partNo, monthKey, Math.round(qty));
  writeAudit(req.user.username, 'upsert', 'forecast_rows', `${customerId}_${partNo}_${monthKey}`, null, { qty: Math.round(qty) });
  return res.json({ ok: true });
});

app.post('/api/forecast/import', verifyToken, (req, res) => {
  const { rows = [], exceptions = [] } = req.body || {};
  const tx = db.transaction(() => {
    const upsert = db.prepare(`
      INSERT INTO forecast_rows (customer_id, part_no, month_key, qty, version_no)
      VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(customer_id, part_no, month_key)
      DO UPDATE SET
        qty=excluded.qty,
        version_no=forecast_rows.version_no+1,
        updated_at=datetime('now')
    `);
    for (const r of rows) {
      const qty = Number(r.qty);
      if (!Number.isFinite(qty) || qty < 0 || qty > 1000000000) {
        db.prepare('INSERT INTO import_exceptions (source,row_ref,customer_code,part_no,error) VALUES (?,?,?,?,?)')
          .run('forecast-import', r.rowRef || null, r.customerCode || null, r.partNo || null, 'Invalid qty');
        continue;
      }
      upsert.run(r.customerId, r.partNo, r.monthKey, Math.round(qty));
    }
    for (const e of exceptions) {
      db.prepare('INSERT INTO import_exceptions (source,row_ref,customer_code,part_no,error) VALUES (?,?,?,?,?)')
        .run('forecast-import', e.rowRef || null, e.customerCode || null, e.partNo || null, e.error || 'unknown');
    }
  });

  tx();
  writeAudit(req.user.username, 'import', 'forecast_rows', null, null, { count: rows.length, exceptions: exceptions.length });
  res.json({ ok: true });
});

app.get('/api/audit-logs', verifyToken, (_req, res) => {
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 500').all();
  res.json(logs);
});

const port = Number(process.env.API_PORT || 8787);
console.log('[api] boot: listen start', port);
app.listen(port, () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});
