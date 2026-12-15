// Multi-level BOM explosion of finished-good demand into component demand per month.
export function buildBomIndex(boms) {
  const idx = new Map();
  for (const b of boms) {
    if (!idx.has(b.topPartNo)) idx.set(b.topPartNo, []);
    idx.get(b.topPartNo).push({ part: b.componentPartNo, qty: Number(b.qty) || 0 });
  }
  return idx;
}

export function explodeDemand(demand, boms, { maxDepth = 8 } = {}) {
  const idx = buildBomIndex(boms);
  const out = new Map(); const warnings = new Set(); const noBom = new Set();
  const add = (part, month, qty, fg) => {
    const k = `${part}|${month}`;
    const e = out.get(k) || { partNo: part, monthKey: month, qty: 0, sources: new Map() };
    e.qty += qty; e.sources.set(fg, (e.sources.get(fg) || 0) + qty);
    out.set(k, e);
  };
  const walk = (part, month, qty, fg, path) => {
    const kids = idx.get(part);
    if (!kids) return;
    for (const c of kids) {
      if (path.includes(c.part)) { warnings.add(`Circular BOM: ${[...path, c.part].join(' -> ')}`); continue; }
      if (path.length >= maxDepth) { warnings.add(`BOM deeper than ${maxDepth} levels under ${fg}`); continue; }
      add(c.part, month, qty * c.qty, fg);
      walk(c.part, month, qty * c.qty, fg, [...path, c.part]);
    }
  };
  for (const d of demand) {
    if (!(d.qty > 0)) continue;
    if (!idx.has(d.partNo)) { noBom.add(d.partNo); continue; }
    walk(d.partNo, d.monthKey, d.qty, d.partNo, [d.partNo]);
  }
  const rows = [...out.values()].map((e) => ({ partNo: e.partNo, monthKey: e.monthKey, qty: e.qty, sources: [...e.sources].map(([fg, qty]) => ({ fg, qty })) }))
    .sort((a, b) => a.partNo.localeCompare(b.partNo) || a.monthKey.localeCompare(b.monthKey));
  return { rows, warnings: [...warnings], noBom: [...noBom].sort() };
}

// Legacy risk score (0-100): dependency 30% + volume 30% + volatility 40%.
export function riskScore({ drivers = 0, total = 0, months = {} }) {
  const dep = Math.min((drivers / 5) * 100, 100) * 0.3;
  const vol = Math.min((total / 1e6) * 100, 100) * 0.3;
  const vals = Object.values(months).filter((v) => v > 0);
  let cv = 0;
  if (vals.length > 1) { const mean = vals.reduce((a, b) => a + b, 0) / vals.length; cv = mean ? Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length) / mean : 0; }
  const volat = Math.min((cv / 0.5) * 100, 100) * 0.4;
  const score = Math.round(dep + vol + volat);
  const band = score >= 80 ? 'Critical' : score >= 60 ? 'High' : score >= 30 ? 'Moderate' : 'Stable';
  return { score, band, reason: `Dependency ${drivers} FG (${dep.toFixed(0)}/30), Volume (${vol.toFixed(0)}/30), Volatility (${volat.toFixed(0)}/40)` };
}

// Demand grouped per component with a monthly series and a stock-based shortage check.
export function summarizeComponents(rows, stock = {}) {
  const byPart = new Map();
  for (const r of rows) {
    const e = byPart.get(r.partNo) || { partNo: r.partNo, months: {}, total: 0, drivers: new Map() };
    e.months[r.monthKey] = (e.months[r.monthKey] || 0) + r.qty; e.total += r.qty;
    for (const src of r.sources || []) e.drivers.set(src.fg, (e.drivers.get(src.fg) || 0) + src.qty);
    byPart.set(r.partNo, e);
  }
  return [...byPart.values()].map((e) => {
    const onHand = Number(stock[e.partNo] ?? 0);
    let bal = onHand; let firstShortMonth = null;
    for (const m of Object.keys(e.months).sort()) { bal -= e.months[m]; if (bal < 0 && !firstShortMonth) firstShortMonth = m; }
    const drivers = [...e.drivers].map(([fg, qty]) => ({ fg, qty })).sort((a, b) => b.qty - a.qty);
    return { partNo: e.partNo, months: e.months, total: e.total, drivers: drivers.slice(0, 3), driverCount: drivers.length, risk: riskScore({ drivers: drivers.length, total: e.total, months: e.months }), onHand, balance: bal, shortage: Math.max(-bal, 0), firstShortMonth };
  }).sort((a, b) => b.shortage - a.shortage || b.total - a.total);
}
