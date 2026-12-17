import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import CsvImport from '../components/CsvImport.jsx';
import { Notice } from '../components/ui.jsx';
import { fmt, qs, useApi } from '../lib/hooks.js';
import { LT_ALIASES, downloadCsv } from '../lib/csv.js';

const todayStr = () => new Date().toISOString().slice(0, 10);
const LABEL = { short: 'Short notice', tight: 'Tight', ok: 'OK', 'no-date': 'No date' };
const Verdict = ({ v, days }) => <span className={`badge v-${v}`}>{LABEL[v]}{v === 'short' && days ? ` −${days}d` : ''}</span>;

function OrdersTab({ useStock }) {
  const [filter, setFilter] = useState('');
  const { data, error } = useApi(`/api/lead-times/orders${qs({ useStock: useStock ? '' : '0', verdict: filter, limit: 300 })}`);
  if (error) return <div className="error">{error}</div>;
  if (!data) return 'Loading…';
  const s = data.summary; const rows = data.orders;
  const tile = (key, title, value, tone) => <button key={key} type="button" className={`metric tile ${filter === key ? 'on' : ''}`} onClick={() => setFilter(filter === key ? '' : key)}><small>{title}</small><strong className={tone}>{value}</strong></button>;
  return (
    <>
      <div className="grid kpis">
        {tile('short', 'Short-notice orders', s.short, s.short ? 'neg' : '')}{tile('tight', 'Tight (≤ 3 days spare)', s.tight)}{tile('ok', 'Achievable', s.ok, 'pos')}{tile('no-date', 'Missing dates', s.noDate)}
      </div>
      <p className="hint">Open orders only. Earliest ship date = order date (or today if missing) + longest material chain + production LT + shipping LT. Click a tile to filter.</p>
      <div className="inline"><button className="ghost" disabled={!rows.length} onClick={() => downloadCsv('lt-order-check.csv', ['Order', 'Customer', 'Part', 'Qty', 'Order date', 'Requested', 'Earliest ship', 'Required LT', 'Slack days', 'Verdict', 'Bottleneck'], rows.map((o) => [o.orderNo, o.customerName, o.partNo, o.qty, o.base, o.requestedDate || '', o.earliest, o.requiredDays, o.slackDays ?? '', o.verdict, o.bottleneck || '']))}>Export CSV</button></div>
      <div className="scroll"><table>
        <thead><tr><th>Order</th><th>Customer</th><th>Part</th><th className="num">Qty</th><th>Ordered</th><th>Requested</th><th>Earliest ship</th><th className="num">Needs (days)</th><th className="num">Spare</th><th>Verdict</th><th>Bottleneck</th></tr></thead>
        <tbody>{rows.slice(0, 300).map((o) => (
          <tr key={o.id} className={o.verdict === 'short' ? 'row-short' : ''}>
            <td>{o.orderNo}</td><td>{o.customerName}</td><td>{o.partNo}</td><td className="num">{fmt(o.qty)}</td><td>{o.base}{o.orderDate ? '' : '*'}</td><td>{o.requestedDate || '—'}</td><td>{o.earliest}</td>
            <td className="num" title={`material ${o.materialDays} + production ${o.productionDays} + shipping ${o.shipDays}`}>{o.requiredDays}</td>
            <td className={`num ${o.slackDays < 0 ? 'neg' : ''}`}>{o.slackDays ?? '—'}</td><td><Verdict v={o.verdict} days={o.shortByDays} /></td>
            <td className="hint">{o.bottleneck ? `${o.bottleneck} (${o.bottleneckDays}d)` : '—'}{o.missing ? ` · ${o.missing} part(s) without LT` : ''}</td>
          </tr>))}</tbody>
      </table>{!rows.length && <p className="hint">No orders to show.</p>}<p className="hint">* order date missing, today is used.{data.matching > data.shown ? ` Showing the first ${data.shown} of ${data.matching} (most urgent first).` : ''}</p></div>
    </>
  );
}

