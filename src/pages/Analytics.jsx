import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmt, useApi } from '../lib/hooks.js';
import { jpyShort } from '../lib/format.js';

const C = { blue: '#315ee7', teal: '#14b8a6', amber: '#f59e0b', red: '#ef4444', grey: '#94a3b8' };
const FINDING = {
  peak: (f) => `The busiest month is ${f.month}: ${fmt(f.qty)} pcs, ${f.pct}% of everything on order.`,
  topCustomer: (f) => `${f.name} alone is ${f.pct}% of the order value.`,
  classA: (f) => `${f.n} of ${f.of} customers make up 80% of the order value (class A).`,
  pending: (f) => `${f.pct}% of the quantity (${fmt(f.lines)} lines) is still unconfirmed.`,
  notice: (f) => `Customers typically order ${f.median} days before the due date; ${fmt(f.short)} lines came with less than 60 days.`,
  peakWeek: (f) => `Week ${f.week} has ${f.x}× the average weekly due quantity — check capacity.`,
  price: (f) => `${fmt(f.n)} parts were ordered at prices that differ by 5% or more — see the price table.`,
};
const K = ({ label, value, sub }) => <div className="kpi"><small>{label}</small><b data-no-i18n>{value}</b>{sub && <span className="hint">{sub}</span>}</div>;
const Empty = ({ text }) => <p className="hint">{text}</p>;
const Panel = ({ title, hint, children }) => <section className="panel" style={{ marginTop: 16 }}><h2>{title}</h2>{hint && <p className="hint">{hint}</p>}{children}</section>;
const tip = (v, n) => [typeof v === 'number' ? v.toLocaleString() : v, n];

function ParetoChart({ rows, nameKey, valueKey, valueLabel }) {
  const data = rows.map((r) => ({ name: String(r[nameKey]).slice(0, 14), value: r[valueKey], cum: r.cumShare }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" interval={0} angle={-35} textAnchor="end" height={70} tick={{ fontSize: 10 }} />
        <YAxis yAxisId="l" tickFormatter={(v) => (valueKey === 'jpy' ? jpyShort(v) : fmt(v))} /><YAxis yAxisId="r" orientation="right" domain={[0, 100]} unit="%" />
        <Tooltip formatter={tip} /><Legend /><Bar yAxisId="l" dataKey="value" name={valueLabel} fill={C.blue} /><Line yAxisId="r" dataKey="cum" name="Cumulative share" stroke={C.red} dot={false} /></ComposedChart>
    </ResponsiveContainer>
  );
}

const ParetoTable = ({ rows, cols }) => (
  <div className="scroll"><table><thead><tr>{cols.map((c) => <th key={c[0]} className={c[2] ? 'num' : ''}>{c[1]}</th>)}<th className="num">Share</th><th className="num">Cumulative</th><th>Class</th></tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{cols.map((c) => <td key={c[0]} className={c[2] ? 'num' : ''} data-no-i18n>{c[2] ? (c[0] === 'jpy' ? jpyShort(r[c[0]]) : fmt(r[c[0]])) : r[c[0]]}</td>)}<td className="num" data-no-i18n>{r.share}%</td><td className="num" data-no-i18n>{r.cumShare}%</td><td data-no-i18n><span className="badge">{r.abc}</span></td></tr>)}</tbody></table></div>
);

function Mix({ title, rows }) {
  return (
    <div style={{ flex: 1, minWidth: 220 }}><h3>{title}</h3>
      <table><tbody>{rows.slice(0, 8).map((r) => <tr key={r.key}><td data-no-i18n>{r.key}</td><td className="num" data-no-i18n>{fmt(r.qty)}</td><td className="num" data-no-i18n>{r.share}%</td></tr>)}</tbody></table></div>
  );
}

