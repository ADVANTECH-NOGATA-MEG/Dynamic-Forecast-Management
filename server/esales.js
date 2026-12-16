// eSales "Backlog" export (.xlsx with TRAN_TYPE / CUSTOMER / PROD_ITEM / QTY / DUE_DATE ... columns) -> orders, customers and products.
// Used by the automatic data sources, so nobody has to run an import by hand when a new export lands in the watched folder.
import XLSX from 'xlsx';
import { db } from './db.js';
import { cleanMeta } from './meta.js';

const iso = (v) => { const m = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/.exec(String(v).trim()); return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null; };
const list = (set) => [...set].sort().join(', ');

export function parseEsales(buffer) {
  const wb = XLSX.read(buffer);
  const sheet = wb.SheetNames.find((n) => { const r = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1 })[0] || []; return r.includes('PROD_ITEM') && r.includes('ORDER_NO'); });
  if (!sheet) throw new Error('No sheet with PROD_ITEM and ORDER_NO columns found (is this an eSales backlog export?)');
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { defval: '' });
  const customers = new Map(); const products = new Map(); const seen = new Map(); const orders = [];
  for (const r of rows) {
    const code = String(r.CUSTOMER).trim(); const partNo = String(r.PROD_ITEM).trim(); if (!code || !partNo) continue;
    if (!customers.has(code)) customers.set(code, { code, name: String(r.CUSTOMER_NAME).trim() || code, region: String(r.CUS_COUNTRY || 'Japan').trim(), sets: { entity: new Set(), sales: new Set(), district: new Set(), plant: new Set(), end: new Set(), corp: new Set(), division: new Set() }, n: 0 });
    const cs = customers.get(code); cs.n += 1;
    for (const [k, v] of [['entity', r.SALES_ENTITY], ['sales', r.SALES_NAME], ['district', r.SALES_DISTRICT], ['plant', r.Plant], ['end', r.EndCust_NAME], ['corp', r.Corp], ['division', r.PROD_DIVISION]]) if (v) cs.sets[k].add(String(v).trim());
    if (!products.has(partNo)) products.set(partNo, { partNo, description: [r.PROD_DIVISION, r.PROD_GROUP].filter(Boolean).join(' / ') });
    const base = String(r.ORDER_NO).trim(); const key = `${base}|${partNo}`; const n = (seen.get(key) || 0) + 1; seen.set(key, n); // same order+part twice: /2, /3
    orders.push({
      rowRef: String(orders.length + 2), orderNo: n === 1 ? base : `${base}/${n}`, customerCode: code, partNo, qty: Number(r.QTY),
      monthKey: String(r.YYYYMM).replace(/^(\d{4})(\d{2})$/, '$1-$2'), orderDate: iso(r.ORDER_DATE), requestedDate: iso(r.DUE_DATE),
      status: r.BacklogIsConfirmed === 'N' ? 'Pending' : 'Confirmed',
      plant: r.Plant, prodLine: r.PROD_LINE, district: r.SALES_DISTRICT, amountJpy: r.JPY === '' ? null : Number(r.JPY),
      meta: {
        'End customer': r.EndCust_NAME, 'Sales entity': r.SALES_ENTITY, 'Sales region': r.SALES_REGION, 'Sales district': r.SALES_DISTRICT, Plant: r.Plant, Corp: r.Corp,
        'Sales person': r.SALES_NAME, 'Customer required date': iso(r.REQUIRE_DATE), 'Confirmed date': iso(r.CONFIRM_DATE), 'Product division': r.PROD_DIVISION, 'Product group': r.PROD_GROUP,
        'Product line': r.PROD_LINE, 'Amount JPY': r.JPY, 'Amount USD': r.US_AMT, 'Amount TWD': r.TWD, 'Amount EUR': r.EUR, 'Amount RMB': r.RMB, 'USD rate': r.US_EX_RATE,
        'Customer PO': r.PO, 'Backlog confirmed': r.BacklogIsConfirmed, 'Split flag': r.splitFLAG, WinWin: r.WinWin ? 'Yes' : '', 'Source order no.': base,
      },
    });
  }
  if (!orders.length) throw new Error('The sheet has no order rows');
  return { sheet, rows: rows.length, customers, products, orders };
}

// customers and products are written directly (new ones are created, known ones get their details refreshed); orders go through the normal import endpoint
export function applyMasterData({ customers, products }) {
  db.transaction(() => {
    const find = db.prepare('SELECT id FROM customers WHERE code=?'); const ins = db.prepare('INSERT INTO customers (code, name, region, is_deleted, meta) VALUES (?,?,?,0,?)');
    const upd = db.prepare("UPDATE customers SET meta=?, updated_at=datetime('now') WHERE id=?");
    for (const c of customers.values()) {
      const meta = cleanMeta({ 'Sales entity': list(c.sets.entity), 'Sales person': list(c.sets.sales), 'Sales district': list(c.sets.district), Corp: list(c.sets.corp), Plant: list(c.sets.plant), 'End customers': list(c.sets.end), 'Product divisions': list(c.sets.division), 'Customer country': c.region, 'Backlog lines': c.n, 'Source customer code': c.code });
      const k = find.get(c.code); if (k) upd.run(meta, k.id); else ins.run(c.code, c.name, c.region, meta);
    }
    const p = db.prepare('INSERT OR IGNORE INTO products (part_no, description) VALUES (?, ?)');
    for (const x of products.values()) p.run(x.partNo, x.description);
  })();
}
