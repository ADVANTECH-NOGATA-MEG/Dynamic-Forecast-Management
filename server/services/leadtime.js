// Lead-time (LT) engine. Calendar days.
//  * purchased part (no BOM children): lt_days = purchase / material LT, 0 when on-hand stock covers the need
//  * sub-assembly / model (has BOM children): lt_days = its own production LT, added after its slowest child
//  * model ship_days = shipping LT, added at the very end
// Earliest ship date = order date + max(child chain) + production LT + shipping LT.
export const TIGHT_DAYS = 3;
const DAY = 86400000;
export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
export const addDays = (s, n) => new Date(Date.parse(`${s}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const diffDays = (a, b) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / DAY);
export const today = () => new Date().toISOString().slice(0, 10);

export function buildBomMap(boms) {
  const m = new Map();
  for (const b of boms) { if (!m.has(b.topPartNo)) m.set(b.topPartNo, []); m.get(b.topPartNo).push({ partNo: b.componentPartNo, qty: Number(b.qty) || 1 }); }
  return m;
}

// ctx: { bom: Map, lt: Map(partNo -> {ltDays, shipDays}), stock: Map(partNo -> onHand) | null }
export function computeLeadTime(partNo, qty, ctx) {
  const missing = new Set();
  const walk = (part, need, seen) => {
    const children = ctx.bom.get(part);
    const rec = ctx.lt.get(part);
    const own = rec?.ltDays ?? 0;
    if (!rec) missing.add(part);
    if (!children?.length || seen.has(part)) {
      const inStock = ctx.stock && (ctx.stock.get(part) ?? 0) >= need;
      return { days: inStock ? 0 : own, path: [{ partNo: part, days: inStock ? 0 : own, inStock: !!inStock }] };
    }
    const next = new Set(seen).add(part);
    let best = { days: 0, path: [] };
    for (const c of children) { const r = walk(c.partNo, need * c.qty, next); if (r.days > best.days || !best.path.length) best = r; }
    return { days: best.days + own, path: [{ partNo: part, days: own, production: true }, ...best.path] };
  };
  const top = walk(partNo, qty, new Set());
  const own = ctx.lt.get(partNo)?.ltDays ?? 0;
  const shipDays = ctx.lt.get(partNo)?.shipDays ?? 0;
  return {
    totalDays: top.days + shipDays,
    materialDays: top.days - own,
    productionDays: own,
    shipDays,
    criticalPath: top.path,
    bottleneck: top.path.filter((p) => !p.production && p.days > 0).sort((a, b) => b.days - a.days)[0] || null,
    missing: [...missing].filter((p) => p !== partNo || !ctx.lt.get(p)),
  };
}

// Is the requested date reachable? slack = requested - earliest (days).
export function assess({ orderDate, requestedDate, totalDays, now = today() }) {
  const base = isDate(orderDate) ? orderDate : now;
  const earliest = addDays(base, totalDays);
  if (!isDate(requestedDate)) return { base, earliest, requestedDate: null, slackDays: null, verdict: 'no-date' };
  const slackDays = diffDays(requestedDate, earliest);
  return { base, earliest, requestedDate, slackDays, verdict: slackDays < 0 ? 'short' : slackDays <= TIGHT_DAYS ? 'tight' : 'ok' };
}
