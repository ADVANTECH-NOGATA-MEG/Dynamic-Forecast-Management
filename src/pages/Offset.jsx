import { apiFetch } from '../config/api.js';
import React, { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { StatusBadge, Notice } from '../components/ui.jsx';
import { fmt, pct, qs, useApi, useLookups } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';

const STATUSES = ['open', 'covered', 'over', 'unforecasted', 'untouched'];

function ByPart({ f }) {
  const { data } = useApi(`/api/offset/by-part${qs({ from: f.from, to: f.to, customerId: f.customerId })}`);
  const [hideZero, setHideZero] = useState(true);
  const [q, setQ] = useState('');
  if (!data) return 'Loading…';
  const parts = data.parts.filter((p) => (!hideZero || p.totals.gross || p.totals.orders) && (!q || p.partNo.toLowerCase().includes(q.toLowerCase())));
  const cells = (obj, over) => data.months.map((m) => <td key={m} className={`num ${over?.[m] ? 'neg' : ''}`}>{obj[m] ? fmt(obj[m]) : '—'}</td>);
  const exportIt = () => downloadCsv('offset-by-part.csv', ['Part', 'Type', 'Total', ...data.months], parts.flatMap((p) => [
    [p.partNo, 'Gross forecast', p.totals.gross, ...data.months.map((m) => p.gross[m] || 0)], [p.partNo, 'Orders', p.totals.orders, ...data.months.map((m) => p.orders[m] || 0)], [p.partNo, 'Net forecast', p.totals.net, ...data.months.map((m) => p.net[m] || 0)]]));
  return (
    <>
      <div className="inline"><input placeholder="Search part" value={q} onChange={(e) => setQ(e.target.value)} /><label className="chk"><input type="checkbox" checked={hideZero} onChange={(e) => setHideZero(e.target.checked)} /> Hide zero rows</label><button className="ghost" onClick={exportIt}>Export CSV</button></div>
      <div className="scroll"><table>
        <thead><tr><th>Part</th><th /><th className="num">Total</th>{data.months.map((m) => <th key={m} className="num">{m}</th>)}</tr></thead>
        <tbody>
          {parts.slice(0, 200).map((p) => (
            <React.Fragment key={p.partNo}>
              <tr><td rowSpan={3}><b>{p.partNo}</b></td><td>Gross forecast</td><td className="num">{fmt(p.totals.gross)}</td>{cells(p.gross)}</tr>
              <tr className="sub-row"><td>Orders</td><td className="num">{fmt(p.totals.orders)}</td>{cells(p.orders, p.over)}</tr>
              <tr><td>Net forecast</td><td className="num"><b>{fmt(p.totals.net)}</b></td>{cells(p.net)}</tr>
            </React.Fragment>))}
          <tr className="tot-row"><td colSpan={2}>ALL gross</td><td className="num">{fmt(Object.values(data.all.gross).reduce((a, b) => a + b, 0))}</td>{cells(data.all.gross)}</tr>
          <tr className="tot-row"><td colSpan={2}>ALL orders</td><td className="num">{fmt(Object.values(data.all.orders).reduce((a, b) => a + b, 0))}</td>{cells(data.all.orders)}</tr>
          <tr className="tot-row"><td colSpan={2}>ALL net</td><td className="num">{fmt(Object.values(data.all.net).reduce((a, b) => a + b, 0))}</td>{cells(data.all.net)}</tr>
          <tr className="tot-row"><td colSpan={2}>Cumulative net</td><td />{cells(data.all.cumulativeNet)}</tr>
        </tbody></table>{!parts.length && <p className="hint">No parts to show.</p>}</div>
      <p className="hint">Net = forecast not yet ordered, computed per customer cell then summed per part. Red order quantities exceed forecast.</p>
    </>
  );
}

export default function Offset() {
  const [view, setView] = useState('detail');
  const { customers, products, customerName } = useLookups();
  const [f, setF] = useState({ from: '', to: '', customerId: '', partNo: '', status: '' });
  const { data, error, loading } = useApi(`/api/offset${qs(f)}`);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const s = data?.summary;

  const exportCsv = async () => { // the table is capped at 1000 rows; the export fetches everything
    const all = await apiFetch(`/api/offset${qs({ ...f, limit: 0 })}`);
    downloadCsv('offset.csv', ['Month', 'Customer', 'Part', 'Forecast', 'Orders', 'Remaining forecast', 'Excess orders', 'Coverage', 'Status'],
    all.rows.map((r) => [r.monthKey, customerName(r.customerId), r.partNo, r.forecast, r.orders, r.remaining, r.excess, r.coverage == null ? '' : r.coverage.toFixed(3), r.status]));
  };

  return (
    <section className="panel">
      <h2>Forecast vs. orders (offset)</h2>
      <p className="hint">Confirmed orders consume the forecast of the same customer, part and month. Remaining = forecast not yet ordered; Excess = orders beyond forecast. Cancelled orders are ignored.</p>
      <Notice error={error} />
      <div className="tabs"><button className={view === 'detail' ? 'on' : ''} onClick={() => setView('detail')}>By customer / part / month</button><button className={view === 'part' ? 'on' : ''} onClick={() => setView('part')}>By part (gross / orders / net)</button></div>
      <div className="inline">
        <input placeholder="From (YYYY-MM)" value={f.from} onChange={set('from')} />
        <input placeholder="To (YYYY-MM)" value={f.to} onChange={set('to')} />
        <select value={f.customerId} onChange={set('customerId')}><option value="">All customers</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={f.partNo} onChange={set('partNo')}><option value="">All parts</option>{products.map((p) => <option key={p.id} value={p.partNo}>{p.partNo}</option>)}</select>
        <select value={f.status} onChange={set('status')}><option value="">All statuses</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
        <button className="ghost" disabled={!data?.rows.length} onClick={exportCsv}>Export CSV</button>
      </div>
      {view === 'part' ? <ByPart f={f} /> : null}
      {view === 'detail' && s && (
        <div className="grid kpis">
          <div className="metric"><small>Forecast</small><strong>{fmt(s.forecast)}</strong></div>
          <div className="metric"><small>Orders</small><strong>{fmt(s.orders)}</strong></div>
          <div className="metric"><small>Remaining forecast</small><strong>{fmt(s.remaining)}</strong></div>
          <div className="metric"><small>Excess orders</small><strong className={s.excess ? 'neg' : ''}>{fmt(s.excess)}</strong><span className="sub">Coverage {pct(s.coverage)}</span></div>
        </div>
      )}
      {view === 'detail' && data?.byMonth.length > 0 && (
        <div className="chart"><ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data.byMonth}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
            <Bar dataKey="forecast" fill="#9db7f5" name="Forecast" /><Bar dataKey="orders" fill="#315ee7" name="Orders" /><Line dataKey="remaining" stroke="#f59e0b" name="Remaining" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer></div>
      )}
      {view === 'detail' && (loading && !data ? 'Loading…' : (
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
      ))}
    </section>
  );
}