function OrdersTab() {
  const { data: a, error } = useApi('/api/analytics/orders');
  if (error) return <div className="error">{error}</div>;
  if (!a) return 'Loading…';
  if (a.empty) return <Empty text="No orders yet. Import orders (or add an automatic data source) and the analysis appears here." />;
  const k = a.kpis;
  return (
    <>
      <div className="kpis">
        <K label="Order lines" value={fmt(k.lines)} /><K label="Quantity" value={fmt(k.qty)} /><K label="Amount" value={jpyShort(k.jpy)} />
        <K label="Customers" value={fmt(k.customers)} /><K label="Parts" value={fmt(k.parts)} /><K label="Average unit price" value={k.avgUnitPrice != null ? `¥${fmt(k.avgUnitPrice)}` : '-'} />
        <K label="Unconfirmed quantity" value={fmt(k.pendingQty)} sub={`${fmt(k.pendingLines)} lines`} /><K label="Typical notice (days)" value={k.medianNotice ?? '-'} sub={k.p10Notice != null ? `shortest 10%: ${k.p10Notice} days` : ''} />
      </div>
      <Panel title="What stands out">
        <ul className="findings">{a.findings.map((f) => <li key={f.id}>{FINDING[f.id](f)}</li>)}</ul>
      </Panel>
      <Panel title="Orders by month" hint="Quantity per month, split into confirmed and unconfirmed; the line is the order amount.">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={a.months.map((m) => ({ ...m, confirmed: m.qty - m.pendingQty }))}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis yAxisId="l" tickFormatter={fmt} /><YAxis yAxisId="r" orientation="right" tickFormatter={jpyShort} />
            <Tooltip formatter={tip} /><Legend /><Bar yAxisId="l" stackId="a" dataKey="confirmed" name="Confirmed" fill={C.blue} /><Bar yAxisId="l" stackId="a" dataKey="pendingQty" name="Unconfirmed" fill={C.amber} /><Line yAxisId="r" dataKey="jpy" name="Amount (JPY)" stroke={C.teal} dot={false} /></ComposedChart>
        </ResponsiveContainer>
        <div className="scroll"><table><thead><tr><th>Month</th><th className="num">Lines</th><th className="num">Quantity</th><th className="num">Amount</th><th className="num">Unconfirmed</th><th className="num">vs. previous month</th></tr></thead>
          <tbody>{a.months.map((m) => <tr key={m.month}><td data-no-i18n>{m.month}</td><td className="num" data-no-i18n>{fmt(m.lines)}</td><td className="num" data-no-i18n>{fmt(m.qty)}</td><td className="num" data-no-i18n>{jpyShort(m.jpy)}</td><td className="num" data-no-i18n>{fmt(m.pendingQty)}</td><td className="num" data-no-i18n style={{ color: m.momPct == null ? undefined : m.momPct < 0 ? C.red : '#15803d' }}>{m.momPct == null ? '—' : `${m.momPct > 0 ? '+' : ''}${m.momPct}%`}</td></tr>)}</tbody></table></div>
      </Panel>
      <Panel title="Customer concentration (Pareto)" hint="Customers ranked by order amount. Class A = the customers that make up the first 80%, B = up to 95%, C = the long tail.">
        <p className="hint" data-no-i18n>{`A ${a.customers.classes.A} · B ${a.customers.classes.B} · C ${a.customers.classes.C} — concentration index (HHI) ${fmt(a.customers.hhi)}`}</p>
        <ParetoChart rows={a.customers.rows} nameKey="name" valueKey="jpy" valueLabel="Amount (JPY)" />
        <ParetoTable rows={a.customers.rows} cols={[['name', 'Customer'], ['lines', 'Lines', 1], ['qty', 'Quantity', 1], ['jpy', 'Amount', 1], ['parts', 'Parts', 1]]} />
      </Panel>
      <Panel title="Part concentration (Pareto)" hint="Parts ranked by order amount; class A parts deserve the closest material and capacity planning.">
        <p className="hint" data-no-i18n>{`A ${a.parts.classes.A} · B ${a.parts.classes.B} · C ${a.parts.classes.C}`}</p>
        <ParetoChart rows={a.parts.rows} nameKey="partNo" valueKey="jpy" valueLabel="Amount (JPY)" />
        <ParetoTable rows={a.parts.rows} cols={[['partNo', 'Part'], ['prodLine', 'Line'], ['lines', 'Lines', 1], ['qty', 'Quantity', 1], ['jpy', 'Amount', 1], ['customers', 'Customers', 1]]} />
      </Panel>
      <Panel title="How much notice customers give" hint="Days between the order date and the due date. Short notice means short-order risk for materials and capacity.">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={a.noticeBuckets}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" /><YAxis tickFormatter={fmt} /><Tooltip formatter={tip} /><Legend /><Bar dataKey="qty" name="Quantity" fill={C.blue} /><Bar dataKey="lines" name="Lines" fill={C.grey} /></BarChart>
        </ResponsiveContainer>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[['By product line', a.noticeByLine], ['By customer', a.noticeByCustomer]].map(([title, rows]) => (
            <div key={title} style={{ flex: 1, minWidth: 320 }}><h3>{title}</h3>
              <table><thead><tr><th /><th className="num">Qty</th><th className="num">Shortest 10%</th><th className="num">Median</th><th className="num">Under 60 d</th></tr></thead>
                <tbody>{rows.map((r) => <tr key={r.key}><td data-no-i18n>{r.key}</td><td className="num" data-no-i18n>{fmt(r.qty)}</td><td className="num" data-no-i18n>{r.p10}</td><td className="num" data-no-i18n>{r.median}</td><td className="num" data-no-i18n>{r.shortLines}</td></tr>)}</tbody></table></div>))}
        </div>
      </Panel>
      <Panel title="Busiest due weeks" hint="Weeks with the most quantity due, compared with the average week.">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={a.peakWeeks}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="week" /><YAxis tickFormatter={fmt} /><Tooltip formatter={tip} /><Bar dataKey="qty" name="Quantity" fill={C.amber} /></BarChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title="Same part, different price" hint="Parts ordered at unit prices that differ by 5% or more — worth a look for pricing mistakes or customer-specific deals.">
        {a.priceSpread.length ? (
          <div className="scroll"><table><thead><tr><th>Part</th><th className="num">Lines</th><th className="num">Customers</th><th className="num">Quantity</th><th className="num">Lowest</th><th className="num">Average</th><th className="num">Highest</th><th className="num">Spread</th></tr></thead>
            <tbody>{a.priceSpread.map((p) => <tr key={p.partNo}><td data-no-i18n>{p.partNo}</td><td className="num" data-no-i18n>{p.lines}</td><td className="num" data-no-i18n>{p.customers}</td><td className="num" data-no-i18n>{fmt(p.qty)}</td><td className="num" data-no-i18n>{p.minPrice}</td><td className="num" data-no-i18n>{p.avgPrice}</td><td className="num" data-no-i18n>{p.maxPrice}</td><td className="num" data-no-i18n><b>{p.spreadPct}%</b></td></tr>)}</tbody></table></div>
        ) : <Empty text="No part has more than 5% price difference." />}
      </Panel>
      <Panel title="Mix">
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}><Mix title="Sales entity" rows={a.mix.entity} /><Mix title="Product division" rows={a.mix.division} /><Mix title="Plant" rows={a.mix.plant} /></div>
      </Panel>
    </>
  );
}

