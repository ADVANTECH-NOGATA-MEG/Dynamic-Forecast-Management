import { db } from './db.js';
import { verifyToken } from './auth.js';
import { computeOffset, summarizeOffset } from './services/offset.js';
import { compareSnapshots, toWaterfallBars } from './services/waterfall.js';
import { computeInsights, offsetByPart } from './services/insights.js';
import { explodeDemand, summarizeComponents } from './services/mrp.js';

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_ROWS = 50_000;
const httpError = (status, message) => Object.assign(new Error(message), { status });
const int = (v) => Number(v);
const validQty = (q) => Number.isFinite(q) && q >= 0 && q <= 1_000_000_000;

const forecastRows = () => db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows').all();
const orderRows = () => db.prepare('SELECT id, order_no as orderNo, customer_id as customerId, part_no as partNo, month_key as monthKey, qty, status FROM orders').all();
const inRange = (r, from, to) => (!from || r.monthKey >= from) && (!to || r.monthKey <= to);

function snapshotRows(ref) {
  if (ref === 'live' || ref == null || ref === '') return forecastRows();
  const id = int(ref);
  if (!db.prepare('SELECT 1 FROM forecast_versions WHERE id=?').get(id)) throw httpError(404, `version ${ref} not found`);
  return db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_version_rows WHERE version_id=?').all(id);
}

