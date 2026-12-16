// Dashboard drill-down data: order and forecast quantity AND amount (JPY), split by plant / process (SMT, Assembly) /
// shipping district / customer, biggest customers first, and an urgent-vs-stable view of the orders.
//  * plant        = the factory on the order (JPM1, JPM2, ...)
//  * process      = SMT or Assembly, taken from the product line through the editable mapping (Settings of the dashboard)
//  * district     = shipping district of the order
//  * urgent order = ordered closer to the due date than the model's standard lead time (production + material + shipping, from the
//                   lead-time table and BOM); models without a lead time use "ordered <= N days before the due date" (default 90)
import { db } from './db.js';
import { buildBomMap, computeLeadTime, diffDays, isDate } from './services/leadtime.js';

const httpError = (status, message) => Object.assign(new Error(message), { status });
const PROCESSES = ['SMT', 'Assembly', 'Other'];

function loadContext() {
  const customers = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
  const map = new Map(db.prepare('SELECT line, process FROM process_map').all().map((r) => [r.line, r.process]));
  const ctx = {
    bom: buildBomMap(db.prepare('SELECT top_part_no as topPartNo, component_part_no as componentPartNo, qty FROM boms').all()),
    lt: new Map(db.prepare('SELECT part_no, lt_days, ship_days FROM lead_times').all().map((r) => [r.part_no, { ltDays: r.lt_days, shipDays: r.ship_days }])),
    stock: null,
  };
  const processOf = (line) => (line ? map.get(line) || 'Unassigned' : 'Unassigned');
  return { customers, ctx, processOf, map };
}

function enrichOrders(urgentDays) {
  const { customers, ctx, processOf } = loadContext();
  const ltCache = new Map();
  const rows = db.prepare("SELECT id, order_no as orderNo, customer_id as customerId, part_no as partNo, month_key as monthKey, qty, status, order_date as orderDate, requested_date as requestedDate, plant, prod_line as prodLine, district, amount_jpy as amountJpy FROM orders WHERE status<>'Cancelled'").all();
  return { customers, processOf, rows: rows.map((o) => {
    const leadDays = isDate(o.orderDate) && isDate(o.requestedDate) ? diffDays(o.requestedDate, o.orderDate) : null;
    let standard = null;
    if (ctx.lt.has(o.partNo)) { if (!ltCache.has(o.partNo)) ltCache.set(o.partNo, computeLeadTime(o.partNo, 1, ctx).totalDays); standard = ltCache.get(o.partNo); }
    const basis = standard != null && standard > 0 ? 'lt' : 'days';
    const urgent = leadDays == null ? false : basis === 'lt' ? leadDays < standard : leadDays <= urgentDays;
    return { ...o, customerName: customers.get(o.customerId) || String(o.customerId), process: processOf(o.prodLine), leadDays, standardLt: standard, basis, urgent, amountJpy: o.amountJpy ?? 0 };
  }) };
}

const parseFilters = (q) => ({ plant: q.plant || '', process: q.process || '', district: q.district || '', customerId: q.customerId ? Number(q.customerId) : null, month: q.month || '', urgency: q.urgency || '', partNo: q.partNo || '' });
const keep = (o, f) => (!f.plant || (o.plant || '—') === f.plant) && (!f.process || o.process === f.process) && (!f.district || (o.district || '—') === f.district)
  && (!f.customerId || o.customerId === f.customerId) && (!f.month || o.monthKey === f.month) && (!f.partNo || o.partNo === f.partNo)
  && (!f.urgency || (f.urgency === 'urgent') === o.urgent);

