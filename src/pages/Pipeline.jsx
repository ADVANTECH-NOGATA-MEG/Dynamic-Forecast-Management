import React, { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { rowOpen } from '../lib/rowOpen.js';
import { OpportunityDetail } from '../components/Details.jsx';
import { fmt, pct, useApi, useLookups } from '../lib/hooks.js';

const CAT_COLOR = { Closed: '#16a34a', Commit: '#315ee7', 'Best Case': '#14b8a6', Pipeline: '#a5b4fc' };
const ymNow = () => new Date().toISOString().slice(0, 7);

export default function Pipeline() {
  const { customers, products } = useLookups();
  const [tick, setTick] = useState(0); // refresh after our own writes; live events also refetch
  const sum = useApi('/api/pipeline/summary', [tick]);
  const opps = useApi('/api/opportunities', [tick]);
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [view, setView] = useState('board');
  const [sel, setSel] = useState(null);
  const blank = { customerId: '', name: '', partNo: '', monthKey: ymNow(), qty: '', stage: 'Prospecting' };
  const [form, setForm] = useState(blank);
  const act = async (fn, ok) => { setMsg({ error: '', notice: '' }); try { await fn(); setTick((t) => t + 1); if (ok) setMsg({ error: '', notice: ok }); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  const put = (o, patch) => act(() => apiFetch(`/api/opportunities/${o.id}`, { method: 'PUT', body: JSON.stringify(patch) }));
  const add = (e) => { e.preventDefault(); act(async () => { await apiFetch('/api/opportunities', { method: 'POST', body: JSON.stringify({ ...form, customerId: Number(form.customerId), qty: Number(form.qty), partNo: form.partNo || null }) }); setForm({ ...blank, customerId: form.customerId }); }, 'Opportunity added'); };

  const s = sum.data; const list = opps.data || [];
  if (sum.error || opps.error) return <div className="error">{sum.error || opps.error}</div>;
  if (!s) return <section className="panel">Loading…</section>;
  const k = s.kpis; const stages = s.stages;
  const live = list.filter((o) => !o.convertedAt || o.stage !== 'Closed Won'); // converted wins already sit in the forecast

  const Card = ({ o }) => (
    <div className={`opp clickable cat-${o.category?.replace(' ', '')}`} onClick={rowOpen(() => setSel(o))} title="Click for details">
      <b>{o.name}</b><div className="hint">{o.customerName}{o.partNo ? ` · ${o.partNo}` : ''}</div>
      <div className="opp-row"><span>{fmt(o.qty)} pcs · {o.monthKey}</span><span title="probability × quantity"><b>{fmt(o.weightedQty)}</b> weighted</span></div>
      <div className="opp-row">
        <select value={o.stage} onChange={(e) => put(o, { stage: e.target.value })}>{stages.map((st) => <option key={st.name}>{st.name}</option>)}</select>
        <input className="cell" type="number" min="0" max="100" key={`${o.id}-${o.probability}`} defaultValue={o.probability} title="Probability %" onBlur={(e) => Number(e.target.value) !== o.probability && put(o, { probability: Number(e.target.value) })} />%
      </div>
      {o.stage === 'Closed Won' && (o.convertedAt ? <span className="badge v-ok">In forecast</span> : <button disabled={!o.partNo} title={o.partNo ? '' : 'Set a part number first'} onClick={() => act(() => apiFetch(`/api/opportunities/${o.id}/convert`, { method: 'POST' }), 'Added to forecast')}>Add to forecast</button>)}
      <button className="ghost" onClick={() => window.confirm(`Delete "${o.name}"?`) && act(() => apiFetch(`/api/opportunities/${o.id}`, { method: 'DELETE' }))}>✕</button>
    </div>
  );

  return (
    <>
      <section className="panel">
        <h2>Pipeline & weighted forecast</h2>
        <Notice error={msg.error} notice={msg.notice} />
        <div className="grid kpis">
          <div className="metric"><small>Open pipeline</small><strong>{fmt(k.openQty)}</strong><span className="sub">{k.openCount} opportunities</span></div>
          <div className="metric"><small>Weighted pipeline</small><strong>{fmt(k.weightedQty)}</strong><span className="sub">probability × qty</span></div>
          <div className="metric"><small>Commit</small><strong>{fmt(k.commitQty)}</strong><span className="sub">Negotiation stage</span></div>
          <div className="metric"><small>Best case</small><strong>{fmt(k.bestCaseQty)}</strong><span className="sub">Proposal stage</span></div>
          <div className="metric"><small>Won (not yet in forecast)</small><strong className="pos">{fmt(k.wonQty)}</strong><span className="sub">Win rate {pct(k.winRate)}</span></div>
        </div>
        <form className="inline" onSubmit={add} style={{ marginTop: 16 }}>
          <input placeholder="Opportunity name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <select value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required><option value="">Customer…</option>{customers.filter((c) => !c.isDeleted).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={form.partNo} onChange={(e) => setForm({ ...form, partNo: e.target.value })}><option value="">Part (optional)</option>{products.map((p) => <option key={p.id}>{p.partNo}</option>)}</select>
          <input style={{ width: 110 }} placeholder="YYYY-MM" value={form.monthKey} onChange={(e) => setForm({ ...form, monthKey: e.target.value })} required />
          <input style={{ width: 100 }} type="number" min="0" placeholder="Qty" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} required />
          <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>{stages.map((st) => <option key={st.name}>{st.name}</option>)}</select>
          <button>Add</button>
        </form>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Forecast vs. weighted pipeline by month</h2>
        <div className="chart"><ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={s.months}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
            {Object.keys(CAT_COLOR).map((c) => <Bar key={c} dataKey={c} stackId="p" fill={CAT_COLOR[c]} name={c} isAnimationActive={false} />)}
            <Line dataKey="forecast" stroke="#f59e0b" strokeWidth={2} name="Customer forecast" dot={false} isAnimationActive={false} />
          </ComposedChart></ResponsiveContainer></div>
        <p className="hint">Bars are probability-weighted quantity by category and expected month. The line is the current customer forecast (opportunities that were added to forecast are not counted twice).</p>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="tabs"><button className={view === 'board' ? 'on' : ''} onClick={() => setView('board')}>Board</button><button className={view === 'table' ? 'on' : ''} onClick={() => setView('table')}>Table</button></div>
        {view === 'board' ? (
          <div className="board">{stages.map((st) => {
            const col = live.filter((o) => o.stage === st.name); const st2 = s.stages.find((x) => x.name === st.name);
            return (
              <div key={st.name} className="col"><h4>{st.name} <small>{st.probability}%</small></h4><div className="hint">{col.length} · {fmt(st2?.qty || 0)} pcs · {fmt(st2?.weightedQty || 0)} wtd</div>
                {col.map((o) => <Card key={o.id} o={o} />)}</div>);
          })}</div>
        ) : (
          <div className="scroll"><table><thead><tr><th>Name</th><th>Customer</th><th>Part</th><th>Month</th><th className="num">Qty</th><th>Stage</th><th className="num">Prob.</th><th className="num">Weighted</th><th>Category</th></tr></thead>
            <tbody>{live.map((o) => <tr key={o.id} className="clickable" onClick={rowOpen(() => setSel(o))} title="Click for details"><td>{o.name}</td><td>{o.customerName}</td><td>{o.partNo || '—'}</td><td>{o.monthKey}</td><td className="num">{fmt(o.qty)}</td><td>{o.stage}</td><td className="num">{o.probability}%</td><td className="num">{fmt(o.weightedQty)}</td><td>{o.category}</td></tr>)}</tbody></table></div>
        )}
        {!live.length && <p className="hint">No opportunities yet. Add one above.</p>}
      </section>
      {sel && <OpportunityDetail opp={sel} stages={stages} onClose={() => setSel(null)} onChanged={() => setTick((t) => t + 1)} />}
    </>
  );
}
