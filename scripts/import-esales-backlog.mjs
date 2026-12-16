// Import an eSales "Backlog" export (.xlsx, sheet with TRAN_TYPE / CUSTOMER / PROD_ITEM / QTY / DUE_DATE ... columns)
// through the running server's API, so every check, audit entry and live update behaves like a manual import.
// Usage: DF_URL=http://127.0.0.1:8788 DF_USER=admin DF_PASSWORD=... node scripts/import-esales-backlog.mjs <file.xlsx> [--dry]
import fs from 'node:fs';
import XLSX from 'xlsx';

const file = process.argv[2]; const dry = process.argv.includes('--dry');
if (!file) { console.error('Usage: node scripts/import-esales-backlog.mjs <file.xlsx> [--dry]'); process.exit(1); }
const wb = XLSX.read(fs.readFileSync(file));
const sheet = wb.SheetNames.find((n) => { const r = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, range: 0 })[0] || []; return r.includes('PROD_ITEM') && r.includes('ORDER_NO'); });
if (!sheet) { console.error('No sheet with PROD_ITEM and ORDER_NO columns found'); process.exit(1); }
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { defval: '' });

const iso = (v) => { const m = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})/.exec(String(v).trim()); return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : null; };
const customers = new Map(); const products = new Map(); const seen = new Map(); const orders = [];
for (const r of rows) {
  const code = String(r.CUSTOMER).trim(); const partNo = String(r.PROD_ITEM).trim();
  if (!customers.has(code)) customers.set(code, { code, name: String(r.CUSTOMER_NAME).trim(), region: String(r.CUS_COUNTRY || 'Japan').trim(), sets: { entity: new Set(), sales: new Set(), district: new Set(), plant: new Set(), end: new Set(), corp: new Set(), division: new Set() }, n: 0 });
  const cs = customers.get(code); cs.n += 1;
  for (const [k, v] of [['entity', r.SALES_ENTITY], ['sales', r.SALES_NAME], ['district', r.SALES_DISTRICT], ['plant', r.Plant], ['end', r.EndCust_NAME], ['corp', r.Corp], ['division', r.PROD_DIVISION]]) if (v) cs.sets[k].add(String(v).trim());
  if (!products.has(partNo)) products.set(partNo, { partNo, description: [r.PROD_DIVISION, r.PROD_GROUP].filter(Boolean).join(' / ') });
  const base = String(r.ORDER_NO).trim(); const key = `${base}|${partNo}`; const n = (seen.get(key) || 0) + 1; seen.set(key, n);
  const due = iso(r.DUE_DATE);
  orders.push({
    rowRef: String(orders.length + 2), orderNo: n === 1 ? base : `${base}/${n}`, customerCode: code, partNo, qty: Number(r.QTY),
    monthKey: String(r.YYYYMM).replace(/^(\d{4})(\d{2})$/, '$1-$2'), orderDate: iso(r.ORDER_DATE), requestedDate: due,
    status: r.BacklogIsConfirmed === 'N' ? 'Pending' : 'Confirmed',
    plant: r.Plant, prodLine: r.PROD_LINE, district: r.SALES_DISTRICT, amountJpy: r.JPY === '' ? null : Number(r.JPY),
    meta: {
      'End customer': r.EndCust_NAME, 'Sales entity': r.SALES_ENTITY, 'Sales region': r.SALES_REGION, 'Sales district': r.SALES_DISTRICT, Plant: r.Plant, Corp: r.Corp,
      'Sales person': r.SALES_NAME, 'Customer required date': iso(r.REQUIRE_DATE), 'Confirmed date': iso(r.CONFIRM_DATE), 'Product division': r.PROD_DIVISION, 'Product group': r.PROD_GROUP,
      'Product line': r.PROD_LINE, 'Amount JPY': r.JPY, 'Amount USD': r.US_AMT, 'Amount TWD': r.TWD, 'Amount EUR': r.EUR, 'Amount RMB': r.RMB, 'USD rate': r.US_EX_RATE,
      'Customer PO': r.PO, 'Backlog confirmed': r.BacklogIsConfirmed, 'Split flag': r.splitFLAG, 'WinWin': r.WinWin ? 'Yes' : '', 'Source order no.': base,
    },
  });
}
console.log(JSON.stringify({ sheet, rows: rows.length, customers: customers.size, products: products.size, orders: orders.length, splitLines: orders.filter((o) => o.orderNo.includes('/')).length }));
if (dry) process.exit(0);

const base = (process.env.DF_URL || 'http://127.0.0.1:8788').replace(/\/$/, '');
const login = await (await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: process.env.DF_USER, password: process.env.DF_PASSWORD }) })).json();
if (!login.token) { console.error('Login failed:', login.error); process.exit(1); }
const call = async (url, body) => { const r = await fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok && r.status !== 409) throw new Error(`${url}: ${j.error || r.status}`); return { status: r.status, j }; };
const list = (set) => [...set].sort().join(', ');
for (const c of customers.values()) {
  const meta = { 'Sales entity': list(c.sets.entity), 'Sales person': list(c.sets.sales), 'Sales district': list(c.sets.district), 'Corp': list(c.sets.corp), Plant: list(c.sets.plant), 'End customers': list(c.sets.end), 'Product divisions': list(c.sets.division), 'Customer country': c.region, 'Backlog lines': c.n, 'Source customer code': c.code };
  const r = await call('/api/customers', { code: c.code, name: c.name, region: c.region, meta });
  if (r.status === 409) { const known = (await (await fetch(`${base}/api/bootstrap`, { headers: { Authorization: `Bearer ${login.token}` } })).json()).customers.find((x) => x.code === c.code); await fetch(`${base}/api/customers/${known.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${login.token}` }, body: JSON.stringify({ meta }) }); }
}
for (const p of products.values()) await call('/api/products', p);
const res = await call('/api/orders/import', { rows: orders });
console.log(JSON.stringify(res.j));
