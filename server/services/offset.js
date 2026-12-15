// Forecast vs. order offset. Orders consume forecast of the same customer / part / month.
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // much faster than localeCompare on large inputs
export const keyOf = (r) => `${r.customerId}|${r.partNo}|${r.monthKey}`;

export function computeOffset(forecastRows, orderRows) {
  const map = new Map();
  const touch = (r) => {
    const k = keyOf(r);
    if (!map.has(k)) map.set(k, { customerId: r.customerId, partNo: r.partNo, monthKey: r.monthKey, forecast: 0, orders: 0 });
    return map.get(k);
  };
  for (const r of forecastRows) touch(r).forecast += Number(r.qty) || 0;
  for (const r of orderRows) {
    if (r.status === 'Cancelled') continue;
    touch(r).orders += Number(r.qty) || 0;
  }
  return [...map.values()].map((x) => {
    const remaining = Math.max(x.forecast - x.orders, 0);
    const excess = Math.max(x.orders - x.forecast, 0);
    let status = 'open';
    if (x.forecast === 0 && x.orders > 0) status = 'unforecasted';
    else if (x.orders === 0) status = 'untouched';
    else if (excess > 0) status = 'over';
    else if (remaining === 0) status = 'covered';
    return { ...x, remaining, excess, coverage: x.forecast ? Math.min(x.orders / x.forecast, 1) : null, status };
  }).sort((a, b) => cmp(a.monthKey, b.monthKey) || cmp(a.partNo, b.partNo) || a.customerId - b.customerId);
}

export function summarizeOffset(rows) {
  const s = { forecast: 0, orders: 0, remaining: 0, excess: 0 };
  for (const r of rows) { s.forecast += r.forecast; s.orders += r.orders; s.remaining += r.remaining; s.excess += r.excess; }
  s.coverage = s.forecast ? Math.min(s.orders - s.excess, s.forecast) / s.forecast : null;
  return s;
}