function ForecastTab() {
  const { data: a, error } = useApi('/api/analytics/forecast');
  if (error) return <div className="error">{error}</div>;
  if (!a) return 'Loading…';
  if (!a.hasForecast) return <Empty text={`No forecast is loaded yet, so there is nothing to compare ${fmt(a.orderQty)} ordered pieces against. Import the customers’ forecast (or add an automatic data source) and coverage, accuracy and bias are calculated here.`} />;
  const t = a.totals;
  return (
    <>
      <div className="kpis">
        <K label="Forecast quantity" value={fmt(t.forecast)} /><K label="Order quantity" value={fmt(t.orders)} /><K label="Forecast covered by orders" value={t.coveragePct != null ? `${t.coveragePct}%` : '-'} />
        <K label="Forecast not yet ordered" value={fmt(t.unconsumed)} /><K label="Orders without forecast" value={fmt(t.unforecasted)} sub={t.unforecastedPct != null ? `${t.unforecastedPct}% of orders` : ''} />
        {a.accuracy && <><K label="Forecast error (WAPE)" value={a.accuracy.wapePct != null ? `${a.accuracy.wapePct}%` : '-'} sub={`${a.accuracy.months} finished months`} /><K label="Bias (+ = over-forecast)" value={a.accuracy.biasPct != null ? `${a.accuracy.biasPct > 0 ? '+' : ''}${a.accuracy.biasPct}%` : '-'} /></>}
      </div>
      <Panel title="Forecast vs. orders by month" hint="Covered = the part of the forecast that already has orders. Orders above the forecast, or in cells nobody forecast, show as unforecasted.">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={a.months}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis yAxisId="l" tickFormatter={fmt} /><YAxis yAxisId="r" orientation="right" unit="%" domain={[0, 100]} />
            <Tooltip formatter={tip} /><Legend /><Bar yAxisId="l" dataKey="forecast" name="Forecast" fill={C.grey} /><Bar yAxisId="l" dataKey="orders" name="Orders" fill={C.blue} /><Line yAxisId="r" dataKey="coveragePct" name="Coverage %" stroke={C.teal} /></ComposedChart>
        </ResponsiveContainer>
      </Panel>
      <Panel title="By customer">
        <div className="scroll"><table><thead><tr><th>Customer</th><th className="num">Forecast</th><th className="num">Orders</th><th className="num">Coverage</th><th className="num">Not yet ordered</th><th className="num">Orders without forecast</th></tr></thead>
          <tbody>{a.customers.map((c) => <tr key={c.id}><td data-no-i18n>{c.name}</td><td className="num" data-no-i18n>{fmt(c.forecast)}</td><td className="num" data-no-i18n>{fmt(c.orders)}</td><td className="num" data-no-i18n>{c.coveragePct != null ? `${c.coveragePct}%` : '—'}</td><td className="num" data-no-i18n>{fmt(c.unconsumed)}</td><td className="num" data-no-i18n>{fmt(c.unforecasted)}</td></tr>)}</tbody></table></div>
      </Panel>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {[['Forecast nobody ordered (top parts)', a.topUnconsumed, 'unconsumed'], ['Orders nobody forecast (top parts)', a.topUnforecasted, 'unforecasted']].map(([title, rows, key]) => (
          <div key={title} style={{ flex: 1, minWidth: 320 }}><Panel title={title}><table><thead><tr><th>Part</th><th className="num">Quantity</th></tr></thead><tbody>{rows.map((r) => <tr key={r.partNo}><td data-no-i18n>{r.partNo}</td><td className="num" data-no-i18n>{fmt(r[key])}</td></tr>)}</tbody></table></Panel></div>))}
      </div>
    </>
  );
}

export default function Analytics() {
  const [tab, setTab] = useState('orders');
  const T = (id, label) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>;
  return (
    <section className="panel">
      <h2>Order and forecast analysis</h2>
      <div className="tabs">{T('orders', 'Orders')}{T('forecast', 'Forecast')}</div>
      {tab === 'orders' ? <OrdersTab /> : <ForecastTab />}
    </section>
  );
}
