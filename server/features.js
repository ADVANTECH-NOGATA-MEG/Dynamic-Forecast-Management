import { db } from './db.js';
import { verifyToken } from './auth.js';
import { computeOffset, summarizeOffset } from './services/offset.js';
import { compareSnapshots, toWaterfallBars } from './services/waterfall.js';
import { computeInsights, offsetByPart } from './services/insights.js';
import { STAGES, stageInfo, summarizePipeline, weighted } from './services/pipeline.js';
import { underRetention, RETENTION_YEARS, backupNow } from './backup.js';
import { requireInScope, scopeRows } from './rbac.js';
import { cleanMeta, parseMeta } from './meta.js';
import { answerQuestion } from './services/assistant.js';
import { analyzeVersions } from './services/versionAnalysis.js';
import { memo } from './cache.js';
import { assess, buildBomMap, computeLeadTime, isDate, today } from './services/leadtime.js';
import { explodeDemand, summarizeComponents } from './services/mrp.js';

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const MAX_ROWS = 50_000;
const httpError = (status, message) => Object.assign(new Error(message), { status });
const int = (v) => Number(v);
const validQty = (q) => Number.isFinite(q) && q >= 0 && q <= 1_000_000_000;

const forecastRows = () => memo('forecastRows', () => db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows').all());
const orderRows = () => memo('orderRows', () => db.prepare('SELECT id, order_no as orderNo, customer_id as customerId, part_no as partNo, month_key as monthKey, qty, status, order_date as orderDate, requested_date as requestedDate FROM orders').all());
const inRange = (r, from, to) => (!from || r.monthKey >= from) && (!to || r.monthKey <= to);

// Offset for a filter set, computed once per data version and shared by every user.
const offsetFor = ({ from, to, customerId, partNo } = {}) => memo(`offset|${from || ''}|${to || ''}|${customerId || ''}|${partNo || ''}`, () => {
  let fc = forecastRows().filter((r) => inRange(r, from, to)); let od = orderRows().filter((r) => inRange(r, from, to));
  if (customerId) { fc = fc.filter((r) => r.customerId === int(customerId)); od = od.filter((r) => r.customerId === int(customerId)); }
  if (partNo) { fc = fc.filter((r) => r.partNo === partNo); od = od.filter((r) => r.partNo === partNo); }
  return computeOffset(fc, od);
});

// Saved versions are immutable, so their rows are cached until a version is deleted or the DB is restored.
const frozen = new Map();
const clearFrozen = () => frozen.clear();
function snapshotRows(ref) {
  if (ref === 'live' || ref == null || ref === '') return forecastRows();
  const id = int(ref);
  if (frozen.has(id)) return frozen.get(id);
  if (!db.prepare('SELECT 1 FROM forecast_versions WHERE id=?').get(id)) throw httpError(404, `version ${ref} not found`);
  const rows = db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_version_rows WHERE version_id=?').all(id);
  if (frozen.size >= 12) frozen.clear();
  frozen.set(id, rows);
  return rows;
}

const text = (v) => { const t = String(v ?? '').trim(); return t ? t.slice(0, 100) : null; };

export function registerFeatureRoutes(app, writeAudit) {
  // Warm the shared calculations once at startup so the first user does not pay for them.
  setImmediate(() => { try { forecastRows(); orderRows(); offsetFor({}); } catch (e) { console.warn('[warm-up] skipped:', e.message); } });

  const exc = db.prepare('INSERT INTO import_exceptions (source,row_ref,customer_code,part_no,error) VALUES (?,?,?,?,?)');
  const upsertOrder = db.prepare(`INSERT INTO orders (order_no, customer_id, part_no, month_key, qty, status, order_date, requested_date, meta, plant, prod_line, district, amount_jpy) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(order_no, part_no) DO UPDATE SET customer_id=excluded.customer_id, month_key=excluded.month_key, qty=excluded.qty, status=excluded.status,
      order_date=COALESCE(excluded.order_date, orders.order_date), requested_date=COALESCE(excluded.requested_date, orders.requested_date), meta=COALESCE(excluded.meta, orders.meta), plant=COALESCE(excluded.plant, orders.plant), prod_line=COALESCE(excluded.prod_line, orders.prod_line), district=COALESCE(excluded.district, orders.district), amount_jpy=COALESCE(excluded.amount_jpy, orders.amount_jpy), updated_at=datetime('now')`);

  // ---- Orders -------------------------------------------------------------
  app.get('/api/orders', verifyToken, (req, res) => {
    const { from, to, customerId, partNo, q } = req.query;
    let rows = scopeRows(req, orderRows()).filter((r) => inRange(r, from, to));
    if (customerId) rows = rows.filter((r) => r.customerId === int(customerId));
    if (partNo) rows = rows.filter((r) => r.partNo === partNo);
    if (q) {
      const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name.toLowerCase()]));
      const needle = String(q).toLowerCase();
      rows = rows.filter((r) => `${r.orderNo} ${r.partNo} ${names.get(r.customerId) || ''}`.toLowerCase().includes(needle));
    }
    const limit = Number(req.query.limit); // optional cap keeps responses small for big databases
    res.set('X-Total-Count', String(rows.length));
    res.json(limit > 0 ? rows.slice(0, Math.min(limit, 10000)) : rows);
  });

  app.get('/api/orders/:id', verifyToken, (req, res) => {
    const o = db.prepare('SELECT id, order_no as orderNo, customer_id as customerId, part_no as partNo, month_key as monthKey, qty, status, order_date as orderDate, requested_date as requestedDate, meta, updated_at as updatedAt FROM orders WHERE id=?').get(int(req.params.id));
    if (!o) throw httpError(404, 'order not found');
    requireInScope(req, o.customerId);
    res.json({ ...o, meta: parseMeta(o.meta) });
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
        const orderDate = String(r?.orderDate || '').trim() || null; const requestedDate = String(r?.requestedDate || '').trim() || null;
        const monthKey = String(r?.monthKey || '').trim() || (isDate(requestedDate) ? requestedDate.slice(0, 7) : '');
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
        else if ((orderDate && !isDate(orderDate)) || (requestedDate && !isDate(requestedDate))) error = 'Invalid date (expected YYYY-MM-DD)';
        if (error) { exc.run('order-import', r?.rowRef || orderNo || null, r?.customerCode || null, partNo || null, error); rejected += 1; continue; }
        upsertOrder.run(orderNo, customerId, partNo, monthKey, Math.round(qty), status, orderDate, requestedDate, cleanMeta(r?.meta), text(r?.plant), text(r?.prodLine), text(r?.district), Number.isFinite(Number(r?.amountJpy)) && r?.amountJpy !== '' && r?.amountJpy != null ? Number(r.amountJpy) : null);
        if (r?.prodLine) db.prepare('UPDATE products SET prod_line=? WHERE part_no=? AND prod_line IS NULL').run(text(r.prodLine), partNo);
        imported += 1;
      }
    })();
    writeAudit(req.user.username, 'import', 'orders', null, null, { imported, rejected });
    res.json({ ok: true, imported, rejected });
  });

  app.put('/api/orders/:id/dates', verifyToken, (req, res) => {
    const od = req.body?.orderDate || null; const rd = req.body?.requestedDate || null;
    if ((od && !isDate(od)) || (rd && !isDate(rd))) throw httpError(400, 'Dates must be YYYY-MM-DD');
    const info = db.prepare("UPDATE orders SET order_date=?, requested_date=?, month_key=COALESCE(?, month_key), updated_at=datetime('now') WHERE id=?").run(od, rd, rd ? rd.slice(0, 7) : null, int(req.params.id));
    if (!info.changes) throw httpError(404, 'order not found');
    res.json({ ok: true });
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
    const { status, basis } = req.query;
    let rows = scopeRows(req, offsetFor(req.query));
    if (status) rows = rows.filter((r) => r.status === status);
    const byMonth = new Map();
    for (const r of rows) {
      const m = byMonth.get(r.monthKey) || { monthKey: r.monthKey, forecast: 0, orders: 0, remaining: 0, excess: 0 };
      m.forecast += r.forecast; m.orders += r.orders; m.remaining += r.remaining; m.excess += r.excess;
      byMonth.set(r.monthKey, m);
    }
    const limit = req.query.limit === '0' ? Infinity : Math.min(Number(req.query.limit) || 1000, 50000); // the table shows 1000; export asks for all
    res.json({ rows: rows.slice(0, limit), totalRows: rows.length, summary: summarizeOffset(rows), byMonth: [...byMonth.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey)), basis: basis || 'remaining' });
  });

  app.get('/api/offset/by-part', verifyToken, (req, res) => {
    const { from, to, customerId } = req.query;
    res.json(memo(`byPart|${from || ''}|${to || ''}|${customerId || ''}`, () => offsetByPart(offsetFor({ from, to, customerId }))));
  });

  const getInsights = ({ from, to } = {}) => memo(`insights|${from || ''}|${to || ''}`, () => {
      const customers = db.prepare('SELECT id, name, region FROM customers WHERE is_deleted=0').all();
      const active = new Set(customers.map((c) => c.id));
      return computeInsights(offsetFor({ from, to }).filter((r) => active.has(r.customerId)), customers);
    });
  app.get('/api/insights', verifyToken, (req, res) => res.json(getInsights(req.query)));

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

  // Multi-version demand analysis (2-8 versions, oldest first; 'live' = current forecast, always last).
  app.get('/api/versions/analysis', verifyToken, (req, res) => {
    const refs = [...new Set(String(req.query.versions || '').split(',').map((x) => x.trim()).filter(Boolean))];
    if (refs.length < 2 || refs.length > 8) throw httpError(400, 'Select between 2 and 8 versions');
    const meta = refs.map((ref) => (ref === 'live' ? { ref, name: 'Live forecast', order: Infinity } : (() => {
      const v = db.prepare('SELECT id, name FROM forecast_versions WHERE id=?').get(int(ref));
      if (!v) throw httpError(404, `version ${ref} not found`);
      return { ref, name: v.name, order: v.id };
    })())).sort((a, b) => a.order - b.order);
    const asOf = req.query.asOf && MONTH_RE.test(String(req.query.asOf)) ? String(req.query.asOf) : new Date().toISOString().slice(0, 7);
    const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
    const actuals = orderRows().filter((o) => o.status !== 'Cancelled');
    res.json(analyzeVersions(meta.map((m) => ({ ...m, rows: snapshotRows(m.ref) })), { actuals, asOfMonth: asOf, customerNames: names }));
  });

  app.get('/api/versions/:id', verifyToken, (req, res) => {
    const v = db.prepare('SELECT id, name, note, created_by as createdBy, total_qty as totalQty, created_at as createdAt FROM forecast_versions WHERE id=?').get(int(req.params.id));
    if (!v) throw httpError(404, 'version not found');
    res.json({ ...v, rows: snapshotRows(v.id) });
  });

  app.delete('/api/versions/:id', verifyToken, (req, res) => {
    const id = int(req.params.id);
    const ver = db.prepare('SELECT created_at FROM forecast_versions WHERE id=?').get(id);
    if (ver && underRetention(ver.created_at) && req.query.override !== 'retention') throw httpError(409, `Forecast versions are kept for at least ${RETENTION_YEARS} years (this one is newer). Confirm to delete it anyway.`);
    clearFrozen();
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
    const cap = Math.min(Number(req.query.limit) || 300, 5000);
    res.json({ ...labelled, cells: (labelled.cells || []).slice(0, cap), totalCells: (labelled.cells || []).length, by, bars: toWaterfallBars(labelled) });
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

  const computeMrp = ({ from, to, basis: asked } = {}) => {
    // no basis chosen and no forecast loaded yet: plan the materials for the orders on hand instead of showing nothing
    const basis = asked || (db.prepare('SELECT 1 FROM forecast_rows WHERE qty>0 LIMIT 1').get() ? '' : 'total');
    return computeMrpFor({ from, to, basis });
  };
  const computeMrpFor = ({ from, to, basis } = {}) => memo(`mrp|${from || ''}|${to || ''}|${basis || ''}`, () => {
    const off = offsetFor({ from, to });
    // basis: remaining (default) = forecast not yet covered by orders; forecast = full forecast;
    // total = open forecast plus orders (what must be built, counting orders that exceed forecast).
    const demand = off.map((r) => ({ partNo: r.partNo, monthKey: r.monthKey,
      qty: basis === 'forecast' ? r.forecast : basis === 'total' ? r.remaining + r.orders : r.remaining }));
    const agg = new Map();
    for (const d of demand) { const k = `${d.partNo}|${d.monthKey}`; const e = agg.get(k) || { ...d, qty: 0 }; e.qty += d.qty; agg.set(k, e); }
    const exploded = explodeDemand([...agg.values()], db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all());
    const stock = Object.fromEntries(db.prepare('SELECT part_no, on_hand FROM inventory').all().map((r) => [r.part_no, r.on_hand]));
    const months = [...new Set(exploded.rows.map((r) => r.monthKey))].sort();
    return { months, components: summarizeComponents(exploded.rows, stock), warnings: exploded.warnings, noBom: exploded.noBom, basis: basis || 'remaining' };
  }, { coreOnly: false });
  app.get('/api/mrp', verifyToken, (req, res) => res.json(computeMrp(req.query)));


  // ---- Lead time (LT) management -------------------------------------------
  const ltContext = (useStock = true) => ({
    bom: buildBomMap(db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all()),
    lt: new Map(db.prepare('SELECT part_no, lt_days, ship_days FROM lead_times').all().map((r) => [r.part_no, { ltDays: r.lt_days, shipDays: r.ship_days }])),
    stock: useStock ? new Map(db.prepare('SELECT part_no, on_hand FROM inventory').all().map((r) => [r.part_no, r.on_hand])) : null,
  });
  const dayNum = (v, name) => { const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 3650) throw httpError(400, `${name} must be a whole number of days (0-3650)`); return n; };

  app.get('/api/lead-times', verifyToken, (req, res) => {
    const ctx = ltContext(req.query.useStock !== '0');
    const parts = db.prepare("SELECT p.part_no as partNo, p.description, p.prod_line as prodLine, COALESCE((SELECT SUM(qty) FROM orders o WHERE o.part_no=p.part_no AND o.status<>'Cancelled'),0) as orderQty FROM products p ORDER BY p.part_no").all();
    const tops = new Set(ctx.bom.keys()); const comps = new Set([...ctx.bom.values()].flat().map((c) => c.partNo));
    const used = new Map();
    for (const [top, list] of ctx.bom) for (const c of list) { if (!used.has(c.partNo)) used.set(c.partNo, []); used.get(c.partNo).push(top); }
    const rows = parts.map((p) => {
      const rec = ctx.lt.get(p.partNo);
      const kind = tops.has(p.partNo) ? (comps.has(p.partNo) ? 'sub-assembly' : 'model') : comps.has(p.partNo) ? 'material' : p.orderQty > 0 ? 'model' : 'other'; // an ordered item with no BOM yet is a model too
      const calc = tops.has(p.partNo) ? computeLeadTime(p.partNo, 1, ctx) : null;
      return { partNo: p.partNo, description: p.description, prodLine: p.prodLine, orderQty: p.orderQty, kind, ltDays: rec?.ltDays ?? null, shipDays: rec?.shipDays ?? 0, usedIn: (used.get(p.partNo) || []).length, onHand: ctx.stock?.get(p.partNo) ?? null,
        total: calc && { totalDays: calc.totalDays, materialDays: calc.materialDays, productionDays: calc.productionDays, shipDays: calc.shipDays, bottleneck: calc.bottleneck, criticalPath: calc.criticalPath.map((x) => x.partNo), missing: calc.missing } };
    });
    res.json(rows);
  });

  app.put('/api/lead-times', verifyToken, (req, res) => {
    const partNo = String(req.body?.partNo || '').trim();
    if (!db.prepare('SELECT 1 FROM products WHERE part_no=?').get(partNo)) throw httpError(404, 'part not found');
    const ltDays = dayNum(req.body?.ltDays ?? 0, 'ltDays'); const shipDays = dayNum(req.body?.shipDays ?? 0, 'shipDays');
    const note = req.body?.note ? String(req.body.note).slice(0, 300) : null;
    db.prepare(`INSERT INTO lead_times (part_no, lt_days, ship_days, note) VALUES (?,?,?,?)
      ON CONFLICT(part_no) DO UPDATE SET lt_days=excluded.lt_days, ship_days=excluded.ship_days, note=excluded.note, updated_at=datetime('now')`).run(partNo, ltDays, shipDays, note);
    writeAudit(req.user.username, 'upsert', 'lead_times', partNo, null, { ltDays, shipDays });
    res.json({ ok: true });
  });

  // Same production / shipping time for every model of a product line (or all models), e.g. "ATJE: 30 days + 3 days shipping".
  app.put('/api/lead-times/bulk', verifyToken, (req, res) => {
    const line = String(req.body?.line || '').trim();
    const ltDays = dayNum(req.body?.ltDays ?? 0, 'ltDays'); const shipDays = dayNum(req.body?.shipDays ?? 0, 'shipDays');
    const overwrite = !!req.body?.overwrite;
    const ctx = ltContext(false); const comps = new Set([...ctx.bom.values()].flat().map((c) => c.partNo));
    const models = db.prepare("SELECT p.part_no as partNo, p.prod_line as prodLine FROM products p WHERE (EXISTS (SELECT 1 FROM orders o WHERE o.part_no=p.part_no) OR p.part_no IN (SELECT top_part_no FROM boms))")
      .all().filter((p) => !comps.has(p.partNo) && (!line || p.prodLine === line));
    const up = db.prepare(`INSERT INTO lead_times (part_no, lt_days, ship_days) VALUES (?,?,?) ${overwrite ? "ON CONFLICT(part_no) DO UPDATE SET lt_days=excluded.lt_days, ship_days=excluded.ship_days, updated_at=datetime('now')" : 'ON CONFLICT(part_no) DO NOTHING'}`);
    let set = 0; db.transaction(() => { for (const m of models) set += up.run(m.partNo, ltDays, shipDays).changes; })();
    writeAudit(req.user.username, 'bulk', 'lead_times', line || 'all models', null, { ltDays, shipDays, overwrite, set });
    res.json({ ok: true, models: models.length, set });
  });

  app.post('/api/lead-times/import', verifyToken, (req, res) => {
    const rows = req.body?.rows;
    if (!Array.isArray(rows)) throw httpError(400, 'rows must be an array');
    if (rows.length > MAX_ROWS) throw httpError(413, `too many rows (max ${MAX_ROWS})`);
    const known = new Set(db.prepare('SELECT part_no FROM products').all().map((p) => p.part_no));
    const up = db.prepare(`INSERT INTO lead_times (part_no, lt_days, ship_days, note) VALUES (?,?,?,?)
      ON CONFLICT(part_no) DO UPDATE SET lt_days=excluded.lt_days, ship_days=excluded.ship_days, note=COALESCE(excluded.note, lead_times.note), updated_at=datetime('now')`);
    let imported = 0; let rejected = 0;
    db.transaction(() => {
      for (const r of rows) {
        const partNo = String(r?.partNo || '').trim(); const lt = Number(r?.ltDays); const sh = Number(r?.shipDays ?? 0) || 0;
        let error = null;
        if (!partNo) error = 'Missing partNo'; else if (!known.has(partNo)) error = 'Product not found';
        else if (!Number.isInteger(lt) || lt < 0 || lt > 3650) error = 'Invalid ltDays'; else if (!Number.isInteger(sh) || sh < 0 || sh > 3650) error = 'Invalid shipDays';
        if (error) { exc.run('lt-import', r?.rowRef || partNo || null, null, partNo || null, error); rejected += 1; continue; }
        up.run(partNo, lt, sh, r?.note ? String(r.note).slice(0, 300) : null); imported += 1;
      }
    })();
    writeAudit(req.user.username, 'import', 'lead_times', null, null, { imported, rejected });
    res.json({ ok: true, imported, rejected });
  });

  // Quote check: can we ship `qty` of `partNo` by `requestedDate`? (use before accepting a short order)
  app.get('/api/lead-times/check', verifyToken, (req, res) => {
    const partNo = String(req.query.partNo || '').trim(); const qty = Number(req.query.qty) || 1;
    if (!db.prepare('SELECT 1 FROM products WHERE part_no=?').get(partNo)) throw httpError(404, 'part not found');
    const ctx = ltContext(req.query.useStock !== '0');
    const calc = computeLeadTime(partNo, qty, ctx);
    res.json({ partNo, qty, ...calc, ...assess({ orderDate: req.query.orderDate, requestedDate: req.query.requestedDate, totalDays: calc.totalDays }) });
  });

  // Open orders judged against LT: which ones are short-notice orders?
  const getLtOrders = (useStock = true) => memo(`ltOrders|${useStock}`, () => {
      const ctx = ltContext(useStock);
      const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
      const cache = new Map();
      const out = orderRows().filter((o) => !['Shipped', 'Delivered', 'Cancelled'].includes(o.status)).map((o) => {
        const k = `${o.partNo}|${o.qty}`;
        if (!cache.has(k)) cache.set(k, computeLeadTime(o.partNo, o.qty, ctx));
        const c = cache.get(k);
        const a = assess({ orderDate: o.orderDate, requestedDate: o.requestedDate, totalDays: c.totalDays });
        return { ...o, customerName: names.get(o.customerId) || '', requiredDays: c.totalDays, materialDays: c.materialDays, productionDays: c.productionDays, shipDays: c.shipDays,
          bottleneck: c.bottleneck?.partNo || null, bottleneckDays: c.bottleneck?.days ?? 0, missing: c.missing.length, ...a,
          shortByDays: a.slackDays != null && a.slackDays < 0 ? -a.slackDays : 0 };
      });
      const rank = { short: 0, tight: 1, 'no-date': 2, ok: 3 };
      out.sort((a, b) => rank[a.verdict] - rank[b.verdict] || (a.slackDays ?? 1e9) - (b.slackDays ?? 1e9));
      const count = (v) => out.filter((o) => o.verdict === v).length;
      return { today: today(), summary: { total: out.length, short: count('short'), tight: count('tight'), ok: count('ok'), noDate: count('no-date') }, orders: out };
    }, { coreOnly: false });
  app.get('/api/lead-times/orders', verifyToken, (req, res) => {
    const useStock = req.query.useStock !== '0';
    const all = getLtOrders(useStock);
    const verdict = req.query.verdict ? String(req.query.verdict) : '';
    const list = verdict ? all.orders.filter((o) => o.verdict === verdict) : all.orders;
    const limit = Math.min(Number(req.query.limit) || 500, 20000); // summary always covers every open order
    res.json({ today: all.today, summary: all.summary, shown: Math.min(list.length, limit), matching: list.length, orders: list.slice(0, limit) });
  });

  // ---- Customer 360 + activities (Salesforce-style account view) -----------
  const TYPES = ['Note', 'Call', 'Email', 'Meeting', 'Task'];
  app.get('/api/activities', verifyToken, (req, res) => {
    const { customerId, status } = req.query;
    let sql = `SELECT a.id, a.customer_id as customerId, c.name as customerName, a.type, a.subject, a.notes, a.due_date as dueDate, a.status, a.owner, a.created_at as createdAt, a.completed_at as completedAt
      FROM activities a JOIN customers c ON c.id=a.customer_id WHERE 1=1`; const args = [];
    if (customerId) { sql += ' AND a.customer_id=?'; args.push(int(customerId)); }
    if (req.scope) sql += ` AND a.customer_id IN (${[...req.scope, -1].map(Number).join(',')})`;
    if (status) { sql += ' AND a.status=?'; args.push(String(status)); }
    sql += " ORDER BY (a.status='Open') DESC, COALESCE(a.due_date,'9999') ASC, a.id DESC LIMIT 500";
    res.json(db.prepare(sql).all(...args));
  });

  app.post('/api/activities', verifyToken, (req, res) => {
    const b = req.body || {}; const subject = String(b.subject || '').trim(); const type = TYPES.includes(b.type) ? b.type : 'Note';
    if (!subject) throw httpError(400, 'subject is required');
    requireInScope(req, int(b.customerId));
    if (!db.prepare('SELECT 1 FROM customers WHERE id=?').get(int(b.customerId))) throw httpError(404, 'customer not found');
    if (b.dueDate && !isDate(b.dueDate)) throw httpError(400, 'dueDate must be YYYY-MM-DD');
    const status = b.status === 'Done' ? 'Done' : 'Open';
    const info = db.prepare("INSERT INTO activities (customer_id, type, subject, notes, due_date, status, owner, completed_at) VALUES (?,?,?,?,?,?,?,?)")
      .run(int(b.customerId), type, subject.slice(0, 200), b.notes ? String(b.notes).slice(0, 2000) : null, b.dueDate || null, status, req.user.username, status === 'Done' ? new Date().toISOString() : null);
    res.status(201).json({ id: info.lastInsertRowid });
  });

  app.put('/api/activities/:id', verifyToken, (req, res) => {
    const id = int(req.params.id); const cur = db.prepare('SELECT * FROM activities WHERE id=?').get(id);
    if (!cur) throw httpError(404, 'activity not found');
    requireInScope(req, cur.customer_id);
    const b = req.body || {};
    const status = b.status ? (b.status === 'Done' ? 'Done' : 'Open') : cur.status;
    if (b.dueDate && !isDate(b.dueDate)) throw httpError(400, 'dueDate must be YYYY-MM-DD');
    db.prepare('UPDATE activities SET subject=?, notes=?, due_date=?, status=?, completed_at=? WHERE id=?').run(
      b.subject != null ? String(b.subject).trim().slice(0, 200) || cur.subject : cur.subject, b.notes !== undefined ? b.notes : cur.notes,
      b.dueDate !== undefined ? b.dueDate || null : cur.due_date, status, status === 'Done' ? (cur.completed_at || new Date().toISOString()) : null, id);
    res.json({ ok: true });
  });

  app.delete('/api/activities/:id', verifyToken, (req, res) => {
    const act = db.prepare('SELECT customer_id FROM activities WHERE id=?').get(int(req.params.id));
    if (act) requireInScope(req, act.customer_id);
    const info = db.prepare('DELETE FROM activities WHERE id=?').run(int(req.params.id));
    if (!info.changes) throw httpError(404, 'activity not found');
    res.json({ ok: true });
  });

  const customer360 = (id, req) => {
    if (req) requireInScope(req, id);
    const customer = db.prepare('SELECT id, code, name, region, is_deleted as isDeleted, meta FROM customers WHERE id=?').get(id);
    if (!customer) throw httpError(404, 'customer not found');
    customer.meta = parseMeta(customer.meta);
    const od = orderRows().filter((r) => r.customerId === id);
    const off = offsetFor({ customerId: id });
    const forecast = off.reduce((s, r) => s + r.forecast, 0); const orders = off.reduce((s, r) => s + r.orders, 0);
    const byMonth = new Map();
    for (const r of off) { const m = byMonth.get(r.monthKey) || { monthKey: r.monthKey, forecast: 0, orders: 0, gap: 0 }; m.forecast += r.forecast; m.orders += r.orders; m.gap += r.remaining; byMonth.set(r.monthKey, m); }
    const byPart = new Map();
    for (const r of off) { const p = byPart.get(r.partNo) || { partNo: r.partNo, forecast: 0, orders: 0, gap: 0 }; p.forecast += r.forecast; p.orders += r.orders; p.gap += r.remaining; byPart.set(r.partNo, p); }
    const ctx = ltContext(true);
    const open = od.filter((o) => !['Shipped', 'Delivered', 'Cancelled'].includes(o.status)).map((o) => {
      const c = computeLeadTime(o.partNo, o.qty, ctx); return { ...o, requiredDays: c.totalDays, ...assess({ orderDate: o.orderDate, requestedDate: o.requestedDate, totalDays: c.totalDays }) };
    });
    const activities = db.prepare('SELECT id, type, subject, notes, due_date as dueDate, status, owner, created_at as createdAt FROM activities WHERE customer_id=? ORDER BY (status=\'Open\') DESC, COALESCE(due_date,\'9999\'), id DESC LIMIT 50').all(id);
    const opps = db.prepare(`${OPP_SELECT} WHERE o.customer_id=? ORDER BY o.month_key`).all(id).map(withCategory);
    return {
      opportunities: opps, weightedPipeline: opps.filter((o) => !['Closed Won', 'Closed Lost'].includes(o.stage)).reduce((s2, o) => s2 + o.weightedQty, 0),
      customer, kpis: { forecast, orders, coverage: forecast ? Math.min(orders / forecast, 1) : null, openGap: off.reduce((s, r) => s + r.remaining, 0), openOrders: open.length, shortOrders: open.filter((o) => o.verdict === 'short').length, overdueTasks: activities.filter((a) => a.status === 'Open' && a.dueDate && a.dueDate < today()).length },
      months: [...byMonth.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey)), parts: [...byPart.values()].sort((a, b) => b.forecast - a.forecast).slice(0, 10),
      openOrders: open.sort((a, b) => (a.slackDays ?? 1e9) - (b.slackDays ?? 1e9)).slice(0, 20), activities,
    };
  };
  app.get('/api/customers/:id/360', verifyToken, (req, res) => res.json(customer360(int(req.params.id), req)));

  // ---- Opportunities / pipeline / weighted forecast -------------------------
  const OPP_SELECT = `SELECT o.id, o.customer_id as customerId, c.name as customerName, o.name, o.part_no as partNo, o.month_key as monthKey, o.qty, o.stage, o.probability,
    o.owner, o.note, o.converted_at as convertedAt, o.updated_at as updatedAt FROM opportunities o JOIN customers c ON c.id=o.customer_id`;
  const withCategory = (o) => ({ ...o, category: stageInfo(o.stage)?.category, weightedQty: weighted(o) });

  function oppInput(b, cur = {}) {
    const name = String(b.name ?? cur.name ?? '').trim();
    const customerId = int(b.customerId ?? cur.customer_id);
    const stage = b.stage ?? cur.stage ?? 'Prospecting';
    const monthKey = String(b.monthKey ?? cur.month_key ?? '').trim();
    const partNo = (b.partNo !== undefined ? String(b.partNo || '').trim() : cur.part_no) || null;
    const qty = Number(b.qty ?? cur.qty ?? 0);
    const stageChanged = b.stage !== undefined && b.stage !== cur.stage;
    const probability = b.probability !== undefined && b.probability !== '' ? Number(b.probability) : stageChanged || cur.probability == null ? stageInfo(stage)?.probability : cur.probability;
    if (!name) throw httpError(400, 'name is required');
    if (!db.prepare('SELECT 1 FROM customers WHERE id=?').get(customerId)) throw httpError(404, 'customer not found');
    if (!stageInfo(stage)) throw httpError(400, `stage must be one of: ${STAGES.map((s) => s.name).join(', ')}`);
    if (!MONTH_RE.test(monthKey)) throw httpError(400, 'monthKey must be YYYY-MM');
    if (partNo && !db.prepare('SELECT 1 FROM products WHERE part_no=?').get(partNo)) throw httpError(404, 'part not found');
    if (!validQty(qty)) throw httpError(400, 'qty must be a non-negative number');
    if (!Number.isInteger(probability) || probability < 0 || probability > 100) throw httpError(400, 'probability must be a whole number 0-100');
    return { name: name.slice(0, 200), customerId, stage, monthKey, partNo, qty: Math.round(qty), probability, note: b.note !== undefined ? (b.note ? String(b.note).slice(0, 1000) : null) : cur.note ?? null };
  }

  app.get('/api/opportunities', verifyToken, (req, res) => {
    const { customerId, stage } = req.query; let sql = `${OPP_SELECT} WHERE 1=1`; const args = [];
    if (customerId) { sql += ' AND o.customer_id=?'; args.push(int(customerId)); }
    if (req.scope) sql += ` AND o.customer_id IN (${[...req.scope, -1].map(Number).join(',')})`;
    if (stage) { sql += ' AND o.stage=?'; args.push(String(stage)); }
    res.json(db.prepare(`${sql} ORDER BY o.month_key, o.id LIMIT 1000`).all(...args).map(withCategory));
  });

  app.post('/api/opportunities', verifyToken, (req, res) => {
    const v = oppInput(req.body || {});
    requireInScope(req, v.customerId);
    const info = db.prepare('INSERT INTO opportunities (customer_id, name, part_no, month_key, qty, stage, probability, owner, note) VALUES (?,?,?,?,?,?,?,?,?)')
      .run(v.customerId, v.name, v.partNo, v.monthKey, v.qty, v.stage, v.probability, req.user.username, v.note);
    writeAudit(req.user.username, 'create', 'opportunities', String(info.lastInsertRowid), null, v);
    res.status(201).json({ id: info.lastInsertRowid });
  });

  app.put('/api/opportunities/:id', verifyToken, (req, res) => {
    const id = int(req.params.id); const cur = db.prepare('SELECT * FROM opportunities WHERE id=?').get(id);
    if (!cur) throw httpError(404, 'opportunity not found');
    requireInScope(req, cur.customer_id);
    if (cur.converted_at && (req.body?.qty !== undefined || req.body?.partNo !== undefined || req.body?.monthKey !== undefined)) throw httpError(409, 'Already converted to forecast; qty, part and month are locked');
    const v = oppInput(req.body || {}, cur);
    requireInScope(req, v.customerId);
    db.prepare("UPDATE opportunities SET name=?, customer_id=?, part_no=?, month_key=?, qty=?, stage=?, probability=?, note=?, updated_at=datetime('now') WHERE id=?")
      .run(v.name, v.customerId, v.partNo, v.monthKey, v.qty, v.stage, v.probability, v.note, id);
    if (v.stage !== cur.stage) writeAudit(req.user.username, 'stage', 'opportunities', String(id), { stage: cur.stage }, { stage: v.stage, probability: v.probability });
    res.json({ ok: true });
  });

  app.delete('/api/opportunities/:id', verifyToken, (req, res) => {
    const opp = db.prepare('SELECT customer_id FROM opportunities WHERE id=?').get(int(req.params.id));
    if (opp) requireInScope(req, opp.customer_id);
    const info = db.prepare('DELETE FROM opportunities WHERE id=?').run(int(req.params.id));
    if (!info.changes) throw httpError(404, 'opportunity not found');
    res.json({ ok: true });
  });

  // Closed Won -> add its quantity to the customer's forecast cell (once).
  app.post('/api/opportunities/:id/convert', verifyToken, (req, res) => {
    const id = int(req.params.id); const o = db.prepare('SELECT * FROM opportunities WHERE id=?').get(id);
    if (!o) throw httpError(404, 'opportunity not found');
    requireInScope(req, o.customer_id);
    if (o.stage !== 'Closed Won') throw httpError(409, 'Only Closed Won opportunities can be converted to forecast');
    if (!o.part_no) throw httpError(409, 'Set a part number before converting');
    if (o.converted_at) throw httpError(409, 'Already converted');
    db.transaction(() => {
      db.prepare(`INSERT INTO forecast_rows (customer_id, part_no, month_key, qty) VALUES (?,?,?,?)
        ON CONFLICT(customer_id, part_no, month_key) DO UPDATE SET qty=qty+excluded.qty, version_no=version_no+1, updated_at=datetime('now')`).run(o.customer_id, o.part_no, o.month_key, o.qty);
      db.prepare("UPDATE opportunities SET converted_at=datetime('now'), updated_at=datetime('now') WHERE id=?").run(id);
    })();
    writeAudit(req.user.username, 'convert', 'opportunities', String(id), null, { partNo: o.part_no, monthKey: o.month_key, qty: o.qty });
    res.json({ ok: true });
  });

  const getPipeline = () => {
    const opps = db.prepare(`${OPP_SELECT} WHERE o.converted_at IS NULL OR o.stage<>'Closed Won'`).all().map(withCategory);
    const fbm = {}; for (const r of forecastRows()) fbm[r.monthKey] = (fbm[r.monthKey] || 0) + r.qty;
    // converted wins are already inside the forecast, so they are not counted twice
    return { stages: STAGES, ...summarizePipeline(opps, fbm) };
  };
  app.get('/api/pipeline/summary', verifyToken, (_req, res) => res.json(getPipeline()));

  // ---- Data-analysis assistant (rule-based, runs locally, read-only) ----------
  app.get('/api/assistant', verifyToken, (req, res) => {
    const q = String(req.query.q || '').slice(0, 300);
    const lower = q.toLowerCase();
    const byLength = (a, b) => b.length - a.length;
    const data = {
      findCustomer: () => {
        const rows = db.prepare('SELECT id, code, name FROM customers WHERE is_deleted=0').all().sort((a, b) => byLength(a.name, b.name));
        return rows.find((c) => c.name && lower.includes(c.name.toLowerCase())) || rows.find((c) => c.code && new RegExp(`(^|[^a-z0-9])${c.code.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(lower)) || null;
      },
      findPart: () => db.prepare('SELECT part_no FROM products').all().map((r) => r.part_no).sort(byLength).find((pn) => lower.includes(pn.toLowerCase())) || null,
      leadTime: (partNo) => computeLeadTime(partNo, 1, ltContext(true)),
      partInfo: (partNo) => {
        const off = offsetFor({ partNo });
        const months = new Map();
        for (const r of off) { const m = months.get(r.monthKey) || { monthKey: r.monthKey, forecast: 0, orders: 0, remaining: 0 }; m.forecast += r.forecast; m.orders += r.orders; m.remaining += r.remaining; months.set(r.monthKey, m); }
        const sum = (k) => off.reduce((s2, r) => s2 + r[k], 0);
        const forecast = sum('forecast'); const orders = sum('orders');
        const stock = db.prepare('SELECT on_hand FROM inventory WHERE part_no=?').get(partNo);
        const hasLt = db.prepare('SELECT 1 FROM lead_times WHERE part_no=?').get(partNo);
        return { forecast, orders, remaining: sum('remaining'), coverage: forecast ? Math.min(orders / forecast, 1) : null, onHand: stock ? stock.on_hand : null,
          leadDays: hasLt ? computeLeadTime(partNo, 1, ltContext(true)).totalDays : null, months: [...months.values()].sort((a, b) => (a.monthKey < b.monthKey ? -1 : 1)) };
      },
      customer360: (id) => customer360(id),
      ltOrders: () => getLtOrders(true),
      mrp: () => computeMrp({}),
      pipeline: () => getPipeline(),
      insights: () => getInsights({}),
      monthInfo: (monthKey) => { const off = offsetFor({ from: monthKey, to: monthKey }); return { forecast: off.reduce((s2, r) => s2 + r.forecast, 0), orders: off.reduce((s2, r) => s2 + r.orders, 0), gap: off.reduce((s2, r) => s2 + r.remaining, 0) }; },
      latestVersionChange: () => {
        const saved = db.prepare('SELECT id, name FROM forecast_versions ORDER BY id DESC LIMIT 2').all().reverse();
        if (!saved.length) return null;
        const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
        const metas = [...saved.map((v) => ({ ref: String(v.id), name: v.name })), { ref: 'live', name: 'Live forecast' }];
        return analyzeVersions(metas.map((m) => ({ ...m, rows: snapshotRows(m.ref) })), { customerNames: names });
      },
    };
    // findCustomer / findPart look at the question text captured above
    const lang = ['zh-TW', 'ja', 'en'].includes(req.query.lang) ? req.query.lang : undefined;
    const out = answerQuestion(q, { ...data, findCustomer: (txt) => { void txt; return data.findCustomer(); }, findPart: (txt) => { void txt; return data.findPart(); } }, lang);
    res.json(out);
  });

  // ---- Backup / restore (admin) -------------------------------------------
  const BACKUP_TABLES = ['customers', 'products', 'boms', 'forecast_rows', 'orders', 'forecast_versions', 'forecast_version_rows', 'inventory', 'lead_times', 'activities', 'opportunities', 'process_map'];
  const OPTIONAL_TABLES = new Set(['lead_times', 'activities', 'opportunities', 'process_map']); // absent in backups made before these existed
  const adminOnly = (req, _res, next) => (req.user?.role === 'admin' ? next() : next(httpError(403, 'Admin role required')));

  app.get('/api/backup', verifyToken, adminOnly, (req, res) => {
    const tables = Object.fromEntries(BACKUP_TABLES.map((t) => [t, db.prepare(`SELECT * FROM ${t}`).all()]));
    writeAudit(req.user.username, 'backup', 'database', null, null, Object.fromEntries(Object.entries(tables).map(([k, v]) => [k, v.length])));
    res.set('Content-Disposition', `attachment; filename="forecast-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.json({ app: 'dynamic-forecast-management', version: 1, exportedAt: new Date().toISOString(), tables });
  });

  app.post('/api/restore', verifyToken, adminOnly, (req, res) => {
    clearFrozen();
    const b = req.body;
    if (b?.app !== 'dynamic-forecast-management' || b.version !== 1 || typeof b.tables !== 'object') throw httpError(400, 'Not a valid backup file');
    for (const t of BACKUP_TABLES) if (!Array.isArray(b.tables[t]) && !OPTIONAL_TABLES.has(t)) throw httpError(400, `Backup is missing table "${t}"`);
    backupNow('pre-restore'); // safety copy of what is about to be replaced
    const counts = {};
    db.transaction(() => {
      // children first, then parents; foreign keys stay enforced
      for (const t of [...BACKUP_TABLES].reverse()) db.prepare(`DELETE FROM ${t}`).run();
      for (const t of BACKUP_TABLES) {
        const rows = b.tables[t] || []; counts[t] = rows.length;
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