export function registerFeatureRoutes(app, writeAudit) {
  const exc = db.prepare('INSERT INTO import_exceptions (source,row_ref,customer_code,part_no,error) VALUES (?,?,?,?,?)');
  const upsertOrder = db.prepare(`INSERT INTO orders (order_no, customer_id, part_no, month_key, qty, status) VALUES (?,?,?,?,?,?)
    ON CONFLICT(order_no, part_no) DO UPDATE SET customer_id=excluded.customer_id, month_key=excluded.month_key, qty=excluded.qty, status=excluded.status, updated_at=datetime('now')`);

  // ---- Orders -------------------------------------------------------------
  app.get('/api/orders', verifyToken, (req, res) => {
    const { from, to, customerId, partNo } = req.query;
    let rows = orderRows().filter((r) => inRange(r, from, to));
    if (customerId) rows = rows.filter((r) => r.customerId === int(customerId));
    if (partNo) rows = rows.filter((r) => r.partNo === partNo);
    res.json(rows);
  });

  app.post('/api/orders/import', verifyToken, (req, res) => {
    const rows = req.body?.rows;
    if (!Array.isArray(rows)) throw httpError(400, 'rows must be an array');
    if (rows.length > MAX_ROWS) throw httpError(413, `too many rows (max ${MAX_ROWS})`);
    const customers = db.prepare('SELECT id, code FROM customers').all();
    const ids = new Set(customers.map((c) => c.id));
    const byCode = new Map(customers.filter((c) => c.code).map((c) => [c.code, c.id]));
    const known = new Set(db.prepare('SELECT part_no FROM products').all().map((p) => p.part_no));
    let imported = 0; let rejected = 0;
    db.transaction(() => {
      for (const r of rows) {
        const customerId = r?.customerId != null && r.customerId !== '' ? int(r.customerId) : byCode.get(String(r?.customerCode || '').trim());
        const partNo = String(r?.partNo || '').trim();
        const monthKey = String(r?.monthKey || '').trim();
        const orderNo = String(r?.orderNo || '').trim();
        const qty = Number(r?.qty);
        const status = String(r?.status || 'Confirmed').trim();
        let error = null;
        if (!orderNo) error = 'Missing orderNo';
        else if (!ids.has(customerId)) error = 'Customer not found';
        else if (!partNo) error = 'Missing partNo';
        else if (!known.has(partNo)) error = 'Product not found';
        else if (!MONTH_RE.test(monthKey)) error = 'Invalid month (expected YYYY-MM)';
        else if (!validQty(qty)) error = 'Invalid qty';
        if (error) { exc.run('order-import', r?.rowRef || orderNo || null, r?.customerCode || null, partNo || null, error); rejected += 1; continue; }
        upsertOrder.run(orderNo, customerId, partNo, monthKey, Math.round(qty), status);
        imported += 1;
      }
    })();
    writeAudit(req.user.username, 'import', 'orders', null, null, { imported, rejected });
    res.json({ ok: true, imported, rejected });
  });

  app.put('/api/orders/:id/status', verifyToken, (req, res) => {
    const id = int(req.params.id);
    const status = String(req.body?.status || '');
    if (!['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) throw httpError(400, 'invalid status');
    const info = db.prepare("UPDATE orders SET status=?, updated_at=datetime('now') WHERE id=?").run(status, id);
    if (!info.changes) throw httpError(404, 'order not found');
    writeAudit(req.user.username, 'status', 'orders', String(id), null, { status });
    res.json({ ok: true });
  });

  app.delete('/api/orders/:id', verifyToken, (req, res) => {
    const id = int(req.params.id);
    const info = db.prepare('DELETE FROM orders WHERE id=?').run(id);
    if (!info.changes) throw httpError(404, 'order not found');
    writeAudit(req.user.username, 'delete', 'orders', String(id), null, null);
    res.json({ ok: true });
  });

  // ---- Offset -------------------------------------------------------------
  app.get('/api/offset', verifyToken, (req, res) => {
    const { from, to, customerId, partNo, status, basis } = req.query;
    let fc = forecastRows().filter((r) => inRange(r, from, to));
    let od = orderRows().filter((r) => inRange(r, from, to));
    if (customerId) { fc = fc.filter((r) => r.customerId === int(customerId)); od = od.filter((r) => r.customerId === int(customerId)); }
    if (partNo) { fc = fc.filter((r) => r.partNo === partNo); od = od.filter((r) => r.partNo === partNo); }
    let rows = computeOffset(fc, od);
    if (status) rows = rows.filter((r) => r.status === status);
    const byMonth = new Map();
    for (const r of rows) {
      const m = byMonth.get(r.monthKey) || { monthKey: r.monthKey, forecast: 0, orders: 0, remaining: 0, excess: 0 };
      m.forecast += r.forecast; m.orders += r.orders; m.remaining += r.remaining; m.excess += r.excess;
      byMonth.set(r.monthKey, m);
    }
    res.json({ rows, summary: summarizeOffset(rows), byMonth: [...byMonth.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey)), basis: basis || 'remaining' });
  });

  app.get('/api/offset/by-part', verifyToken, (req, res) => {
    const { from, to, customerId } = req.query;
    let fc = forecastRows().filter((r) => inRange(r, from, to)); let od = orderRows().filter((r) => inRange(r, from, to));
    if (customerId) { fc = fc.filter((r) => r.customerId === int(customerId)); od = od.filter((r) => r.customerId === int(customerId)); }
    res.json(offsetByPart(computeOffset(fc, od)));
  });

  app.get('/api/insights', verifyToken, (req, res) => {
    const { from, to } = req.query;
    const rows = computeOffset(forecastRows().filter((r) => inRange(r, from, to)), orderRows().filter((r) => inRange(r, from, to)));
    const customers = db.prepare('SELECT id, name, region FROM customers WHERE is_deleted=0').all();
    const active = new Set(customers.map((c) => c.id));
    res.json(computeInsights(rows.filter((r) => active.has(r.customerId)), customers));
  });

  // ---- Versions + waterfall ----------------------------------------------
  app.get('/api/versions', verifyToken, (_req, res) => {
    res.json(db.prepare('SELECT id, name, note, created_by as createdBy, total_qty as totalQty, created_at as createdAt FROM forecast_versions ORDER BY id DESC').all());
  });

  app.post('/api/versions', verifyToken, (req, res) => {
    const name = String(req.body?.name || '').trim();
    if (!name) throw httpError(400, 'name required');
    const rows = forecastRows();
    if (!rows.length) throw httpError(400, 'no forecast data to snapshot');
    let id;
    db.transaction(() => {
      const total = rows.reduce((s, r) => s + r.qty, 0);
      id = db.prepare('INSERT INTO forecast_versions (name, note, created_by, total_qty) VALUES (?,?,?,?)')
        .run(name, String(req.body?.note || '').trim() || null, req.user.username, total).lastInsertRowid;
      const ins = db.prepare('INSERT INTO forecast_version_rows (version_id, customer_id, part_no, month_key, qty) VALUES (?,?,?,?,?)');
      for (const r of rows) ins.run(id, r.customerId, r.partNo, r.monthKey, r.qty);
    })();
    writeAudit(req.user.username, 'snapshot', 'forecast_versions', String(id), null, { name, rows: rows.length });
    res.json({ id: Number(id), name, rows: rows.length });
  });

  app.get('/api/versions/:id', verifyToken, (req, res) => {
    const v = db.prepare('SELECT id, name, note, created_by as createdBy, total_qty as totalQty, created_at as createdAt FROM forecast_versions WHERE id=?').get(int(req.params.id));
    if (!v) throw httpError(404, 'version not found');
    res.json({ ...v, rows: snapshotRows(v.id) });
  });

  app.delete('/api/versions/:id', verifyToken, (req, res) => {
    const id = int(req.params.id);
    const info = db.prepare('DELETE FROM forecast_versions WHERE id=?').run(id);
    if (!info.changes) throw httpError(404, 'version not found');
    writeAudit(req.user.username, 'delete', 'forecast_versions', String(id), null, null);
    res.json({ ok: true });
  });

  app.get('/api/waterfall', verifyToken, (req, res) => {
    const by = ['customer', 'part', 'month'].includes(req.query.by) ? req.query.by : 'customer';
    const result = compareSnapshots(snapshotRows(req.query.from), snapshotRows(req.query.to), { by, month: req.query.month || null });
    const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [String(c.id), c.name]));
    const labelled = by === 'customer'
      ? { ...result, steps: result.steps.map((s) => ({ ...s, label: names.get(s.label) || s.label })) }
      : result;
    res.json({ ...labelled, by, bars: toWaterfallBars(labelled) });
  });

  // Monthly totals per version (or 'live') for the multi-version timeline chart.
  app.get('/api/compare/timeline', verifyToken, (req, res) => {
    const refs = String(req.query.versions || 'live').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 6);
    const series = refs.map((ref) => {
      const rows = snapshotRows(ref);
      const byMonth = {};
      for (const r of rows) byMonth[r.monthKey] = (byMonth[r.monthKey] || 0) + Number(r.qty);
      const name = ref === 'live' ? 'Live forecast' : db.prepare('SELECT name FROM forecast_versions WHERE id=?').get(int(ref)).name;
      return { ref, name, byMonth, total: rows.reduce((s, r) => s + Number(r.qty), 0) };
    });
    const months = [...new Set(series.flatMap((s) => Object.keys(s.byMonth)))].sort();
    res.json({ months, series, data: months.map((m) => ({ monthKey: m, ...Object.fromEntries(series.map((s) => [s.name, s.byMonth[m] || 0])) })) });
  });

  // ---- BOM / inventory / MRP ---------------------------------------------
  app.get('/api/boms', verifyToken, (_req, res) => {
    res.json(db.prepare('SELECT id, top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms ORDER BY top_part_no, component_part_no').all());
  });

  app.post('/api/boms/import', verifyToken, (req, res) => {
    const rows = req.body?.rows;
    if (!Array.isArray(rows)) throw httpError(400, 'rows must be an array');
    if (rows.length > MAX_ROWS) throw httpError(413, `too many rows (max ${MAX_ROWS})`);
    const up = db.prepare(`INSERT INTO boms (top_part_no, component_part_no, qty) VALUES (?,?,?)
      ON CONFLICT(top_part_no, component_part_no) DO UPDATE SET qty=excluded.qty, updated_at=datetime('now')`);
    let imported = 0; let rejected = 0;
    db.transaction(() => {
      for (const r of rows) {
        const top = String(r?.topPartNo || '').trim(); const comp = String(r?.componentPartNo || '').trim(); const qty = Number(r?.qty);
        let error = null;
        if (!top || !comp) error = 'Missing part number'; else if (top === comp) error = 'Part cannot contain itself';
        else if (!(qty > 0) || qty > 1_000_000) error = 'Invalid qty';
        if (error) { exc.run('bom-import', r?.rowRef || null, null, top || null, error); rejected += 1; continue; }
        up.run(top, comp, qty); imported += 1;
      }
    })();
    writeAudit(req.user.username, 'import', 'boms', null, null, { imported, rejected });
    res.json({ ok: true, imported, rejected });
  });

  app.delete('/api/boms/:id', verifyToken, (req, res) => {
    const info = db.prepare('DELETE FROM boms WHERE id=?').run(int(req.params.id));
    if (!info.changes) throw httpError(404, 'bom row not found');
    res.json({ ok: true });
  });

  app.get('/api/inventory', verifyToken, (_req, res) => {
    res.json(db.prepare('SELECT part_no as partNo, on_hand as onHand FROM inventory ORDER BY part_no').all());
  });

  app.put('/api/inventory', verifyToken, (req, res) => {
    const partNo = String(req.body?.partNo || '').trim(); const onHand = Number(req.body?.onHand);
    if (!partNo || !Number.isFinite(onHand) || onHand < 0) throw httpError(400, 'partNo and non-negative onHand required');
    db.prepare("INSERT INTO inventory (part_no, on_hand) VALUES (?,?) ON CONFLICT(part_no) DO UPDATE SET on_hand=excluded.on_hand, updated_at=datetime('now')").run(partNo, Math.round(onHand));
    res.json({ ok: true });
  });

  app.get('/api/mrp', verifyToken, (req, res) => {
    const { from, to, basis } = req.query;
    const fc = forecastRows().filter((r) => inRange(r, from, to));
    const od = orderRows().filter((r) => inRange(r, from, to));
    const off = computeOffset(fc, od);
    // basis: remaining (default) = forecast not yet covered by orders; forecast = full forecast;
    // total = open forecast plus orders (what must be built, counting orders that exceed forecast).
    const demand = off.map((r) => ({ partNo: r.partNo, monthKey: r.monthKey,
      qty: basis === 'forecast' ? r.forecast : basis === 'total' ? r.remaining + r.orders : r.remaining }));
    const agg = new Map();
    for (const d of demand) { const k = `${d.partNo}|${d.monthKey}`; const e = agg.get(k) || { ...d, qty: 0 }; e.qty += d.qty; agg.set(k, e); }
    const exploded = explodeDemand([...agg.values()], db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all());
    const stock = Object.fromEntries(db.prepare('SELECT part_no, on_hand FROM inventory').all().map((r) => [r.part_no, r.on_hand]));
    const months = [...new Set(exploded.rows.map((r) => r.monthKey))].sort();
    res.json({ months, components: summarizeComponents(exploded.rows, stock), warnings: exploded.warnings, noBom: exploded.noBom, basis: basis || 'remaining' });
  });

  // ---- Backup / restore (admin) -------------------------------------------
  const BACKUP_TABLES = ['customers', 'products', 'boms', 'forecast_rows', 'orders', 'forecast_versions', 'forecast_version_rows', 'inventory'];
  const adminOnly = (req, _res, next) => (req.user?.role === 'admin' ? next() : next(httpError(403, 'Admin role required')));

  app.get('/api/backup', verifyToken, adminOnly, (req, res) => {
    const tables = Object.fromEntries(BACKUP_TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()]));
    writeAudit(req.user.username, 'backup', 'database', null, null, Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.length])));
    res.set('Content-Disposition', `attachment; filename="forecast-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json({ app: 'dynamic-forecast-management', version: 1, exportedAt: new Date().toISOString(), tables });
  });

  app.post('/api/restore', verifyToken, adminOnly, (req, res) => {
    const b = req.body;
    if (b?.app !== 'dynamic-forecast-management' || b.version !== 1 || typeof b.tables !== 'object') throw httpError(400, 'Not a valid backup file');
    for (const t of BACKUP_TABLES) if (!Array.isArray(b.tables[t])) throw httpError(400, `Backup is missing table "${t}"`);
    const counts = {};
    db.transaction(() => {
      // children first, then parents; foreign keys stay enforced
      for (const t of [...BACKUP_TABLES].reverse()) db.prepare(`DELETE FROM ${t}`).run();
      for (const t of BACKUP_TABLES) {
        const rows = b.tables[t]; counts[t] = rows.length;
        if (!rows.length) continue;
        const cols = db.prepare(`PRAGMA table_info(${t})`).all().map((c) => c.name);
        const ins = db.prepare(`INSERT INTO ${t} (${cols.join(',')}) VALUES (${cols.map((c) => `@${c}`).join(',')})`);
        for (const r of rows) ins.run(Object.fromEntries(cols.map((c) => [c, r[c] ?? null])));
      }
    })();
    writeAudit(req.user.username, 'restore', 'database', null, null, counts);
    res.json({ ok: true, counts });
  });

  // ---- Import exceptions --------------------------------------------------
  app.get('/api/import-exceptions', verifyToken, (_req, res) => {
    res.json(db.prepare('SELECT id, source, row_ref as rowRef, customer_code as customerCode, part_no as partNo, error, created_at as createdAt FROM import_exceptions ORDER BY id DESC LIMIT 1000').all());
  });
  app.delete('/api/import-exceptions', verifyToken, (req, res) => {
    const source = req.query.source;
    const info = source ? db.prepare('DELETE FROM import_exceptions WHERE source=?').run(String(source)) : db.prepare('DELETE FROM import_exceptions').run();
    res.json({ ok: true, deleted: info.changes });
  });
  app.delete('/api/import-exceptions/:id', verifyToken, (req, res) => {
    db.prepare('DELETE FROM import_exceptions WHERE id=?').run(int(req.params.id));
    res.json({ ok: true });
  });
}
