// Order and forecast analysis that works from what is already loaded (no extra input):
//  orders   : trend with confirmed vs. pending, customer / part Pareto (A-B-C), how much notice customers give,
//             busiest due weeks, price differences for the same part, mix by sales entity / division / plant, plain-language findings
//  forecast : coverage by month and customer, orders nobody forecast, forecast nobody ordered, accuracy and bias of finished months
import { db } from './db.js';
import { diffDays, isDate } from './services/leadtime.js';

const round = (n, d = 0) => { const f = 10 ** d; return Math.round((n + Number.EPSILON) * f) / f; };
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const pctile = (sorted, p) => { if (!sorted.length) return null; const i = (sorted.length - 1) * p; const lo = Math.floor(i); return round(sorted[lo] + (sorted[Math.ceil(i)] - sorted[lo]) * (i - lo), 1); };
const group = (rows, key) => { const m = new Map(); for (const r of rows) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return m; };
const NOTICE = [['< 30 days', 0, 30], ['30–59 days', 30, 60], ['60–89 days', 60, 90], ['90–179 days', 90, 180], ['180–364 days', 180, 365], ['1 year or more', 365, Infinity]];
const isoWeek = (d) => { const t = new Date(`${d}T00:00:00Z`); const day = (t.getUTCDay() + 6) % 7; t.setUTCDate(t.getUTCDate() - day + 3); const y = t.getUTCFullYear(); const w1 = new Date(Date.UTC(y, 0, 4)); return `${y}-W${String(1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7)).padStart(2, '0')}`; };

function pareto(items, valueOf, limit) {
  const total = sum(items, valueOf) || 1; let cum = 0;
  const sorted = [...items].sort((a, b) => valueOf(b) - valueOf(a));
  const ranked = sorted.map((x) => { cum += valueOf(x); return { ...x, share: round((100 * valueOf(x)) / total, 1), cumShare: round((100 * cum) / total, 1), abc: cum - valueOf(x) < 0.8 * total ? 'A' : cum - valueOf(x) < 0.95 * total ? 'B' : 'C' }; });
  const classes = { A: 0, B: 0, C: 0 }; ranked.forEach((r) => { classes[r.abc] += 1; });
  return { rows: ranked.slice(0, limit), count: ranked.length, classes, hhi: round(sum(items, (x) => (valueOf(x) / total) ** 2) * 10000) };
}

