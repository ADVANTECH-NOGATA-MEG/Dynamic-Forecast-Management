import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import CsvImport from '../components/CsvImport.jsx';
import { Notice } from '../components/ui.jsx';
import { rowOpen } from '../lib/rowOpen.js';
import { OrderDetail } from '../components/Details.jsx';
import { fmt, qs, useApi, useLookups } from '../lib/hooks.js';
import { ORDER_ALIASES, downloadCsv } from '../lib/csv.js';

const STATUS = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const { customers, customerName } = useLookups();
  const [f, setF] = useState({ from: '', to: '', customerId: '' });
  const [tick, setTick] = useState(0);
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const { data, error } = useApi(`/api/orders${qs({ ...f, q: q.trim(), limit: 500 })}`, [tick]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const act = async (fn) => { setMsg({ error: '', notice: '' }); try { await fn(); setTick((t) => t + 1); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  const rows = data || [];
  return (
    <section className="panel">
      <h2>Customer orders</h2>
      <Notice error={msg.error || error} notice={msg.notice} />
      <CsvImport endpoint="/api/orders/import" aliases={ORDER_ALIASES} required={['orderNo', 'partNo', 'qty']} label="Import orders (CSV)" example="orderNo, customerCode, partNo, qty, orderDate (YYYY-MM-DD), requestedDate (YYYY-MM-DD), status — month is taken from requestedDate"
        onDone={(r) => { setMsg({ error: '', notice: `Imported ${r.imported}, rejected ${r.rejected}${r.rejected ? ' — see Exceptions' : ''}` }); setTick((t) => t + 1); }} onError={(e) => setMsg({ error: e, notice: '' })} />
      <div className="inline">
        <input placeholder="Search order / part / customer" value={q} onChange={(e) => setQ(e.target.value)} />
        <input placeholder="From (YYYY-MM)" value={f.from} onChange={set('from')} />
        <input placeholder="To (YYYY-MM)" value={f.to} onChange={set('to')} />
        <select value={f.customerId} onChange={set('customerId')}><option value="">All customers</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="ghost" disabled={!rows.length} onClick={() => downloadCsv('orders.csv', ['Order', 'Customer', 'Part', 'Month', 'Qty', 'Order date', 'Requested date', 'Status'], rows.map((o) => [o.orderNo, customerName(o.customerId), o.partNo, o.monthKey, o.qty, o.orderDate || '', o.requestedDate || '', o.status]))}>Export CSV</button>
      </div>
      <div className="scroll"><table>
        <thead><tr><th>Order</th><th>Customer</th><th>Part</th><th>Month</th><th className="num">Qty</th><th>Order date</th><th>Requested date</th><th>Status</th><th /></tr></thead>
        <tbody>{rows.slice(0, 500).map((o) => (
          <tr key={o.id} className={`clickable ${o.status === 'Cancelled' ? 'muted' : ''}`} onClick={rowOpen(() => setSel(o))} title="Click for details">
            <td>{o.orderNo}</td><td>{customerName(o.customerId)}</td><td>{o.partNo}</td><td>{o.monthKey}</td><td className="num">{fmt(o.qty)}</td>
            {['orderDate', 'requestedDate'].map((k) => <td key={`${k}-${o[k] ?? ''}`}><input type="date" defaultValue={o[k] || ''} onBlur={(e) => e.target.value !== (o[k] || '') && act(() => apiFetch(`/api/orders/${o.id}/dates`, { method: 'PUT', body: JSON.stringify({ orderDate: k === 'orderDate' ? e.target.value : o.orderDate, requestedDate: k === 'requestedDate' ? e.target.value : o.requestedDate }) }))} /></td>)}
            <td><select value={o.status} onChange={(e) => act(() => apiFetch(`/api/orders/${o.id}/status`, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) }))}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></td>
            <td className="actions"><button className="danger" onClick={() => window.confirm(`Delete order ${o.orderNo}?`) && act(() => apiFetch(`/api/orders/${o.id}`, { method: 'DELETE' }))}>Delete</button></td>
          </tr>))}</tbody>
      </table>{!rows.length && <p className="hint">No orders. Import a CSV to get started.</p>}{rows.length >= 500 && <p className="hint">Showing the first 500 matches — narrow the search or date range.</p>}</div>
      {sel && <OrderDetail order={sel} customerName={customerName(sel.customerId)} onClose={() => setSel(null)} onChanged={() => setTick((t) => t + 1)} />}
    </section>
  );
}
