import React, { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatusBadge, Notice } from '../components/ui.jsx';
import { fmt, pct, qs, useApi, useLookups } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';

const STATUSES = ['open', 'covered', 'over', 'unforecasted', 'untouched'];

export default function Offset() {
  const { customers, products, customerName } = useLookups();
  const [f, setF] = useState({ from: '', to: '', customerId: '', partNo: '', status: '' });
  const { data, error, loading } = useApi(`/api/offset${qs(f)}`);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const s = data?.summary;

  const exportCsv = () => downloadCsv('offset.csv', ['Month', 'Customer', 'Part', 'Forecast', 'Orders', 'Remaining forecast', 'Excess orders', 'Coverage', 'Status'],
    data.rows.map((r) => [r.monthKey, customerName(r.customerId), r.partNo, r.forecast, r.orders, r.remaining, r.excess, r.coverage == null ? '' : r.coverage.toFixed(3), r.status]));

  return (
    <section className="panel">
      <h2>Forecast vs. orders (offset)</h2>
      <p className="hint">Confirmed orders consume the forecast of the same customer, part and month. Remaining = forecast not yet ordered; Excess = orders beyond forecast. Cancelled orders are ignored.</p>
      <Notice error={error} />
      <div className="inline">
        <input placeholder="From (YYYY-MM)" value={f.from} onChange={set('from')} />
        <input placeholder="To (YYYY-MM)" value={f.to} onChange={set('to')} />
        <select value={f.customerId} onChange={set('customerId')}><option value="">All customers</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={f.partNo} onChange={set('partNo')}><option value="">All parts</option>{products.map((p) => <option key={p.id} value={p.partNo}>{p.partNo}</option>)}</select>
        <select value={f.status} onChange={set('status')}><option value="">All statuses</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
        <button className="ghost" disabled={!data?.rows.length} onClick={exportCsv}>Export CSV</button>
      </div>
      {s && (
        <div className="grid kpis">
          <div className="metric"><small>Forecast</small><strong>{fmt(s.forecast)}</strong></div>
          <div className="metric"><small>Orders</small><strong>{fmt(s.orders)}</strong></div>
          <div className="metric"><small>Remaining forecast</small><strong>{fmt(s.remaining)}</strong></div>
          <div className="metric"><small>Excess orders</small><strong className={s.excess ? 'neg' : ''}>{fmt(s.excess)}</strong><span className="sub">Coverage {pct(s.coverage)}</span></div>
        </div>
      )}
      {data?.byMonth.length > 0 && (
        <div className="chart"><ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data.byMonth}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
            <Bar dataKey="forecast" fill="#9db7f5" name="Forecast" /><Bar dataKey="orders" fill="#315ee7" name="Orders" /><Line dataKey="remaining" stroke="#f59e0b" name="Remaining" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer></div>
      )}
      {loading && !data ? 'Loading…' : (
        <div className="scroll"><table>
          <thead><tr><th>Month</th><th>Customer</th><th>Part</th><th className="num">Forecast</th><th className="num">Orders</th><th className="num">Remaining</th><th className="num">Excess</th><th>Coverage</th><th>Status</th></tr></thead>
          <tbody>{data?.rows.slice(0, 1000).map((r) => (
            <tr key={`${r.monthKey}|${r.customerId}|${r.partNo}`}>
              <td>{r.monthKey}</td><td>{customerName(r.customerId)}</td><td>{r.partNo}</td>
              <td className="num">{fmt(r.forecast)}</td><td className="num">{fmt(r.orders)}</td><td className="num">{fmt(r.remaining)}</td><td className="num">{r.excess ? <b className="neg">{fmt(r.excess)}</b> : 0}</td>
              <td><div className="bar-bg"><div className="bar-fg" style={{ width: `${Math.round((r.coverage ?? 0) * 100)}%` }} /></div></td>
              <td><StatusBadge status={r.status} /></td>
            </tr>))}</tbody>
        </table>{!data?.rows.length && <p className="hint">No data for this filter. Import orders and forecast first.</p>}</div>
      )}
    </section>
  );
}