function QuoteTab({ useStock }) {
  const { data: parts } = useApi('/api/lead-times');
  const [f, setF] = useState({ partNo: '', qty: 100, orderDate: todayStr(), requestedDate: '' });
  const [res, setRes] = useState(null); const [err, setErr] = useState('');
  const models = (parts || []).filter((p) => p.kind === 'model' || p.kind === 'sub-assembly');
  const run = async (e) => {
    e.preventDefault(); setErr('');
    try { setRes(await apiFetch(`/api/lead-times/check${qs({ ...f, useStock: useStock ? '' : '0' })}`)); } catch (x) { setErr(x.message); setRes(null); }
  };
  return (
    <>
      <p className="hint">Before accepting a rush order, enter the model, quantity and the date the customer wants.</p>
      <form className="inline" onSubmit={run}>
        <select value={f.partNo} onChange={(e) => setF({ ...f, partNo: e.target.value })} required><option value="">Model…</option>{models.map((p) => <option key={p.partNo}>{p.partNo}</option>)}</select>
        <input type="number" min="1" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} title="Quantity" />
        <label className="chk">Order date <input type="date" value={f.orderDate} onChange={(e) => setF({ ...f, orderDate: e.target.value })} /></label>
        <label className="chk">Customer wants <input type="date" value={f.requestedDate} onChange={(e) => setF({ ...f, requestedDate: e.target.value })} required /></label>
        <button>Check</button>
      </form>
      {err && <div className="error">{err}</div>}
      {res && (
        <div className={`panel verdict-card v-card-${res.verdict}`}>
          <h3><Verdict v={res.verdict} days={res.slackDays < 0 ? -res.slackDays : 0} /> Earliest ship date: <b>{res.earliest}</b> (requested {res.requestedDate || '—'})</h3>
          <p>Total {res.totalDays} days = material chain {res.materialDays} + production {res.productionDays} + shipping {res.shipDays}.
            {res.verdict === 'short' && <> Needs <b>{-res.slackDays}</b> more day(s) — quote the earliest date, or expedite {res.bottleneck?.partNo || 'the bottleneck'}.</>}
            {res.verdict === 'tight' && <> Only {res.slackDays} day(s) of margin.</>}</p>
          <p className="hint">Critical path: {res.criticalPath.map((p) => `${p.partNo} (${p.days}d${p.inStock ? ', in stock' : ''})`).join(' → ')}</p>
          {res.missing.length > 0 && <p className="warn">No LT set for: {res.missing.join(', ')} (counted as 0 days)</p>}
        </div>
      )}
    </>
  );
}

