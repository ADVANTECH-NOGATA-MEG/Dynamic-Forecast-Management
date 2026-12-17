// Small CSV helpers (RFC-4180 style quoting, UTF-8 BOM friendly).
export function parseCsvText(text) {
  const rows = []; let row = []; let cur = ''; let q = false;
  const s = String(text).replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { cur += '"'; i += 1; } else if (ch === '"') q = false; else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i += 1; row.push(cur); cur = ''; if (row.some((c) => c.trim() !== '')) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows.map((r) => r.map((c) => c.trim()));
}

// Returns objects keyed by canonical names using an alias table: { canonical: [aliases...] }.
export function parseCsvObjects(text, aliases) {
  const [head, ...body] = parseCsvText(text);
  if (!head) return { rows: [], missing: Object.keys(aliases) };
  const norm = (h) => h.toLowerCase().replace(/[\s_-]/g, '');
  const index = {};
  for (const [canon, names] of Object.entries(aliases)) {
    const i = head.findIndex((h) => [canon, ...names].map(norm).includes(norm(h)));
    if (i >= 0) index[canon] = i;
  }
  const rows = body.map((r, n) => ({ rowRef: String(n + 2), ...Object.fromEntries(Object.entries(index).map(([k, i]) => [k, r[i] ?? ''])) }));
  return { rows, missing: Object.keys(aliases).filter((k) => !(k in index)) };
}

export const ORDER_ALIASES = { orderNo: ['order', 'orderid', 'so'], customerCode: ['customer', 'customercode'], partNo: ['pn', 'part', 'partnumber', 'product'], monthKey: ['month'], qty: ['quantity'], status: [], orderDate: ['orderdate', 'podate', 'received'], requestedDate: ['requested', 'requestdate', 'duedate', 'crd', 'needby'] };
export const LT_ALIASES = { partNo: ['pn', 'part', 'partnumber', 'model'], ltDays: ['lt', 'leadtime', 'days', 'ltdays'], shipDays: ['ship', 'shipping', 'shippingdays', 'shiplt'], note: ['remark', 'notes'] };
export const BOM_ALIASES = { topPartNo: ['fg', 'parent', 'top'], componentPartNo: ['component', 'child', 'material'], qty: ['quantity', 'qtyper'] };
export const FORECAST_ALIASES = { customerCode: ['customer', 'code'], customerId: [], partNo: ['pn', 'part', 'partnumber'], monthKey: ['month'], qty: ['quantity'] };

const esc = (v) => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (header, rows) => `\uFEFF${[header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')}\r\n`;

export function downloadCsv(filename, header, rows) {
  const url = URL.createObjectURL(new Blob([toCsv(header, rows)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