export function ordersAnalysis() {
  const customers = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
  const rows = db.prepare(`SELECT customer_id customerId, part_no partNo, month_key monthKey, qty, status, order_date orderDate, requested_date due, plant, prod_line prodLine, amount_jpy jpy,
      json_extract(meta, '$."Sales entity"') entity, json_extract(meta, '$."Product division"') division FROM orders WHERE status<>'Cancelled'`).all();
  const qty = sum(rows, (r) => r.qty); const jpy = sum(rows, (r) => r.jpy || 0);
  const pending = rows.filter((r) => r.status === 'Pending');
  const notice = (r) => (isDate(r.orderDate) && isDate(r.due) ? diffDays(r.due, r.orderDate) : null);

  const months = [...group(rows, (r) => r.monthKey)].sort((a, b) => a[0].localeCompare(b[0])).map(([month, l], i, all) => {
    const q = sum(l, (r) => r.qty); const prev = all[i - 1] ? sum(all[i - 1][1], (r) => r.qty) : null;
    return { month, lines: l.length, qty: q, jpy: sum(l, (r) => r.jpy || 0), pendingQty: sum(l.filter((r) => r.status === 'Pending'), (r) => r.qty), momPct: prev ? round((100 * (q - prev)) / prev, 1) : null };
  });

  const custs = pareto([...group(rows, (r) => r.customerId)].map(([id, l]) => ({ id, name: customers.get(id) || String(id), lines: l.length, qty: sum(l, (r) => r.qty), jpy: sum(l, (r) => r.jpy || 0), parts: new Set(l.map((r) => r.partNo)).size })), (x) => x.jpy || x.qty, 40);
  const parts = pareto([...group(rows, (r) => r.partNo)].map(([partNo, l]) => ({ partNo, lines: l.length, qty: sum(l, (r) => r.qty), jpy: sum(l, (r) => r.jpy || 0), customers: new Set(l.map((r) => r.customerId)).size, prodLine: l[0].prodLine })), (x) => x.jpy || x.qty, 40);

  const days = rows.map((r) => ({ r, d: notice(r) })).filter((x) => x.d != null);
  const noticeBuckets = NOTICE.map(([label, lo, hi]) => { const l = days.filter((x) => x.d >= lo && x.d < hi); return { label, lines: l.length, qty: sum(l, (x) => x.r.qty) }; });
  const allDays = days.map((x) => x.d).sort((a, b) => a - b);
  const noticeBy = (key, nameOf = (k) => k, limit = 15) => [...group(days, (x) => key(x.r))].filter(([k]) => k != null && k !== '').map(([k, l]) => { const s = l.map((x) => x.d).sort((a, b) => a - b); return { key: nameOf(k), lines: l.length, qty: sum(l, (x) => x.r.qty), p10: pctile(s, 0.1), median: pctile(s, 0.5), p90: pctile(s, 0.9), shortLines: s.filter((d) => d < 60).length }; }).sort((a, b) => b.qty - a.qty).slice(0, limit);

  const weeks = [...group(rows.filter((r) => isDate(r.due)), (r) => isoWeek(r.due))].map(([week, l]) => ({ week, lines: l.length, qty: sum(l, (r) => r.qty), jpy: sum(l, (r) => r.jpy || 0) }));
  const avgWeek = weeks.length ? sum(weeks, (w) => w.qty) / weeks.length : 0;
  const peakWeeks = [...weeks].sort((a, b) => b.qty - a.qty).slice(0, 10).map((w) => ({ ...w, vsAverage: avgWeek ? round(w.qty / avgWeek, 1) : null }));

  const priced = [...group(rows.filter((r) => r.jpy > 0 && r.qty > 0), (r) => r.partNo)].map(([partNo, l]) => {
    const u = l.map((r) => r.jpy / r.qty); const min = Math.min(...u); const max = Math.max(...u); const avg = sum(l, (r) => r.jpy) / sum(l, (r) => r.qty);
    return { partNo, lines: l.length, qty: sum(l, (r) => r.qty), minPrice: round(min, 2), maxPrice: round(max, 2), avgPrice: round(avg, 2), spreadPct: avg ? round((100 * (max - min)) / avg, 1) : 0, customers: new Set(l.map((r) => r.customerId)).size };
  });
  const priceSpread = priced.filter((p) => p.lines >= 2 && p.spreadPct >= 5).sort((a, b) => b.spreadPct * Math.log10(b.qty + 10) - a.spreadPct * Math.log10(a.qty + 10)).slice(0, 20);

  const mix = (key) => [...group(rows, (r) => key(r) || 'n/a')].map(([k, l]) => ({ key: k, lines: l.length, qty: sum(l, (r) => r.qty), jpy: sum(l, (r) => r.jpy || 0), share: qty ? round((100 * sum(l, (r) => r.qty)) / qty, 1) : 0 })).sort((a, b) => b.qty - a.qty);

  const topMonth = [...months].sort((a, b) => b.qty - a.qty)[0];
  const findings = [];
  if (rows.length) {
    findings.push({ id: 'peak', month: topMonth.month, qty: topMonth.qty, pct: round((100 * topMonth.qty) / qty, 1) });
    if (custs.rows[0]) findings.push({ id: 'topCustomer', name: custs.rows[0].name, pct: custs.rows[0].share });
    findings.push({ id: 'classA', n: custs.classes.A, of: custs.count });
    if (pending.length) findings.push({ id: 'pending', pct: round((100 * sum(pending, (r) => r.qty)) / (qty || 1), 1), lines: pending.length });
    if (allDays.length) findings.push({ id: 'notice', median: pctile(allDays, 0.5), short: allDays.filter((d) => d < 60).length });
    if (peakWeeks[0] && peakWeeks[0].vsAverage >= 2) findings.push({ id: 'peakWeek', week: peakWeeks[0].week, x: peakWeeks[0].vsAverage });
    if (priceSpread[0]) findings.push({ id: 'price', n: priced.filter((p) => p.lines >= 2 && p.spreadPct >= 5).length });
  }
  return {
    empty: !rows.length,
    kpis: { lines: rows.length, qty, jpy, customers: custs.count, parts: parts.count, avgUnitPrice: qty && jpy ? round(jpy / sum(rows.filter((r) => r.jpy > 0), (r) => r.qty), 2) : null, pendingQty: sum(pending, (r) => r.qty), pendingLines: pending.length, medianNotice: pctile(allDays, 0.5), p10Notice: pctile(allDays, 0.1) },
    months, customers: custs, parts, noticeBuckets, noticeByLine: noticeBy((r) => r.prodLine), noticeByCustomer: noticeBy((r) => r.customerId, (k) => customers.get(k) || String(k)), peakWeeks,
    priceSpread, mix: { entity: mix((r) => r.entity), division: mix((r) => r.division), plant: mix((r) => r.plant) }, findings,
  };
}