function PartsTab({ useStock, onChanged }) {
  const { data, error } = useApi(`/api/lead-times${qs({ useStock: useStock ? '' : '0' })}`);
  const [bulk, setBulk] = useState({ line: '', ltDays: 30, shipDays: 3, overwrite: false });
  const [kind, setKind] = useState(''); const [q, setQ] = useState(''); const [msg, setMsg] = useState({ error: '', notice: '' });
  const save = async (p, patch) => {
    setMsg({ error: '', notice: '' });
    try { await apiFetch('/api/lead-times', { method: 'PUT', body: JSON.stringify({ partNo: p.partNo, ltDays: p.ltDays ?? 0, shipDays: p.shipDays, ...patch }) }); onChanged?.(); } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };
  if (error) return <div className="error">{error}</div>;
  if (!data) return 'Loading…';
  const applyBulk = async () => {
    setMsg({ error: '', notice: '' });
    try { const r = await apiFetch('/api/lead-times/bulk', { method: 'PUT', body: JSON.stringify({ ...bulk, ltDays: Number(bulk.ltDays), shipDays: Number(bulk.shipDays) }) }); setMsg({ error: '', notice: `${r.set} of ${r.models} models updated` }); onChanged?.(); } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };
  const rows = data.filter((p) => (!kind || p.kind === kind) && (!q || p.partNo.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.orderQty - a.orderQty || a.partNo.localeCompare(b.partNo));
  const lines = [...new Set(data.filter((p) => p.kind === 'model' && p.prodLine).map((p) => p.prodLine))].sort();
  const missingModels = data.filter((p) => p.kind === 'model' && p.ltDays == null).length;
  const cell = (p, key) => <input className="cell" type="number" min="0" key={`${p.partNo}-${key}-${p[key] ?? ''}`} defaultValue={p[key] ?? ''} placeholder="—" onBlur={(e) => e.target.value !== String(p[key] ?? '') && e.target.value !== '' && save(p, { [key]: Number(e.target.value) })} />;
  return (
    <>
      <Notice error={msg.error} notice={msg.notice} />
      <div className="bulk-lt">
        <b>Set the production time of models</b>
        <p className="hint">{missingModels ? `${missingModels} models have no lead time yet. Set one per model in the table below, or give a whole product line the same time here.` : 'Every model has a lead time. Change one in the table below, or reset a whole product line here.'}</p>
        <div className="inline">
          <select value={bulk.line} onChange={(e) => setBulk({ ...bulk, line: e.target.value })}><option value="">All models</option>{lines.map((l) => <option key={l} value={l}>{l}</option>)}</select>
          <label className="chk">Production LT (days) <input type="number" min="0" className="cell" value={bulk.ltDays} onChange={(e) => setBulk({ ...bulk, ltDays: e.target.value })} /></label>
          <label className="chk">Shipping (days) <input type="number" min="0" className="cell" value={bulk.shipDays} onChange={(e) => setBulk({ ...bulk, shipDays: e.target.value })} /></label>
          <label className="chk"><input type="checkbox" checked={bulk.overwrite} onChange={(e) => setBulk({ ...bulk, overwrite: e.target.checked })} /> Also replace existing values</label>
          <button onClick={applyBulk}>Apply to models</button>
        </div>
      </div>
      <CsvImport endpoint="/api/lead-times/import" aliases={LT_ALIASES} required={['partNo', 'ltDays']} label="Import lead times (CSV)" example="partNo, ltDays, shipDays, note"
        onDone={(r) => { setMsg({ error: '', notice: `Imported ${r.imported}, rejected ${r.rejected}` }); onChanged?.(); }} onError={(e) => setMsg({ error: e, notice: '' })} />
      <div className="inline">
        <input placeholder="Search part" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All parts</option><option value="model">Models (finished goods)</option><option value="sub-assembly">Sub-assemblies</option><option value="material">Materials</option></select>
        <button className="ghost" onClick={() => downloadCsv('lead-times.csv', ['Part', 'Type', 'LT days', 'Ship days', 'Total LT'], rows.map((p) => [p.partNo, p.kind, p.ltDays ?? '', p.shipDays, p.total?.totalDays ?? '']))}>Export CSV</button>
      </div>
      <p className="hint">Material = purchase LT. Model / sub-assembly = its own production LT. Shipping days apply to models. Total LT is recalculated from the BOM (materials in stock count as 0).</p>
      <div className="scroll"><table>
        <thead><tr><th>Part</th><th>Type</th><th>Line</th><th className="num">Ordered qty</th><th className="num">LT (days)</th><th className="num">Ship (days)</th><th className="num">On hand</th><th className="num">Total LT</th><th>Bottleneck</th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.partNo}><td>{p.partNo}</td><td><span className="badge">{p.kind}</span></td><td data-no-i18n>{p.prodLine || '—'}</td><td className="num">{fmt(p.orderQty)}</td><td className="num">{cell(p, 'ltDays')}</td>
            <td className="num">{p.kind === 'model' || p.kind === 'sub-assembly' ? cell(p, 'shipDays') : '—'}</td><td className="num">{p.onHand != null ? fmt(p.onHand) : '—'}</td>
            <td className="num">{p.total ? <b>{p.total.totalDays}</b> : '—'}</td>
            <td className="hint" title={p.total?.criticalPath.join(' → ')}>{p.total?.bottleneck ? `${p.total.bottleneck.partNo} (${p.total.bottleneck.days}d)` : ''}{p.total?.missing.length ? ` · ${p.total.missing.length} without LT` : ''}</td></tr>))}</tbody>
      </table>{!rows.length && <p className="hint">No parts.</p>}</div>
    </>
  );
}

export default function LeadTime() {
  const [tab, setTab] = useState('parts'); const [useStock, setUseStock] = useState(true); const [tick, setTick] = useState(0);
  const T = (id, label) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{label}</button>;
  return (
    <section className="panel">
      <h2>Lead time & short-order check</h2>
      <div className="tabs">{T('parts', 'Lead times')}{T('orders', 'Open orders')}{T('quote', 'Quote check')}
        <label className="chk" style={{ marginLeft: 'auto' }}><input type="checkbox" checked={useStock} onChange={(e) => setUseStock(e.target.checked)} /> Count on-hand stock as 0-day material</label></div>
      {tab === 'orders' && <OrdersTab key={tick} useStock={useStock} />}
      {tab === 'quote' && <QuoteTab key={tick} useStock={useStock} />}
      {tab === 'parts' && <PartsTab useStock={useStock} onChanged={() => setTick((t) => t + 1)} />}
    </section>
  );
}
