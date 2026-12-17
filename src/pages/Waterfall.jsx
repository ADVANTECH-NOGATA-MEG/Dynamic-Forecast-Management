import React, { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useBaseline } from '../lib/baseline.js';
import { apiFetch, deleteForecastData } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { fmt, qs, useApi, useLookups } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';

const COLOR = { total: '#475569', up: '#16a34a', down: '#dc2626' };

export default function Waterfall() {
  const { customerName } = useLookups();
  const [tick, setTick] = useState(0);
  const [baseline, setBaseline] = useBaseline();
  const versions = useApi('/api/versions', [tick]);
  const [f, setF] = useState({ from: '', to: 'live', by: 'customer', month: '' });
  const [save, setSave] = useState({ name: '', note: '' });
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const ready = f.from !== '';
  const wf = useApi(ready ? `/api/waterfall${qs(f)}` : null, [tick]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const list = versions.data || [];
  const nameOf = (ref) => (ref === 'live' ? 'Live forecast' : list.find((v) => String(v.id) === String(ref))?.name || ref);

  const run = async (fn, ok) => { setMsg({ error: '', notice: '' }); try { await fn(); setMsg({ error: '', notice: ok }); setTick((t) => t + 1); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  const snapshot = (e) => { e.preventDefault(); run(async () => { await apiFetch('/api/versions', { method: 'POST', body: JSON.stringify(save) }); setSave({ name: '', note: '' }); }, 'Version saved'); };
  const remove = (v) => window.confirm(`Delete version "${v.name}"?`) && run(() => deleteForecastData(`/api/versions/${v.id}`), 'Version deleted');

  const d = ready && wf.data?.bars ? wf.data : null;
  const refs = ready ? [...new Set([f.from, f.to])].join(',') : '';
  const tl = useApi(ready ? `/api/compare/timeline?versions=${refs}` : null);
  const LINES = ['#94a3b8', '#315ee7', '#14b8a6', '#f59e0b'];
  return (
    <section className="panel">
      <h2>Forecast versions & waterfall</h2>
      <Notice error={msg.error || versions.error || wf.error} notice={msg.notice} />
      <form className="inline" onSubmit={snapshot}>
        <input placeholder="New version name (e.g. 2026-W03 baseline)" value={save.name} onChange={(e) => setSave({ ...save, name: e.target.value })} required />
        <input placeholder="Note (optional)" value={save.note} onChange={(e) => setSave({ ...save, note: e.target.value })} />
        <button>Save current forecast as version</button>
      </form>

      <h3>Compare</h3>
      <div className="inline">
        <select value={f.from} onChange={set('from')}><option value="">From version…</option>{list.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}<option value="live">Live forecast</option></select>
        <span className="arrow">→</span>
        <select value={f.to} onChange={set('to')}><option value="live">Live forecast</option>{list.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
        <select value={f.by} onChange={set('by')}><option value="customer">Break down by customer</option><option value="part">by part</option><option value="month">by month</option></select>
        <input placeholder="Month filter (YYYY-MM)" value={f.month} onChange={set('month')} />
      </div>
      {!ready && <p className="hint">Pick a starting version to see how the forecast changed. {list.length < 1 && 'Save a version first, edit the forecast, then compare.'}</p>}
      {d && (
        <>
          <div className="grid kpis">
            <div className="metric"><small>{nameOf(f.from)}</small><strong>{fmt(d.start)}</strong></div>
            <div className="metric"><small>{nameOf(f.to)}</small><strong>{fmt(d.end)}</strong></div>
            <div className="metric"><small>Change</small><strong className={d.change < 0 ? 'neg' : d.change > 0 ? 'pos' : ''}>{d.change > 0 ? '+' : ''}{fmt(d.change)}</strong></div>
          </div>
          {d.bars.length > 2 ? (
            <div className="chart"><ResponsiveContainer width="100%" height={340}>
              <BarChart data={d.bars} margin={{ top: 20 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" interval={0} angle={-25} textAnchor="end" height={70} /><YAxis domain={[Math.max(0, Math.floor(Math.min(...d.bars.filter((b) => b.kind !== 'total').map((b) => b.base), d.start, d.end) * 0.9)), 'auto']} allowDataOverflow />
                <Tooltip formatter={(v, n, p) => (n === 'base' ? null : [p.payload.delta != null ? `${p.payload.delta > 0 ? '+' : ''}${fmt(p.payload.delta)}` : fmt(v), p.payload.label])} />
                <Bar dataKey="base" stackId="w" fill="transparent" isAnimationActive={false} />
                <Bar dataKey="value" stackId="w" isAnimationActive={false}>
                  {d.bars.map((b, i) => <Cell key={i} fill={COLOR[b.kind]} />)}
                  <LabelList dataKey="value" position="top" formatter={fmt} />
                </Bar>
              </BarChart>
            </ResponsiveContainer></div>
          ) : <p className="hint">No difference between these two versions.</p>}
          {tl.data?.data.length > 0 && (
            <div className="chart"><h3>Monthly trend per version</h3><ResponsiveContainer width="100%" height={260}>
              <LineChart data={tl.data.data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
                {tl.data.series.map((x, i) => <Line key={x.ref} dataKey={x.name} stroke={LINES[i % LINES.length]} strokeWidth={x.ref === 'live' ? 3 : 2} dot={false} isAnimationActive={false} />)}
              </LineChart></ResponsiveContainer></div>
          )}
          {d.cells.length > 0 && (
            <>
              <div className="inline"><h3>Changed cells</h3>
                <button className="ghost" onClick={() => downloadCsv('forecast-changes.csv', ['Customer', 'Part', 'Month', 'Before', 'After', 'Delta'], d.cells.map((c) => [customerName(c.customerId), c.partNo, c.monthKey, c.before, c.after, c.delta]))}>Export CSV</button></div>
              <div className="scroll"><table><thead><tr><th>Customer</th><th>Part</th><th>Month</th><th className="num">Before</th><th className="num">After</th><th className="num">Δ</th></tr></thead>
                <tbody>{d.cells.slice(0, 300).map((c) => <tr key={`${c.customerId}|${c.partNo}|${c.monthKey}`}><td>{customerName(c.customerId)}</td><td>{c.partNo}</td><td>{c.monthKey}</td><td className="num">{fmt(c.before)}</td><td className="num">{fmt(c.after)}</td><td className={`num ${c.delta < 0 ? 'neg' : 'pos'}`}>{c.delta > 0 ? '+' : ''}{fmt(c.delta)}</td></tr>)}</tbody></table></div>
            </>
          )}
        </>
      )}

      <h3>Saved versions</h3>
      <table><thead><tr><th>Name</th><th>Note</th><th className="num">Total qty</th><th>Created</th><th /></tr></thead>
        <tbody>{list.map((v) => <tr key={v.id}><td>{v.name}</td><td>{v.note || '-'}</td><td className="num">{fmt(v.totalQty)}</td><td>{v.createdAt} · {v.createdBy}</td>
          <td className="actions"><button className="ghost" onClick={() => setF({ ...f, from: String(v.id), to: 'live' })}>Compare to live</button><button className={String(v.id) === baseline ? '' : 'ghost'} onClick={() => setBaseline(String(v.id) === baseline ? '' : v.id)}>{String(v.id) === baseline ? '★ Dashboard baseline' : 'Pin as baseline'}</button><button className="danger" onClick={() => remove(v)}>Delete</button></td></tr>)}</tbody></table>
      {!list.length && <p className="hint">No versions yet.</p>}
    </section>
  );
}