export function forecastAnalysis() {
  const fc = db.prepare('SELECT customer_id customerId, part_no partNo, month_key monthKey, qty FROM forecast_rows WHERE qty>0').all();
  if (!fc.length) return { hasForecast: false, orderQty: db.prepare("SELECT COALESCE(SUM(qty),0) n FROM orders WHERE status<>'Cancelled'").get().n };
  const customers = new Map(db.prepare('SELECT id, name FROM customers').all().map((c) => [c.id, c.name]));
  const ord = db.prepare("SELECT customer_id customerId, part_no partNo, month_key monthKey, qty FROM orders WHERE status<>'Cancelled'").all();
  const cell = (r) => `${r.customerId}|${r.partNo}|${r.monthKey}`;
  const f = new Map(); const o = new Map();
  for (const r of fc) f.set(cell(r), (f.get(cell(r)) || 0) + r.qty);
  for (const r of ord) o.set(cell(r), (o.get(cell(r)) || 0) + r.qty);
  const keys = new Set([...f.keys(), ...o.keys()]);
  const cells = [...keys].map((k) => { const [customerId, partNo, monthKey] = k.split('|'); return { customerId: Number(customerId), partNo, monthKey, forecast: f.get(k) || 0, orders: o.get(k) || 0 }; });
  const thisMonth = new Date().toISOString().slice(0, 7);
  const agg = (l) => { const fq = sum(l, (c) => c.forecast); const oq = sum(l, (c) => c.orders); const covered = sum(l, (c) => Math.min(c.forecast, c.orders)); return { forecast: fq, orders: oq, covered, coveragePct: fq ? round((100 * covered) / fq, 1) : null, unconsumed: sum(l, (c) => Math.max(0, c.forecast - c.orders)), unforecasted: sum(l, (c) => (c.forecast ? Math.max(0, c.orders - c.forecast) : c.orders)) }; };
  const months = [...group(cells, (c) => c.monthKey)].sort((a, b) => a[0].localeCompare(b[0])).map(([month, l]) => ({ month, finished: month < thisMonth, ...agg(l) }));
  const custs = [...group(cells, (c) => c.customerId)].map(([id, l]) => ({ id, name: customers.get(id) || String(id), ...agg(l) })).sort((a, b) => b.forecast - a.forecast).slice(0, 25);
  const parts = [...group(cells, (c) => c.partNo)].map(([partNo, l]) => ({ partNo, ...agg(l) }));
  const finished = cells.filter((c) => c.monthKey < thisMonth && c.forecast + c.orders > 0);
  const fq = sum(finished, (c) => c.forecast); const oq = sum(finished, (c) => c.orders);
  const all = agg(cells);
  return {
    hasForecast: true, totals: { ...all, unforecastedPct: all.orders ? round((100 * all.unforecasted) / all.orders, 1) : null },
    accuracy: finished.length ? { months: new Set(finished.map((c) => c.monthKey)).size, wapePct: oq ? round((100 * sum(finished, (c) => Math.abs(c.forecast - c.orders))) / oq, 1) : null, biasPct: oq ? round((100 * (fq - oq)) / oq, 1) : null } : null,
    months, customers: custs,
    topUnconsumed: [...parts].sort((a, b) => b.unconsumed - a.unconsumed).slice(0, 15).filter((p) => p.unconsumed > 0),
    topUnforecasted: [...parts].sort((a, b) => b.unforecasted - a.unforecasted).slice(0, 15).filter((p) => p.unforecasted > 0),
  };
}

export function registerAnalyticsRoutes(app, { verifyToken, memo }) {
  const wrap = (key, fn) => (_req, res) => res.json(memo ? memo(key, fn) : fn());
  app.get('/api/analytics/orders', verifyToken, wrap('analytics|orders', ordersAnalysis));
  app.get('/api/analytics/forecast', verifyToken, wrap('analytics|forecast', forecastAnalysis));
}
