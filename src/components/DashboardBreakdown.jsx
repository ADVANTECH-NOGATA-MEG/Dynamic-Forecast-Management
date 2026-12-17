import React, { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '../config/api.js';
import { fmt, pct, qs, useApi } from '../lib/hooks.js';
import { usePermissions } from '../lib/permissions.js';
import { rowOpen } from '../lib/rowOpen.js';
import Drawer from './Drawer.jsx';
import DrillDown from './DrillDown.jsx';
import { jpy, jpyShort } from '../lib/format.js';
import { Notice } from './ui.jsx';

const COLORS = ['#315ee7', '#14b8a6', '#f59e0b', '#a855f7', '#ef4444', '#64748b', '#84cc16', '#ec4899'];
const BY = [['plant', 'Plant'], ['process', 'Process (SMT / Assembly)'], ['district', 'Shipping district'], ['customer', 'Customer'], ['none', 'No split']];

// share of urgent quantity -> green (stable) .. red (urgent)
const heatColor = (c) => { const t = c.urgent + c.stable; if (!t) return 'transparent'; const s = c.urgent / t; return `hsl(${Math.round(140 - 140 * s)}, ${55 + 20 * s}%, ${s ? 82 - 22 * s : 90}%)`; };

function ProcessMap({ onClose, onSaved }) {
  const { data, error } = useApi('/api/process-map', [], { live: false });
  const { canWrite } = usePermissions(); const w = canWrite('core');
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [local, setLocal] = useState({});
  const set = async (line, process) => {
    setLocal((l) => ({ ...l, [line]: process })); setMsg({ error: '', notice: '' });
    try { await apiFetch('/api/process-map', { method: 'PUT', body: JSON.stringify({ line, process: process || null }) }); setMsg({ error: '', notice: 'Saved' }); onSaved(); } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };
  return (
    <Drawer title="SMT / Assembly mapping" subtitle="by product line" onClose={onClose}>
      <p className="hint">Orders carry a product line (for example ATJE). Tell the system which lines are SMT and which are assembly; the dashboard then splits quantity and amount that way.</p>
      <Notice error={msg.error || error} notice={msg.notice} />
      <table><thead><tr><th>Product line</th><th className="num">Orders</th><th className="num">Quantity</th><th>Process</th></tr></thead>
        <tbody>{(data?.lines || []).map((l) => (
          <tr key={l.line}><td data-no-i18n><b>{l.line}</b></td><td className="num">{fmt(l.orders)}</td><td className="num">{fmt(l.qty)}</td>
            <td><select disabled={!w} value={local[l.line] ?? l.process ?? ''} onChange={(e) => set(l.line, e.target.value)}><option value="">Unassigned</option><option value="SMT">SMT</option><option value="Assembly">Assembly</option><option value="Other">Other</option></select></td></tr>))}</tbody></table>
      {!w && <p className="hint">Read-only access: your role can view this page but not change it.</p>}
    </Drawer>
  );
}

export default function DashboardBreakdown() {
  const [metric, setMetric] = useState('qty');
  const [by, setBy] = useState('plant');
  const [f, setF] = useState({ plant: '', process: '', district: '' });
  const [urgentDays, setUrgentDays] = useState(90);
  const [drill, setDrill] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const { data: d, error } = useApi(`/api/dashboard/breakdown${qs({ by, ...f, urgentDays })}`, [tick]);
  if (error) return <div className="error">{error}</div>;
  if (!d) return <section className="panel">Loading…</section>;
  const amt = metric === 'jpy'; const val = (g) => (amt ? g.jpy : g.qty);
  const show = (n) => (amt ? jpy(n) : fmt(n));
  const open = (title, filters) => setDrill({ title, filters: { ...f, ...filters } });
  const chart = d.months.map((m) => ({ monthKey: m.monthKey, forecast: amt ? m.forecastJpy : m.forecastQty, ...Object.fromEntries(d.groups.map((g) => [g, m.groups[g] ? val(m.groups[g]) : 0])) }));
  const t = d.totals; const unassigned = d.byProcess.find((p) => p.name === 'Unassigned');
  const maxDist = Math.max(1, ...d.districts.map((x) => (amt ? x.orderJpy : x.orderQty)));
  const maxCust = Math.max(1, ...d.customers.map((x) => (amt ? x.orderJpy : x.orderQty)));
  const sel = (k, opts) => <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}><option value="">{opts.all}</option>{opts.list.map((x) => <option key={x} value={x}>{x}</option>)}</select>;

  return (
    <>
      <section className="panel">
        <h2>Orders and forecast — all months</h2>
        <div className="inline">
          <div className="tabs" style={{ margin: 0 }}>{[['qty', 'Quantity'], ['jpy', 'Amount (JPY)']].map(([k, l]) => <button key={k} className={metric === k ? 'on' : ''} onClick={() => setMetric(k)}>{l}</button>)}</div>
          <select value={by} onChange={(e) => setBy(e.target.value)} title="Split by">{BY.map(([k, l]) => <option key={k} value={k}>{`Split by: ${l}`}</option>)}</select>
          {sel('plant', { all: 'All plants', list: d.filters.plants })}
          {sel('process', { all: 'SMT + Assembly', list: d.filters.processes })}
          {sel('district', { all: 'All districts', list: d.filters.districts })}
          <label className="chk" title="Models without a lead time: an order placed this many days or fewer before its due date counts as urgent">Urgent if ordered ≤ <input type="number" min="1" max="720" style={{ width: 70 }} value={urgentDays} onChange={(e) => setUrgentDays(Number(e.target.value) || 90)} /> days ahead</label>
          <button className="ghost" onClick={() => setMapOpen(true)}>SMT / Assembly mapping</button>
        </div>
        {unassigned && by === 'process' && <p className="warn">{`${fmt(unassigned.orderQty)} pcs have no SMT / Assembly assignment yet. Open “SMT / Assembly mapping” and assign the product lines.`}</p>}
        <div className="grid kpis small">
          <section className="metric"><small>Order quantity</small><strong>{fmt(t.orderQty)}</strong><span className="sub">{`${fmt(t.orderLines)} lines`}</span></section>
          <section className="metric"><small>Order amount</small><strong>{jpyShort(t.orderJpy)}</strong><span className="sub">{jpy(t.orderJpy)}</span></section>
          <section className="metric"><small>Forecast quantity</small><strong>{fmt(t.forecastQty)}</strong><span className="sub">{t.forecastQty ? (t.forecastJpy ? `≈ ${jpyShort(t.forecastJpy)}` : '') : 'No forecast imported yet'}</span></section>
          <section className="metric"><small>Urgent orders</small><strong className={t.urgentQty ? 'neg' : ''}>{fmt(t.urgentQty)}</strong><span className="sub">{`${pct(t.orderQty ? t.urgentQty / t.orderQty : 0)} of quantity`}</span></section>
        </div>
        <div className="chart"><ResponsiveContainer width="100%" height={340}>
          <ComposedChart data={chart} onClick={(e) => e?.activeLabel && open(`Orders ${e.activeLabel}`, { month: e.activeLabel })} style={{ cursor: 'pointer' }}>
            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis tickFormatter={(v) => (amt ? jpyShort(v) : fmt(v))} width={72} /><Tooltip formatter={(v) => show(v)} /><Legend />
            {d.groups.map((g, i) => <Bar key={g} dataKey={g} stackId="o" fill={COLORS[i % COLORS.length]} name={g === 'Orders' ? 'Orders' : g} />)}
            <Line dataKey="forecast" stroke="#111827" strokeWidth={2} dot name={amt ? 'Forecast (estimated amount)' : 'Forecast'} />
          </ComposedChart></ResponsiveContainer></div>
        <p className="hint">Click a month to see every order line behind it. Forecast amount is the forecast quantity × the average price of that part (or customer) in the orders.{d.forecastNote ? ` ${d.forecastNote}.` : ''}</p>
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Plants and processes</h2>
          <table><thead><tr><th>Plant</th><th className="num">Quantity</th><th className="num">Amount</th><th className="num">Urgent</th></tr></thead>
            <tbody>{d.byPlant.map((p) => <tr key={p.name} className="clickable" onClick={rowOpen(() => open(`Plant ${p.name}`, { plant: p.name }))}><td data-no-i18n><b>{p.name}</b></td><td className="num">{fmt(p.orderQty)}</td><td className="num">{jpyShort(p.orderJpy)}</td><td className={`num ${p.urgentQty ? 'neg' : ''}`}>{fmt(p.urgentQty)}</td></tr>)}</tbody></table>
          <table style={{ marginTop: 12 }}><thead><tr><th>Process</th><th className="num">Quantity</th><th className="num">Amount</th><th className="num">Urgent</th></tr></thead>
            <tbody>{d.byProcess.map((p) => <tr key={p.name} className="clickable" onClick={rowOpen(() => open(`Process ${p.name}`, { process: p.name }))}><td><b>{p.name}</b></td><td className="num">{fmt(p.orderQty)}</td><td className="num">{jpyShort(p.orderJpy)}</td><td className={`num ${p.urgentQty ? 'neg' : ''}`}>{fmt(p.urgentQty)}</td></tr>)}</tbody></table>
        </section>
        <section className="panel">
          <h2>Shipping district (largest first)</h2>
          <div className="rank">{d.districts.map((x) => (
            <button key={x.district} className="rank-row" onClick={() => open(`District ${x.district}`, { district: x.district })}>
              <span data-no-i18n>{x.district}</span><span className="rank-bar"><i style={{ width: `${(100 * (amt ? x.orderJpy : x.orderQty)) / maxDist}%` }} /></span><b data-no-i18n>{amt ? jpyShort(x.orderJpy) : fmt(x.orderQty)}</b>
            </button>))}</div>
          {!d.districts.length && <p className="hint">No orders.</p>}
        </section>
      </div>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Customers by volume (largest first)</h2>
        <div className="scroll" style={{ maxHeight: 460, overflowY: 'auto' }}><table>
          <thead><tr><th>#</th><th>Customer</th><th>District</th><th className="num">Order qty</th><th>Share</th><th className="num">Amount</th><th className="num">Forecast</th><th className="num">Urgent</th></tr></thead>
          <tbody>{d.customers.map((c, i) => (
            <tr key={c.customerId} className="clickable" onClick={rowOpen(() => open(c.name, { customerId: c.customerId }))} title="Click for details">
              <td>{i + 1}</td><td data-no-i18n><b>{c.name}</b></td><td data-no-i18n>{c.district}</td><td className="num">{fmt(c.orderQty)}</td>
              <td><div className="bar-bg"><div className="bar-fg" style={{ width: `${(100 * (amt ? c.orderJpy : c.orderQty)) / maxCust}%` }} /></div></td>
              <td className="num">{jpyShort(c.orderJpy)}</td><td className="num">{fmt(c.forecastQty)}</td><td className={`num ${c.urgentQty ? 'neg' : ''}`}>{fmt(c.urgentQty)}{c.orderQty ? <small> ({pct(c.urgentShare)})</small> : ''}</td>
            </tr>))}</tbody></table></div>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Urgent vs. stable orders (customer × month)</h2>
        <p className="hint">{`Red = ordered closer to the due date than the model's standard lead time; green = placed with enough notice. ${fmt(t.ltBasisLines)} of ${fmt(t.orderLines)} lines are judged against a registered lead time, the rest by “ordered ≤ ${d.urgentDays} days before the due date”. Click a cell for the order lines.`}</p>
        <div className="legend"><span><i style={{ background: heatColor({ urgent: 0, stable: 1 }) }} />Stable</span><span><i style={{ background: heatColor({ urgent: 1, stable: 1 }) }} />Mixed</span><span><i style={{ background: heatColor({ urgent: 1, stable: 0 }) }} />Urgent</span></div>
        <div className="scroll" style={{ maxHeight: 520, overflow: 'auto' }}><table className="heat">
          <thead><tr><th>Customer</th><th className="num">Total</th><th className="num">Urgent</th>{d.heat.months.map((m) => <th key={m} className="num">{m}</th>)}</tr></thead>
          <tbody>{d.heat.rows.map((r) => (
            <tr key={r.customerId}>
              <td data-no-i18n className="clickable" onClick={() => open(r.name, { customerId: r.customerId })}><b>{r.name}</b></td><td className="num">{fmt(r.total)}</td><td className={`num ${r.urgentQty ? 'neg' : ''}`}>{fmt(r.urgentQty)}</td>
              {r.cells.map((c, i) => (c.urgent + c.stable
                ? <td key={i} className="num clickable" style={{ background: heatColor(c) }} onClick={() => open(`${r.name} ${d.heat.months[i]}`, { customerId: r.customerId, month: d.heat.months[i] })} title={`${fmt(c.urgent)} urgent / ${fmt(c.stable)} stable`}>{fmt(c.urgent + c.stable)}{c.urgent ? <small className="neg"> ⚑{fmt(c.urgent)}</small> : ''}</td>
                : <td key={i} className="num">—</td>))}
            </tr>))}</tbody></table></div>
        {!d.heat.rows.length && <p className="hint">No orders to classify.</p>}
      </section>

      {drill && <DrillDown title={drill.title} filters={drill.filters} urgentDays={urgentDays} onClose={() => setDrill(null)} />}
      {mapOpen && <ProcessMap onClose={() => setMapOpen(false)} onSaved={() => setTick((n) => n + 1)} />}
    </>
  );
}
