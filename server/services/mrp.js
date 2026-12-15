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

// Demand grouped per component with a monthly series and a stock-based shortage check.
export function summarizeComponents(rows, stock = {}) {
  const byPart = new Map();
  for (const r of rows) {
    const e = byPart.get(r.partNo) || { partNo: r.partNo, months: {}, total: 0 };
    e.months[r.monthKey] = (e.months[r.monthKey] || 0) + r.qty; e.total += r.qty;
    byPart.set(r.partNo, e);
  }
  return [...byPart.values()].map((e) => {
    const onHand = Number(stock[e.partNo] ?? 0);
    let bal = onHand; let firstShortMonth = null;
    for (const m of Object.keys(e.months).sort()) { bal -= e.months[m]; if (bal < 0 && !firstShortMonth) firstShortMonth = m; }
    return { ...e, onHand, balance: bal, shortage: Math.max(-bal, 0), firstShortMonth };
  }).sort((a, b) => b.shortage - a.shortage || b.total - a.total);
}
