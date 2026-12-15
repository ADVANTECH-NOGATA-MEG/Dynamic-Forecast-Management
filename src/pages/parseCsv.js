// CSV columns: customerId|customerCode, partNo, monthKey, qty
export function parseCsv(text, customers) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return [];
  const head = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const col = (n) => head.indexOf(n);
  const byCode = new Map(customers.map((c) => [c.code, c.id]));
  return lines.slice(1).map((line, i) => {
    const f = line.split(',').map((v) => v.trim());
    const code = col('customercode') >= 0 ? f[col('customercode')] : '';
    const id = col('customerid') >= 0 ? Number(f[col('customerid')]) : byCode.get(code);
    return { rowRef: String(i + 2), customerCode: code, customerId: id, partNo: f[col('partno')], monthKey: f[col('monthkey')], qty: Number(f[col('qty')]) };
  });
}
