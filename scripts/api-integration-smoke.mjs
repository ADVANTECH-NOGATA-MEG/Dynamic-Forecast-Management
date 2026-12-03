const base='http://127.0.0.1:8790';

const j = async (url, options={}) => {
  const res = await fetch(base+url, options);
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!res.ok) throw new Error(`${url} -> ${res.status} ${JSON.stringify(data)}`);
  return data;
};

const login = await j('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username:'admin', password:'admin'}) });
const token = login.token;
const auth = { 'Content-Type':'application/json', Authorization:`Bearer ${token}` };

const c = await j('/api/customers', { method:'POST', headers: auth, body: JSON.stringify({ code:`CS-SMOKE-${Date.now()}`, name:'Smoke Customer', region:'Asia'})});
const c2 = await j(`/api/customers/${c.id}`, { method:'PUT', headers: auth, body: JSON.stringify({ ...c, name:'Smoke Customer Updated'})});
const c3 = await j(`/api/customers/${c.id}/status`, { method:'PUT', headers: auth, body: JSON.stringify({ isDeleted:true })});

const p = await j('/api/products', { method:'POST', headers: auth, body: JSON.stringify({ partNo:'SMOKE-PN-001', description:'Smoke Part'})});

await j('/api/forecast/cell', { method:'PUT', headers: auth, body: JSON.stringify({ customerId:String(c.id), partNo:p.partNo, monthKey:'0', qty:1234})});
await j('/api/forecast/import', { method:'POST', headers: auth, body: JSON.stringify({ rows:[{ customerId:String(c.id), partNo:p.partNo, monthKey:'1', qty:2222 }], exceptions:[]})});

const boot = await j('/api/bootstrap', { headers: { Authorization:`Bearer ${token}` }});
const hasCust = (boot.customers||[]).some(x => String(x.id)===String(c.id));
const hasProd = (boot.products||[]).some(x => x.partNo==='SMOKE-PN-001');
const hasFc0 = (boot.forecastRows||[]).some(x => String(x.customerId)===String(c.id) && x.partNo==='SMOKE-PN-001' && String(x.monthKey)==='0' && Number(x.qty)===1234);
const hasFc1 = (boot.forecastRows||[]).some(x => String(x.customerId)===String(c.id) && x.partNo==='SMOKE-PN-001' && String(x.monthKey)==='1' && Number(x.qty)===2222);

await j(`/api/customers/${c.id}`, { method:'DELETE', headers: { Authorization:`Bearer ${token}` }});
const bootAfterDelete = await j('/api/bootstrap', { headers: { Authorization:`Bearer ${token}` }});
const deletedGone = !(bootAfterDelete.customers||[]).some(x => String(x.id)===String(c.id));

const logs = await j('/api/audit-logs', { headers: { Authorization:`Bearer ${token}` }});

const ok = hasCust && hasProd && hasFc0 && hasFc1 && deletedGone && c2?.name && (c3?.isDeleted === 1 || c3?.isDeleted === true) && Array.isArray(logs) && logs.length>0;
console.log(JSON.stringify({ ok, createdCustomerId:c.id, product:p.partNo, checks:{hasCust,hasProd,hasFc0,hasFc1,deletedGone}, auditCount:logs.length }, null, 2));
if (!ok) process.exit(1);
