// Heuristic forecast importer ported from the legacy app: finds the header row, recognises
// customer / part / month columns in several languages and date styles, and reports exceptions.
const CUSTOMER = ['customer', 'customerid', 'customercode', 'customername', 'client', 'account', 'code', '客戶', '客户', '客戶代碼', '客户代码', '客戶名稱', '顧客', '顧客名', '得意先'];
const PART = ['pn', 'partno', 'partnumber', 'part', 'product', 'model', 'item', 'material', '料號', '料号', '品號', '品号', '產品', '产品', '品番', '製品', '型號'];
const QTY = ['qty', 'quantity', 'forecast', '數量', '数量', '預測', '预测'];
const MONTH_COL = ['month', 'monthkey', '月份', '月', '年月'];
const norm = (v) => String(v ?? '').toLowerCase().replace(/[\s_\-./]/g, '');
const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
const yy = (y) => { const n = Number(y); return n < 100 ? 2000 + n : n; };
const ym = (y, m) => (m >= 1 && m <= 12 && y >= 2000 && y <= 2100 ? `${y}-${String(m).padStart(2, '0')}` : null);

// 'Jan-26', 'Jan 2026', '2026-01', '2026/1', '01/2026', '2026年1月', Excel serial dates -> 'YYYY-MM'.
export function parseMonthHeader(v) {
  if (v == null || v === '') return null;
  if (v instanceof Date) return ym(v.getFullYear(), v.getMonth() + 1);
  if (typeof v === 'number') { if (v > 30000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 86400000)); return ym(d.getUTCFullYear(), d.getUTCMonth() + 1); } return null; }
  const s = String(v).trim();
  let m;
  if ((m = s.match(/^(\d{4})\s*[-/.年]\s*(\d{1,2})\s*月?$/))) return ym(Number(m[1]), Number(m[2]));
  if ((m = s.match(/^(\d{1,2})\s*[-/.]\s*(\d{4})$/))) return ym(Number(m[2]), Number(m[1]));
  if ((m = s.match(/^([A-Za-z]{3,4})[a-z]*[\s\-./']*(\d{2,4})$/))) { const mo = MON[m[1].toLowerCase()]; return mo ? ym(yy(m[2]), mo) : null; }
  return null;
}

const isOneOf = (cell, list) => list.map(norm).includes(norm(cell));

function scoreRow(row) {
  let sc = 0;
  for (const c of row) { if (isOneOf(c, CUSTOMER)) sc += 4; if (isOneOf(c, PART)) sc += 4; if (parseMonthHeader(c)) sc += 2; }
  return sc + Math.min(row.filter((c) => c !== '' && c != null).length * 0.1, 8);
}

export function parseQty(v) {
  if (v === '' || v == null) return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(/[,\s]/g, ''));
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n);
}

export function parseForecastSheet(aoa, customers) {
  const rows = aoa.filter((r) => Array.isArray(r));
  let headerIdx = -1; let best = 0;
  rows.slice(0, 12).forEach((r, i) => { const s = scoreRow(r); if (s > best) { best = s; headerIdx = i; } });
  if (headerIdx < 0 || best < 6) return { rows: [], exceptions: [], summary: { error: 'Could not find a header row with customer, part and month columns.' } };

  const head = rows[headerIdx];
  const col = { customer: head.findIndex((c) => isOneOf(c, CUSTOMER)), part: head.findIndex((c) => isOneOf(c, PART)), qty: head.findIndex((c) => isOneOf(c, QTY)), month: head.findIndex((c) => isOneOf(c, MONTH_COL)) };
  const monthCols = head.map((c, i) => ({ i, key: parseMonthHeader(c) })).filter((x) => x.key);
  const unmapped = head.map((c, i) => ({ c, i })).filter(({ c, i }) => c !== '' && c != null && i !== col.customer && i !== col.part && i !== col.qty && i !== col.month && !monthCols.some((m) => m.i === i)).map(({ c }) => String(c));
  const long = !monthCols.length && col.month >= 0 && col.qty >= 0;
  if (col.customer < 0 || col.part < 0 || (!monthCols.length && !long)) return { rows: [], exceptions: [], summary: { error: 'Need a customer column, a part column and month columns (or Month + Qty columns).' } };

  const byId = new Map(customers.map((c) => [String(c.id), c])); const byCode = new Map(customers.filter((c) => c.code).map((c) => [norm(c.code), c])); const byName = new Map(customers.map((c) => [norm(c.name), c]));
  const find = (v) => byId.get(String(v).trim()) || byCode.get(norm(v)) || byName.get(norm(v));
  const out = []; const exceptions = [];
  rows.slice(headerIdx + 1).forEach((r, n) => {
    const rowRef = String(headerIdx + n + 2);
    const custCell = r[col.customer]; const partCell = String(r[col.part] ?? '').trim();
    if ((custCell === '' || custCell == null) && !partCell) return; // blank line
    const cust = find(custCell ?? '');
    if (custCell === '' || custCell == null) return exceptions.push({ rowRef, partNo: partCell, error: 'Customer missing' });
    if (!partCell) return exceptions.push({ rowRef, customerCode: String(custCell), error: 'Part number missing' });
    if (!cust) return exceptions.push({ rowRef, customerCode: String(custCell), partNo: partCell, error: 'Customer not found' });
    const cells = long ? [{ key: parseMonthHeader(r[col.month]), raw: r[col.qty] }] : monthCols.map((m) => ({ key: m.key, raw: r[m.i] }));
    let any = false;
    for (const { key, raw } of cells) {
      const q = parseQty(raw);
      if (q === null) continue;
      if (!key) { exceptions.push({ rowRef, customerCode: String(custCell), partNo: partCell, error: 'Invalid month' }); continue; }
      if (Number.isNaN(q) || q < 0 || q > 1e9) { exceptions.push({ rowRef, customerCode: String(custCell), partNo: partCell, error: `Invalid quantity for ${key}` }); continue; }
      out.push({ rowRef, customerId: cust.id, customerCode: cust.code || '', partNo: partCell, monthKey: key, qty: q }); any = true;
    }
    if (!any) exceptions.push({ rowRef, customerCode: String(custCell), partNo: partCell, error: 'No valid forecast values' });
  });
  return { rows: out, exceptions, summary: { headerRow: headerIdx + 1, layout: long ? 'long' : 'matrix', monthColumns: monthCols.map((m) => m.key), unmapped, accepted: out.length, exceptions: exceptions.length } };
}

export async function readSheet(file) {
  if (/\.(xlsx|xls)$/i.test(file.name)) {
    const XLSX = await import('xlsx');
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
    return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: true });
  }
  const { parseCsvText } = await import('./csv.js');
  return parseCsvText(await file.text());
}
