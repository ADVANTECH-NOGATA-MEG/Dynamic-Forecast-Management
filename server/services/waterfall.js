// Waterfall between two forecast snapshots (from -> to), broken down by a dimension.
const cellKey = (r) => `${r.customerId}|${r.partNo}|${r.monthKey}`;

export function compareSnapshots(fromRows, toRows, { by = 'customer', month = null } = {}) {
  const inScope = (r) => !month || r.monthKey === month;
  const a = new Map(); const b = new Map();
  for (const r of fromRows.filter(inScope)) a.set(cellKey(r), (a.get(cellKey(r)) || 0) + Number(r.qty));
  for (const r of toRows.filter(inScope)) b.set(cellKey(r), (b.get(cellKey(r)) || 0) + Number(r.qty));
  const dim = (k) => { const [c, p, m] = k.split('|'); return by === 'part' ? p : by === 'month' ? m : c; };
  const deltas = new Map(); const cells = [];
  let start = 0; let end = 0;
  for (const k of new Set([...a.keys(), ...b.keys()])) {
    const before = a.get(k) || 0; const after = b.get(k) || 0;
    start += before; end += after;
    if (before === after) continue;
    const d = dim(k);
    deltas.set(d, (deltas.get(d) || 0) + (after - before));
    const [customerId, partNo, monthKey] = k.split('|');
    cells.push({ customerId: Number(customerId), partNo, monthKey, before, after, delta: after - before });
  }
  const steps = [...deltas.entries()].filter(([, v]) => v !== 0)
    .map(([label, delta]) => ({ label, delta })).sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta));
  return { start, end, change: end - start, steps, cells: cells.sort((x, y) => Math.abs(y.delta) - Math.abs(x.delta)) };
}

// Turns steps into chart bars: [{label, base, value, kind}] with a running total.
export function toWaterfallBars(result, maxSteps = 12) {
  const top = result.steps.slice(0, maxSteps);
  const rest = result.steps.slice(maxSteps).reduce((s, x) => s + x.delta, 0);
  const steps = rest ? [...top, { label: 'Others', delta: rest }] : top;
  const bars = [{ label: 'Start', base: 0, value: result.start, kind: 'total' }];
  let run = result.start;
  for (const s of steps) {
    const next = run + s.delta;
    bars.push({ label: s.label, base: Math.min(run, next), value: Math.abs(s.delta), delta: s.delta, kind: s.delta >= 0 ? 'up' : 'down' });
    run = next;
  }
  bars.push({ label: 'End', base: 0, value: result.end, kind: 'total' });
  return bars;
}
