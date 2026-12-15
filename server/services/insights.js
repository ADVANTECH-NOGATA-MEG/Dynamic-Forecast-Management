// Dashboard analytics ported from the legacy app (coverage / at-risk / gap heatmap / rule engine).
export const AT_RISK_COVERAGE = 0.3;

const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

export function computeInsights(offsetRows, customers = []) {
  const byCust = new Map(); const byPart = new Map(); const byMonth = new Map();
  const cell = new Map();
  for (const r of offsetRows) {
    const c = byCust.get(r.customerId) || { customerId: r.customerId, forecast: 0, orders: 0, gap: 0 };
    c.forecast += r.forecast; c.orders += r.orders; c.gap += r.remaining; byCust.set(r.customerId, c);
    const p = byPart.get(r.partNo) || { partNo: r.partNo, forecast: 0, orders: 0, gap: 0 };
    p.forecast += r.forecast; p.orders += r.orders; p.gap += r.remaining; byPart.set(r.partNo, p);
    const m = byMonth.get(r.monthKey) || { monthKey: r.monthKey, forecast: 0, orders: 0, gap: 0 };
    m.forecast += r.forecast; m.orders += r.orders; m.gap += r.remaining; byMonth.set(r.monthKey, m);
    cell.set(`${r.customerId}|${r.monthKey}`, (cell.get(`${r.customerId}|${r.monthKey}`) || 0) + r.remaining);
  }
  const name = new Map(customers.map((c) => [c.id, c]));
  const custRows = [...byCust.values()].map((c) => ({ ...c, name: name.get(c.customerId)?.name || String(c.customerId), region: name.get(c.customerId)?.region || 'Unknown', coverage: c.forecast ? Math.min(c.orders / c.forecast, 1) : null }));
  const totalForecast = sum(custRows, (c) => c.forecast);
  const totalOrders = sum(custRows, (c) => c.orders);
  const months = [...byMonth.values()].sort((a, b) => a.monthKey.localeCompare(b.monthKey));

  const atRisk = custRows.filter((c) => c.forecast > 0 && c.coverage < AT_RISK_COVERAGE).sort((a, b) => a.coverage - b.coverage);
  const topCustomers = [...custRows].sort((a, b) => b.forecast - a.forecast).slice(0, 5);
  const top5Share = totalForecast ? sum(topCustomers, (c) => c.forecast) / totalForecast : 0;
  const parts = [...byPart.values()].sort((a, b) => b.forecast - a.forecast);
  const top3PartShare = totalForecast ? sum(parts.slice(0, 3), (p) => p.forecast) / totalForecast : 0;

  const regionMap = new Map();
  for (const c of custRows) { const r = regionMap.get(c.region) || { region: c.region, customers: 0, forecast: 0 }; r.customers += 1; r.forecast += c.forecast; regionMap.set(c.region, r); }

  const heatCustomers = [...custRows].sort((a, b) => b.gap - a.gap).slice(0, 10);
  const heatMonths = months.slice(0, 6).map((m) => m.monthKey);
  const heatmap = {
    months: heatMonths,
    rows: heatCustomers.map((c) => ({ customerId: c.customerId, name: c.name, cells: heatMonths.map((m) => cell.get(`${c.customerId}|${m}`) || 0) })),
  };
  const maxCell = Math.max(0, ...heatmap.rows.flatMap((r) => r.cells));

  const coverage = totalForecast ? Math.min(totalOrders / totalForecast, 1) : null;
  const topGapPairs = offsetRows.filter((r) => r.remaining > 0).sort((a, b) => b.remaining - a.remaining).slice(0, 8);

  const kpis = {
    totalForecast, totalOrders, coverage,
    netUncovered: sum(months, (m) => Math.max(0, m.forecast - m.orders)),
    peakMonth: months.length ? months.reduce((a, b) => (b.forecast > a.forecast ? b : a)).monthKey : null,
    atRiskCount: atRisk.length, top5Share, top3PartShare,
  };
  return {
    kpis, months, atRisk, topCustomers, regions: [...regionMap.values()].sort((a, b) => b.forecast - a.forecast),
    topGapProducts: [...parts].sort((a, b) => b.gap - a.gap).filter((p) => p.gap > 0).slice(0, 8),
    topGapPairs, heatmap: { ...heatmap, max: maxCell }, findings: ruleEngine(kpis, atRisk),
  };
}

// Legacy rule engine: severity + reasons + suggested actions (+ confidence).
export function ruleEngine(k, atRisk = []) {
  const findings = [];
  if (k.coverage != null && k.coverage < AT_RISK_COVERAGE) {
    findings.push({ id: 'coverage', severity: 'high', reason: `Order coverage is critically low at ${Math.round(k.coverage * 100)}%`, action: 'Prioritise order confirmation for the top-gap months' });
  } else if (k.coverage != null && k.coverage < 0.6) {
    findings.push({ id: 'coverage', severity: 'medium', reason: `Order coverage is ${Math.round(k.coverage * 100)}%`, action: 'Follow up with customers on open forecast' });
  }
  if (atRisk.length) findings.push({ id: 'at-risk', severity: atRisk.length >= 3 ? 'high' : 'medium', reason: `${atRisk.length} customer(s) below 30% coverage: ${atRisk.slice(0, 3).map((c) => c.name).join(', ')}`, action: 'Review these accounts and confirm demand' });
  if (k.top5Share > 0.5) findings.push({ id: 'concentration', severity: 'medium', reason: `Top 5 customers hold ${Math.round(k.top5Share * 100)}% of forecast (concentration risk)`, action: 'Diversify demand or secure long-term agreements' });
  return findings.map((f) => ({ ...f, confidence: 0.9 }));
}

// Part-level offset view: Gross / Orders / Net per part and month, with cumulative net.
export function offsetByPart(offsetRows) {
  const months = [...new Set(offsetRows.map((r) => r.monthKey))].sort();
  const map = new Map();
  for (const r of offsetRows) {
    const p = map.get(r.partNo) || { partNo: r.partNo, gross: {}, orders: {}, net: {}, over: {}, totals: { gross: 0, orders: 0, net: 0 } };
    p.gross[r.monthKey] = (p.gross[r.monthKey] || 0) + r.forecast;
    p.orders[r.monthKey] = (p.orders[r.monthKey] || 0) + r.orders;
    p.net[r.monthKey] = (p.net[r.monthKey] || 0) + r.remaining;
    if (r.excess > 0) p.over[r.monthKey] = (p.over[r.monthKey] || 0) + r.excess;
    p.totals.gross += r.forecast; p.totals.orders += r.orders; p.totals.net += r.remaining;
    map.set(r.partNo, p);
  }
  const parts = [...map.values()].sort((a, b) => b.totals.gross - a.totals.gross || a.partNo.localeCompare(b.partNo));
  const all = { gross: {}, orders: {}, net: {}, cumulativeNet: {} };
  for (const m of months) for (const k of ['gross', 'orders', 'net']) all[k][m] = parts.reduce((s, p) => s + (p[k][m] || 0), 0);
  let run = 0; for (const m of months) { run += all.net[m]; all.cumulativeNet[m] = run; }
  return { months, parts, all };
}
