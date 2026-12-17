import React, { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmt, pct, qs, useApi } from '../lib/hooks.js';

const sgn = (n) => (n > 0 ? '+' : '') + fmt(n);
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : '');

export default function VersionAnalysis() {
  const versions = useApi('/api/versions');
  const [picked, setPicked] = useState(null); // null = default selection
  const list = versions.data || [];
  const all = [...[...list].reverse().map((v) => ({ ref: String(v.id), name: v.name })), { ref: 'live', name: 'Live forecast' }];
  const sel = picked ?? all.slice(-8).map((v) => v.ref);
  const ready = sel.length >= 2;
  const { data: a, error } = useApi(ready ? `/api/versions/analysis${qs({ versions: sel.join(',') })}` : null);
  const toggle = (ref) => setPicked(sel.includes(ref) ? sel.filter((r) => r !== ref) : sel.length < 8 ? [...sel, ref] : sel);

  return (
    <>
      <section className="panel">
        <h2>Multi-version demand analysis</h2>
        <p className="hint">Pick 2–8 versions (oldest to newest, Live forecast last) to see how customer demand moved, who keeps changing their forecast, and how accurate each version was against finished-month orders.</p>
        <div className="inline">{all.map((v) => <label key={v.ref} className="chk"><input type="checkbox" checked={sel.includes(v.ref)} onChange={() => toggle(v.ref)} /> {v.name}</label>)}</div>
        {!ready && <p className="hint">Select at least two versions. Save versions on the Versions page.</p>}
        {error && <div className="error">{error}</div>}
      </section>

      {a && (
        <>
          <div className="grid kpis" style={{ marginTop: 16 }}>
            <div className="metric"><small>Forecast stability</small><strong className={a.stability < 70 ? 'neg' : 'pos'}>{a.stability}</strong><span className="sub">100 = customers never changed</span></div>
            <div className="metric"><small>Total change</small><strong className={tone(a.versions.at(-1).total - a.versions[0].total)}>{sgn(a.versions.at(-1).total - a.versions[0].total)}</strong><span className="sub">first → last version</span></div>
            <div className="metric"><small>Most volatile customer</small><strong style={{ fontSize: 20 }}>{a.volatileCustomers[0]?.name || '—'}</strong><span className="sub">{a.volatileCustomers[0] ? `${fmt(a.volatileCustomers[0].churn)} qty moved` : ''}</span></div>
            <div className="metric"><small>Best accuracy</small><strong style={{ fontSize: 20 }}>{a.accuracy.some((x) => x.wape != null) ? a.accuracy.filter((x) => x.wape != null).sort((x, y) => x.wape - y.wape)[0].name : 'n/a'}</strong><span className="sub">lowest error on finished months</span></div>
          </div>

          <div className="two-col">
            <section className="panel"><h2>Total demand by version</h2>
              <div className="chart"><ResponsiveContainer width="100%" height={260}><ComposedChart data={a.versions}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis yAxisId="l" /><YAxis yAxisId="r" orientation="right" /><Tooltip /><Legend />
                <Bar yAxisId="l" dataKey="total" fill="#315ee7" name="Total forecast" isAnimationActive={false} /><Line yAxisId="r" dataKey="delta" stroke="#f59e0b" strokeWidth={2} name="Change vs previous (right axis)" isAnimationActive={false} /></ComposedChart></ResponsiveContainer></div>
            </section>
            <section className="panel"><h2>Version-to-version movement</h2>
              <table><thead><tr><th>Step</th><th className="num">Increase</th><th className="num">Decrease</th><th className="num">Net</th><th className="num">New / dropped</th></tr></thead>
                <tbody>{a.steps.map((s) => <tr key={s.from + s.to}><td>{s.from} → {s.to}</td><td className="num pos">{s.increase ? `+${fmt(s.increase)}` : '0'}</td><td className="num neg">{s.decrease ? `−${fmt(s.decrease)}` : '0'}</td><td className={`num ${tone(s.net)}`}><b>{sgn(s.net)}</b></td><td className="num">{s.added} / {s.removed}</td></tr>)}</tbody></table>
            </section>
          </div>

          <section className="panel" style={{ marginTop: 16 }}><h2>Accuracy vs. actual orders (finished months before {a.asOfMonth})</h2>
            {a.accuracy.some((x) => x.wape != null) ? (
              <table><thead><tr><th>Version</th><th className="num">Forecast</th><th className="num">Actual orders</th><th className="num">Error (WAPE)</th><th className="num">Bias</th></tr></thead>
                <tbody>{a.accuracy.map((x) => <tr key={x.versionId}><td>{x.name}</td><td className="num">{x.forecast == null ? '—' : fmt(x.forecast)}</td><td className="num">{fmt(x.actual)}</td><td className="num">{x.wape == null ? '—' : pct(x.wape)}</td><td className={`num ${x.bias > 0 ? 'neg' : ''}`}>{x.bias == null ? '—' : `${x.bias > 0 ? '+' : ''}${(x.bias * 100).toFixed(1)}%`}</td></tr>)}</tbody></table>
            ) : <p className="hint">No orders in finished months yet, so accuracy cannot be scored.</p>}
            <p className="hint">Error = Σ|forecast − actual| ÷ Σ actual per customer/part/month. Positive bias = the customer over-forecast.</p>
          </section>

          <section className="panel" style={{ marginTop: 16 }}><h2>Customer demand by version</h2>
            <div className="scroll"><table><thead><tr><th>Customer</th>{a.versions.map((v) => <th key={v.versionId} className="num">{v.name}</th>)}<th className="num">Change</th></tr></thead>
              <tbody>{a.byCustomer.map((c) => <tr key={c.customerId}><td>{c.name}</td>{c.totals.map((t, i) => <td key={i} className="num">{fmt(t)}</td>)}<td className={`num ${tone(c.delta)}`}><b>{sgn(c.delta)}</b>{c.deltaPct != null && <span className="hint"> ({(c.deltaPct * 100).toFixed(0)}%)</span>}</td></tr>)}</tbody></table></div>
          </section>

          <div className="two-col">
            <section className="panel"><h2>Most changed customers</h2>
              <table><thead><tr><th>Customer</th><th className="num">Qty moved</th><th className="num">% of demand</th></tr></thead><tbody>{a.volatileCustomers.map((c) => <tr key={c.customerId}><td>{c.name}</td><td className="num">{fmt(c.churn)}</td><td className="num">{pct(c.churnPct)}</td></tr>)}</tbody></table></section>
            <section className="panel"><h2>Most changed parts</h2>
              <table><thead><tr><th>Part</th><th className="num">Qty moved</th><th className="num">% of demand</th></tr></thead><tbody>{a.volatileParts.map((p) => <tr key={p.partNo}><td>{p.partNo}</td><td className="num">{fmt(p.churn)}</td><td className="num">{pct(p.churnPct)}</td></tr>)}</tbody></table></section>
          </div>

          <section className="panel" style={{ marginTop: 16 }}><h2>Biggest single-cell movers (first → last)</h2>
            <div className="scroll"><table><thead><tr><th>Customer</th><th>Part</th><th>Month</th><th>Per version</th><th className="num">Change</th></tr></thead>
              <tbody>{a.movers.map((m, i) => <tr key={i}><td>{m.customerName}</td><td>{m.partNo}</td><td>{m.monthKey}</td><td className="hint">{m.series.map(fmt).join(' → ')}</td><td className={`num ${tone(m.delta)}`}><b>{sgn(m.delta)}</b></td></tr>)}</tbody></table></div>
          </section>
        </>
      )}
    </>
  );
}
