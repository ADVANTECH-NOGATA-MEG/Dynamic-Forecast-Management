import React, { useEffect } from 'react';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmt, pct, useApi } from '../lib/hooks.js';
import { useBaseline } from '../lib/baseline.js';

const COLORS = ['#315ee7', '#14b8a6', '#f59e0b', '#a855f7', '#ef4444', '#64748b'];
const Metric = ({ title, value, sub, tone, flash }) => <section className={`metric ${flash ? 'flash' : ''}`}><small>{title}</small><strong className={tone}>{value}</strong>{sub && <span className="sub">{sub}</span>}</section>;
const heat = (v, max) => (v && max ? `rgba(220,38,38,${0.08 + 0.55 * (v / max)})` : 'transparent');

export default function Dashboard() {
  const ins = useApi('/api/insights');
  const exc = useApi('/api/import-exceptions');
  const mrp = useApi('/api/mrp');
  const versions = useApi('/api/versions');
  const [baseline, setBaseline] = useBaseline();
  // a pinned version may have been deleted since: drop it instead of requesting a version that is gone (404)
  const baselineExists = !baseline || (versions.data || []).some((v) => String(v.id) === baseline);
  useEffect(() => { if (versions.data && baseline && !baselineExists) setBaseline(''); }, [versions.data, baseline, baselineExists, setBaseline]);
  const wf = useApi(baseline && versions.data && baselineExists ? `/api/waterfall?from=${baseline}&to=live&by=customer` : null);

  if (ins.error) return <div className="error">{ins.error}</div>;
  if (!ins.data) return <div className="panel">Loading…</div>;
  const d = ins.data; const k = d.kpis;
  const short = (mrp.data?.components || []).filter((c) => c.shortage > 0);
  const vlist = versions.data || [];
  const baseName = vlist.find((v) => String(v.id) === baseline)?.name;
  const w = wf.data?.bars ? wf.data : null;

  return (
    <>
      <section className="panel baseline">
        <div className="inline" style={{ marginBottom: 0 }}>
          <b>Live comparison baseline</b>
          <select value={baseline} onChange={(e) => setBaseline(e.target.value)}>
            <option value="">None</option>
            {vlist.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          {w && (
            <span className="delta-chip">
              Live forecast vs “{baseName}”: <b className={w.change < 0 ? 'neg' : w.change > 0 ? 'pos' : ''}>{w.change > 0 ? '+' : ''}{fmt(w.change)}</b>
              {w.start ? ` (${w.change >= 0 ? '+' : ''}${((w.change / w.start) * 100).toFixed(1)}%)` : ''}
              {w.steps[0] && <> · biggest mover: <b>{w.steps[0].label}</b> {w.steps[0].delta > 0 ? '+' : ''}{fmt(w.steps[0].delta)}</>}
            </span>
          )}
          {!vlist.length && <span className="hint">Save a version on the Versions page to compare against it.</span>}
        </div>
      </section>

      <div className="grid kpis">
        <Metric title="Gross forecast" value={fmt(k.totalForecast)} sub={k.peakMonth ? `Peak: ${k.peakMonth}` : ''} />
        <Metric title="Orders" value={fmt(k.totalOrders)} sub={`Coverage ${pct(k.coverage)}`} />
        <Metric title="Net uncovered demand" value={fmt(k.netUncovered)} tone={k.netUncovered ? 'neg' : ''} sub="Forecast not yet ordered" />
        <Metric title="At-risk customers" value={k.atRiskCount} tone={k.atRiskCount ? 'neg' : ''} sub="Coverage below 30%" />
        <Metric title="Top-5 customer share" value={pct(k.top5Share)} sub={`Top-3 parts ${pct(k.top3PartShare)}`} />
        <Metric title="Components short" value={short.length} tone={short.length ? 'neg' : ''} sub={`${exc.data?.length ?? 0} import exceptions`} />
      </div>

      {d.findings.length > 0 && (
        <section className="panel" style={{ marginTop: 16 }}>
          <h2>Insights</h2>
          {d.findings.map((f) => <div key={f.id} className={`finding sev-${f.severity}`}><b>{f.severity.toUpperCase()}</b> {f.reason}<span className="hint"> → {f.action}</span></div>)}
        </section>
      )}

      <div className="two-col">
        <section className="panel">
          <h2>Forecast vs. orders by month</h2>
          <div className="chart"><ResponsiveContainer width="100%" height={260}>
            <ComposedChart data={d.months}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
              <Area dataKey="forecast" fill="#dbe6ff" stroke="#9db7f5" name="Forecast" /><Bar dataKey="orders" fill="#315ee7" name="Orders" /><Line dataKey="gap" stroke="#f59e0b" strokeWidth={2} name="Uncovered" />
            </ComposedChart></ResponsiveContainer></div>
        </section>
        <section className="panel">
          <h2>Regional distribution</h2>
          <div className="chart"><ResponsiveContainer width="100%" height={260}>
            <PieChart><Pie data={d.regions} dataKey="forecast" nameKey="region" innerRadius={55} outerRadius={90} label={(p) => p.region}>{d.regions.map((r, i) => <Cell key={r.region} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v) => fmt(v)} /></PieChart>
          </ResponsiveContainer></div>
        </section>
      </div>

      <div className="two-col">
        <section className="panel">
          <h2>Top customers by volume</h2>
          <table><thead><tr><th>Customer</th><th className="num">Forecast</th><th className="num">Orders</th><th>Coverage</th></tr></thead>
            <tbody>{d.topCustomers.map((c) => <tr key={c.customerId}><td>{c.name}</td><td className="num">{fmt(c.forecast)}</td><td className="num">{fmt(c.orders)}</td>
              <td><div className="bar-bg"><div className={`bar-fg ${c.coverage < 0.3 ? 'risk' : ''}`} style={{ width: `${Math.round((c.coverage ?? 0) * 100)}%` }} /></div></td></tr>)}</tbody></table>
        </section>
        <section className="panel">
          <h2>At-risk customers (&lt; 30% coverage)</h2>
          {d.atRisk.length ? <table><thead><tr><th>Customer</th><th className="num">Coverage</th><th className="num">Open</th></tr></thead>
            <tbody>{d.atRisk.slice(0, 8).map((c) => <tr key={c.customerId}><td>{c.name}</td><td className="num neg">{pct(c.coverage)}</td><td className="num">{fmt(c.gap)}</td></tr>)}</tbody></table> : <p className="hint">No customer below 30% coverage.</p>}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Gap heatmap (uncovered forecast, top customers × first months)</h2>
        <div className="scroll"><table className="heat"><thead><tr><th>Customer</th>{d.heatmap.months.map((m) => <th key={m} className="num">{m}</th>)}</tr></thead>
          <tbody>{d.heatmap.rows.map((r) => <tr key={r.customerId}><td>{r.name}</td>{r.cells.map((v, i) => <td key={i} className="num" style={{ background: heat(v, d.heatmap.max) }}>{v ? fmt(v) : '—'}</td>)}</tr>)}</tbody></table></div>
      </section>

      <div className="two-col">
        <section className="panel"><h2>Products with the highest gap</h2>
          <table><thead><tr><th>Part</th><th className="num">Forecast</th><th className="num">Orders</th><th className="num">Gap</th></tr></thead>
            <tbody>{d.topGapProducts.map((p) => <tr key={p.partNo}><td>{p.partNo}</td><td className="num">{fmt(p.forecast)}</td><td className="num">{fmt(p.orders)}</td><td className="num neg">{fmt(p.gap)}</td></tr>)}</tbody></table></section>
        <section className="panel"><h2>Top material shortages</h2>
          {short.length ? <table><thead><tr><th>Component</th><th className="num">Shortage</th><th>First short</th></tr></thead>
            <tbody>{short.slice(0, 8).map((c) => <tr key={c.partNo}><td>{c.partNo}</td><td className="num neg">{fmt(c.shortage)}</td><td>{c.firstShortMonth}</td></tr>)}</tbody></table> : <p className="hint">No shortages against current stock.</p>}</section>
      </div>
    </>
  );
}
