import React from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmt, pct, useApi } from '../lib/hooks.js';

const Metric = ({ title, value, sub, tone }) => <section className="metric"><small>{title}</small><strong className={tone}>{value}</strong>{sub && <span className="sub">{sub}</span>}</section>;

export default function Dashboard() {
  const offset = useApi('/api/offset');
  const mrp = useApi('/api/mrp');
  const exc = useApi('/api/import-exceptions');
  const boot = useApi('/api/bootstrap');
  if (offset.error) return <div className="error">{offset.error}</div>;
  if (!offset.data) return <div className="panel">Loading…</div>;
  const s = offset.data.summary;
  const short = (mrp.data?.components || []).filter((c) => c.shortage > 0);
  const risky = offset.data.rows.filter((r) => r.status === 'unforecasted' || r.status === 'over');
  return (
    <>
      <div className="grid kpis">
        <Metric title="Forecast" value={fmt(s.forecast)} sub={`${boot.data?.customers.filter((c) => !c.isDeleted).length ?? '-'} active customers`} />
        <Metric title="Orders" value={fmt(s.orders)} sub={`Coverage ${pct(s.coverage)}`} />
        <Metric title="Remaining forecast" value={fmt(s.remaining)} sub="Not yet ordered" />
        <Metric title="Over-ordered / unforecasted" value={risky.length} tone={risky.length ? 'neg' : ''} sub={`${fmt(s.excess)} units above forecast`} />
        <Metric title="Components short" value={short.length} tone={short.length ? 'neg' : ''} sub="Against on-hand stock" />
        <Metric title="Import exceptions" value={exc.data?.length ?? '-'} tone={exc.data?.length ? 'neg' : ''} />
      </div>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Forecast vs. orders by month</h2>
        {!offset.data.byMonth.length ? <p className="hint">No data yet. Set forecast cells and import orders.</p> : (
          <div className="chart"><ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={offset.data.byMonth}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
              <Bar dataKey="forecast" fill="#9db7f5" name="Forecast" /><Bar dataKey="orders" fill="#315ee7" name="Orders" /><Line dataKey="remaining" stroke="#f59e0b" name="Remaining" strokeWidth={2} />
            </ComposedChart></ResponsiveContainer></div>)}
      </section>
      {short.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <h2>Top material shortages</h2>
          <table><thead><tr><th>Component</th><th className="num">Demand</th><th className="num">On hand</th><th className="num">Shortage</th><th>First short</th></tr></thead>
            <tbody>{short.slice(0, 8).map((c) => <tr key={c.partNo}><td>{c.partNo}</td><td className="num">{fmt(c.total)}</td><td className="num">{fmt(c.onHand)}</td><td className="num neg">{fmt(c.shortage)}</td><td>{c.firstShortMonth}</td></tr>)}</tbody></table>
        </section>
      )}
    </>
  );
}