export function registerDashboardRoutes(app, { verifyToken, writeAudit }) {
  const urgentDaysOf = (q) => { const n = Math.round(Number(q.urgentDays)); return n >= 1 && n <= 720 ? n : 90; };

  app.get('/api/dashboard/breakdown', verifyToken, (req, res) => {
    const urgentDays = urgentDaysOf(req.query);
    const f = parseFilters(req.query);
    const by = ['plant', 'process', 'district', 'customer', 'none'].includes(req.query.by) ? req.query.by : 'plant';
    const { rows: all, customers, processOf } = enrichOrders(urgentDays);
    const orders = all.filter((o) => keep(o, { ...f, month: '' }));
    const groupOf = (o) => (by === 'plant' ? o.plant || '—' : by === 'process' ? o.process : by === 'district' ? o.district || '—' : by === 'customer' ? o.customerName : 'Orders');

    // average price per unit: part first, then customer, so forecast quantity can be shown as an estimated amount
    const price = new Map(); const cprice = new Map();
    for (const o of all) { if (o.qty > 0 && o.amountJpy > 0) { const p = price.get(o.partNo) || { q: 0, a: 0 }; p.q += o.qty; p.a += o.amountJpy; price.set(o.partNo, p); const c = cprice.get(o.customerId) || { q: 0, a: 0 }; c.q += o.qty; c.a += o.amountJpy; cprice.set(o.customerId, c); } }
    const unit = (partNo, cid) => { const p = price.get(partNo); if (p) return p.a / p.q; const c = cprice.get(cid); return c ? c.a / c.q : 0; };

    // forecast: customer district (most common order district) and product process can filter it; plant cannot (forecast has no plant)
    const custDistrict = new Map(); { const tally = new Map(); for (const o of all) if (o.district) { const k = `${o.customerId}|${o.district}`; tally.set(k, (tally.get(k) || 0) + o.qty); } const best = new Map(); for (const [k, v] of tally) { const [cid, d] = k.split('|'); if (!best.has(cid) || v > best.get(cid).v) best.set(cid, { d, v }); } for (const [cid, b] of best) custDistrict.set(Number(cid), b.d); }
    const prodLine = new Map(db.prepare('SELECT part_no, prod_line FROM products').all().map((p) => [p.part_no, p.prod_line]));
    const fc = db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows WHERE qty>0').all()
      .filter((r) => (!f.process || processOf(prodLine.get(r.partNo)) === f.process) && (!f.district || (custDistrict.get(r.customerId) || '—') === f.district) && (!f.customerId || r.customerId === f.customerId));

    const months = new Map(); const groupTotals = new Map();
    const monthRow = (m) => { if (!months.has(m)) months.set(m, { monthKey: m, orderQty: 0, orderJpy: 0, forecastQty: 0, forecastJpy: 0, urgentQty: 0, stableQty: 0, groups: {} }); return months.get(m); };
    for (const o of orders) {
      const m = monthRow(o.monthKey); const g = groupOf(o);
      m.orderQty += o.qty; m.orderJpy += o.amountJpy; o.urgent ? (m.urgentQty += o.qty) : (m.stableQty += o.qty);
      const cell = m.groups[g] || (m.groups[g] = { qty: 0, jpy: 0 }); cell.qty += o.qty; cell.jpy += o.amountJpy;
      groupTotals.set(g, (groupTotals.get(g) || 0) + o.qty);
    }
    for (const r of fc) { const m = monthRow(r.monthKey); m.forecastQty += r.qty; m.forecastJpy += r.qty * unit(r.partNo, r.customerId); }
    const monthList = [...months.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey)).map((m) => ({ ...m, forecastJpy: Math.round(m.forecastJpy), orderJpy: Math.round(m.orderJpy) }));

    const cust = new Map();
    for (const o of orders) { const c = cust.get(o.customerId) || { customerId: o.customerId, name: o.customerName, district: o.district || '—', orderQty: 0, orderJpy: 0, forecastQty: 0, urgentQty: 0, stableQty: 0, orderLines: 0 }; c.orderQty += o.qty; c.orderJpy += o.amountJpy; c.orderLines += 1; o.urgent ? (c.urgentQty += o.qty) : (c.stableQty += o.qty); cust.set(o.customerId, c); }
    for (const r of fc) { const c = cust.get(r.customerId) || { customerId: r.customerId, name: customers.get(r.customerId) || String(r.customerId), district: custDistrict.get(r.customerId) || '—', orderQty: 0, orderJpy: 0, forecastQty: 0, urgentQty: 0, stableQty: 0, orderLines: 0 }; c.forecastQty += r.qty; cust.set(r.customerId, c); }
    const customerList = [...cust.values()].map((c) => ({ ...c, orderJpy: Math.round(c.orderJpy), urgentShare: c.orderQty ? c.urgentQty / c.orderQty : 0 })).sort((a, b) => b.orderQty - a.orderQty || b.forecastQty - a.forecastQty);

    const dist = new Map();
    for (const o of orders) { const k = o.district || '—'; const d = dist.get(k) || { district: k, orderQty: 0, orderJpy: 0, customers: new Set() }; d.orderQty += o.qty; d.orderJpy += o.amountJpy; d.customers.add(o.customerId); dist.set(k, d); }
    const districts = [...dist.values()].map((d) => ({ district: d.district, orderQty: d.orderQty, orderJpy: Math.round(d.orderJpy), customers: d.customers.size })).sort((a, b) => b.orderQty - a.orderQty);

    const sum = (keyFn) => { const m = new Map(); for (const o of orders) { const k = keyFn(o); const t = m.get(k) || { name: k, orderQty: 0, orderJpy: 0, urgentQty: 0 }; t.orderQty += o.qty; t.orderJpy += o.amountJpy; if (o.urgent) t.urgentQty += o.qty; m.set(k, t); } return [...m.values()].map((t) => ({ ...t, orderJpy: Math.round(t.orderJpy) })).sort((a, b) => b.orderQty - a.orderQty); };

    // urgent-vs-stable heat map: every customer (biggest first) x every month with orders
    const heatMonths = monthList.filter((m) => m.orderQty > 0).map((m) => m.monthKey);
    const cellMap = new Map();
    for (const o of orders) { const k = `${o.customerId}|${o.monthKey}`; const c = cellMap.get(k) || { urgent: 0, stable: 0 }; o.urgent ? (c.urgent += o.qty) : (c.stable += o.qty); cellMap.set(k, c); }
    const heatRows = customerList.filter((c) => c.orderQty > 0).map((c) => ({ customerId: c.customerId, name: c.name, total: c.orderQty, urgentQty: c.urgentQty, cells: heatMonths.map((m) => cellMap.get(`${c.customerId}|${m}`) || { urgent: 0, stable: 0 }) }));

    const totals = { orderQty: 0, orderJpy: 0, urgentQty: 0, stableQty: 0, forecastQty: 0, forecastJpy: 0, orderLines: orders.length, urgentLines: orders.filter((o) => o.urgent).length, ltBasisLines: orders.filter((o) => o.basis === 'lt').length };
    for (const m of monthList) { totals.orderQty += m.orderQty; totals.orderJpy += m.orderJpy; totals.urgentQty += m.urgentQty; totals.stableQty += m.stableQty; totals.forecastQty += m.forecastQty; totals.forecastJpy += m.forecastJpy; }
    const uniq = (fn) => [...new Set(all.map(fn))].sort();
    res.json({
      by, urgentDays, filters: { plants: uniq((o) => o.plant || '—'), processes: [...new Set([...PROCESSES.slice(0, 2), ...all.map((o) => o.process)])], districts: uniq((o) => o.district || '—') },
      months: monthList, groups: [...groupTotals].sort((a, b) => b[1] - a[1]).map(([g]) => g), customers: customerList, districts,
      byPlant: sum((o) => o.plant || '—'), byProcess: sum((o) => o.process), totals, heat: { months: heatMonths, rows: heatRows },
      forecastNote: f.plant ? 'Forecast has no plant: shown for all plants' : '',
    });
  });

  // Every underlying row for a chart click: all matching order lines plus the forecast cells behind them.
  app.get('/api/dashboard/lines', verifyToken, (req, res) => {
    const f = parseFilters(req.query); const urgentDays = urgentDaysOf(req.query);
    const { rows: all, processOf } = enrichOrders(urgentDays);
    const orders = all.filter((o) => keep(o, f)).sort((a, b) => (a.requestedDate || '').localeCompare(b.requestedDate || '') || b.qty - a.qty);
    const prodLine = new Map(db.prepare('SELECT part_no, prod_line FROM products').all().map((p) => [p.part_no, p.prod_line]));
    const names = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
    const forecast = db.prepare('SELECT customer_id as customerId, part_no as partNo, month_key as monthKey, qty FROM forecast_rows WHERE qty>0').all()
      .filter((r) => (!f.customerId || r.customerId === f.customerId) && (!f.month || r.monthKey === f.month) && (!f.partNo || r.partNo === f.partNo) && (!f.process || processOf(prodLine.get(r.partNo)) === f.process))
      .map((r) => ({ ...r, customerName: names.get(r.customerId) || String(r.customerId) })).sort((a, b) => b.qty - a.qty);
    const limit = Math.min(Math.max(Number(req.query.limit) || 5000, 1), 20000);
    res.json({
      summary: { lines: orders.length, orderQty: orders.reduce((s, o) => s + o.qty, 0), orderJpy: Math.round(orders.reduce((s, o) => s + o.amountJpy, 0)), urgentQty: orders.filter((o) => o.urgent).reduce((s, o) => s + o.qty, 0), forecastQty: forecast.reduce((s, r) => s + r.qty, 0) },
      orders: orders.slice(0, limit), truncated: orders.length > limit, forecast: forecast.slice(0, limit),
    });
  });

  app.get('/api/process-map', verifyToken, (_req, res) => {
    const assigned = new Map(db.prepare('SELECT line, process FROM process_map').all().map((r) => [r.line, r.process]));
    const lines = db.prepare("SELECT prod_line as line, COUNT(*) as orders, SUM(qty) as qty, COUNT(DISTINCT part_no) as parts FROM orders WHERE prod_line IS NOT NULL AND prod_line<>'' GROUP BY prod_line ORDER BY qty DESC").all();
    res.json({ processes: PROCESSES, lines: lines.map((l) => ({ ...l, process: assigned.get(l.line) || null })) });
  });
  app.put('/api/process-map', verifyToken, (req, res) => {
    const list = Array.isArray(req.body?.assign) ? req.body.assign : [{ line: req.body?.line, process: req.body?.process }];
    db.transaction(() => {
      for (const { line, process } of list) {
        const l = String(line || '').trim();
        if (!l) throw httpError(400, 'line is required');
        if (process === null || process === '') db.prepare('DELETE FROM process_map WHERE line=?').run(l);
        else if (!PROCESSES.includes(process)) throw httpError(400, 'process must be SMT, Assembly or Other');
        else db.prepare("INSERT INTO process_map (line, process) VALUES (?,?) ON CONFLICT(line) DO UPDATE SET process=excluded.process, updated_at=datetime('now')").run(l, process);
      }
    })();
    writeAudit(req.user.username, 'update', 'process_map', null, null, { changed: list.length });
    res.json({ ok: true });
  });

  // One-glance counts for the strip at the top of every page (what is loaded, what is still missing).
  app.get('/api/overview', verifyToken, (req, res) => {
    const ids = req.scope ? [...req.scope].map(Number).concat(-1).join(',') : null;
    const one = (sql) => db.prepare(sql).get();
    const cw = ids ? ` AND customer_id IN (${ids})` : '';
    const orders = one(`SELECT COUNT(*) lines, COALESCE(SUM(qty),0) qty, COALESCE(SUM(amount_jpy),0) jpy, COUNT(DISTINCT customer_id) customers, MIN(month_key) first, MAX(month_key) last FROM orders WHERE status<>'Cancelled'${cw}`);
    const fc = one(`SELECT COUNT(*) \`rows\`, COALESCE(SUM(qty),0) qty, COUNT(DISTINCT customer_id) customers, COUNT(DISTINCT part_no) parts, MIN(month_key) first, MAX(month_key) last FROM forecast_rows WHERE qty>0${cw}`);
    const today = new Date().toISOString().slice(0, 10);
    const opp = one(`SELECT COUNT(*) total, SUM(CASE WHEN stage NOT IN ('Closed Won','Closed Lost') THEN 1 ELSE 0 END) open, COALESCE(SUM(CASE WHEN stage NOT IN ('Closed Won','Closed Lost') THEN qty ELSE 0 END),0) openQty FROM opportunities WHERE 1=1${cw}`);
    const act = one(`SELECT SUM(CASE WHEN status='Open' THEN 1 ELSE 0 END) open, SUM(CASE WHEN status='Open' AND due_date IS NOT NULL AND due_date<'${today}' THEN 1 ELSE 0 END) overdue FROM activities WHERE 1=1${cw}`);
    const company = ids ? null : {
      boms: one('SELECT COUNT(*) n, COUNT(DISTINCT top_part_no) tops FROM boms'), leadTimes: one('SELECT COUNT(*) n FROM lead_times').n, inventory: one('SELECT COUNT(*) n FROM inventory').n,
      versions: one('SELECT COUNT(*) n, MAX(created_at) latest FROM forecast_versions'), exceptions: one('SELECT COUNT(*) n FROM import_exceptions').n,
      sources: one('SELECT COUNT(*) n, SUM(enabled) enabled FROM data_sources'),
    };
    res.json({
      customers: one(`SELECT COUNT(*) n, SUM(CASE WHEN is_deleted=0 THEN 1 ELSE 0 END) active FROM customers${ids ? ` WHERE id IN (${ids})` : ''}`), products: one('SELECT COUNT(*) n FROM products').n,
      orders, forecast: fc, opportunities: { total: opp.total, open: opp.open || 0, openQty: opp.openQty }, activities: { open: act.open || 0, overdue: act.overdue || 0 }, company,
    });
  });
}
