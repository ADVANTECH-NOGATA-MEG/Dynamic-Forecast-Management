// Multi-version demand analysis: how did the customer forecast move across N versions,
// who is volatile, where are the biggest movers, and how accurate was each version vs. actual orders.
const key = (r) => `${r.customerId}|${r.partNo}|${r.monthKey}`;

export function analyzeVersions(versions, { actuals = [], asOfMonth = null, customerNames = new Map() } = {}) {
  // versions: [{ ref, name, rows:[{customerId, partNo, monthKey, qty}] }] in chronological order
  const maps = versions.map((v) => { const m = new Map(); for (const r of v.rows) m.set(key(r), (m.get(key(r)) || 0) + Number(r.qty)); return m; });
  const allKeys = new Set(); maps.forEach((m) => m.forEach((_, k) => allKeys.add(k)));
  const totals = maps.map((m) => { let t = 0; m.forEach((q) => { t += q; }); return t; });

  const steps = []; const churnByCust = new Map(); const churnByPart = new Map(); const moversRaw = [];
  const custTotals = new Map(); // customerId -> per-version totals
  const bump = (map, k, i, q) => { if (!map.has(k)) map.set(k, new Array(versions.length).fill(0)); map.get(k)[i] += q; };

  for (let i = 1; i < versions.length; i++) steps.push({ from: versions[i - 1].name, to: versions[i].name, increase: 0, decrease: 0, net: 0, up: 0, down: 0, added: 0, removed: 0 });
  const churn = (map, k, d) => map.set(k, (map.get(k) || 0) + d);

  for (const k of allKeys) {
    const [cid, part] = k.split('|');
    const series = maps.map((m) => m.get(k) || 0);
    series.forEach((q, i) => bump(custTotals, cid, i, q));
    for (let i = 1; i < series.length; i++) {
      const d = series[i] - series[i - 1]; const s = steps[i - 1];
      if (d > 0) { s.increase += d; s.up += 1; if (series[i - 1] === 0) s.added += 1; } else if (d < 0) { s.decrease += -d; s.down += 1; if (series[i] === 0) s.removed += 1; }
      s.net += d; churn(churnByCust, cid, Math.abs(d)); churn(churnByPart, part, Math.abs(d));
    }
    const delta = series[series.length - 1] - series[0];
    if (delta !== 0) moversRaw.push({ customerId: Number(cid), partNo: part, monthKey: k.split('|')[2], series, first: series[0], last: series[series.length - 1], delta });
  }

  const avgTotal = totals.reduce((a, b) => a + b, 0) / (totals.length || 1) || 1;
  const rank = (map, mk) => [...map].map(([id, c]) => mk(id, c)).sort((a, b) => b.churn - a.churn).slice(0, 10);
  const volatileCustomers = rank(churnByCust, (id, c) => ({ customerId: Number(id), name: customerNames.get(Number(id)) || String(id), churn: c, churnPct: c / avgTotal }));
  const volatileParts = rank(churnByPart, (id, c) => ({ partNo: id, churn: c, churnPct: c / avgTotal }));

  // Accuracy vs actual orders, only for months already finished (asOfMonth exclusive).
  const actualMap = new Map(); for (const a of actuals) if (!asOfMonth || a.monthKey < asOfMonth) actualMap.set(key(a), (actualMap.get(key(a)) || 0) + Number(a.qty));
  const actualTotal = [...actualMap.values()].reduce((a, b) => a + b, 0);
  const accuracy = versions.map((v, i) => {
    if (!actualTotal) return { versionId: v.ref, name: v.name, wape: null, bias: null, forecast: null, actual: 0 };
    let fSum = 0; let abs = 0; const seen = new Set();
    for (const [k, q] of maps[i]) { if (asOfMonth && k.split('|')[2] >= asOfMonth) continue; const a = actualMap.get(k) || 0; fSum += q; abs += Math.abs(q - a); seen.add(k); }
    for (const [k, a] of actualMap) if (!seen.has(k)) abs += a;
    return { versionId: v.ref, name: v.name, forecast: fSum, actual: actualTotal, wape: abs / actualTotal, bias: (fSum - actualTotal) / actualTotal };
  });

  const byCustomer = [...custTotals].map(([id, t]) => ({ customerId: Number(id), name: customerNames.get(Number(id)) || id, totals: t, delta: t[t.length - 1] - t[0], deltaPct: t[0] ? (t[t.length - 1] - t[0]) / t[0] : null }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const movers = moversRaw.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 15).map((m) => ({ ...m, customerName: customerNames.get(m.customerId) || String(m.customerId) }));
  const trend = totals.map((t, i) => ({ versionId: versions[i].ref, name: versions[i].name, total: t, delta: i ? t - totals[i - 1] : null, deltaPct: i && totals[i - 1] ? (t - totals[i - 1]) / totals[i - 1] : null }));
  // Stability 0-100: 100 = no movement at all across versions.
  const totalChurn = steps.reduce((s, x) => s + x.increase + x.decrease, 0);
  const stability = Math.max(0, Math.round(100 * (1 - totalChurn / (avgTotal * Math.max(steps.length, 1)))));
  return { versions: trend, steps, byCustomer, volatileCustomers, volatileParts, movers, accuracy, stability, asOfMonth };
}
