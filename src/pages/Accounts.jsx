import React, { useState } from 'react';
import { rowOpen } from '../lib/rowOpen.js';
import { ActivityDetail } from '../components/Details.jsx';
import { Area, Bar, CartesianGrid, ComposedChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { fmt, pct, useApi, useLookups } from '../lib/hooks.js';

const TYPES = ['Note', 'Call', 'Email', 'Meeting', 'Task'];
const ICON = { Note: '📝', Call: '📞', Email: '✉️', Meeting: '👥', Task: '✅' };
const today = () => new Date().toISOString().slice(0, 10);

export default function Accounts() {
  const { customers } = useLookups();
  const [id, setId] = useState(() => localStorage.getItem('df_account') || '');
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [form, setForm] = useState({ type: 'Task', subject: '', dueDate: '', notes: '' });
  const [tick, setTick] = useState(0);
  const [selAct, setSelAct] = useState(null);
  const active = customers.filter((c) => !c.isDeleted);
  const sel = id || String(active[0]?.id || '');
  const { data: d, error } = useApi(sel ? `/api/customers/${sel}/360` : null, [sel, tick]);
  const pick = (v) => { setId(v); localStorage.setItem('df_account', v); };
  const act = async (fn) => { setMsg({ error: '', notice: '' }); try { await fn(); setTick((t) => t + 1); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  const add = (e) => { e.preventDefault(); act(async () => { await apiFetch('/api/activities', { method: 'POST', body: JSON.stringify({ ...form, customerId: Number(sel), dueDate: form.dueDate || null }) }); setForm({ ...form, subject: '', notes: '', dueDate: '' }); }); };

  return (
    <>
      <section className="panel">
        <div className="inline" style={{ marginBottom: 0 }}>
          <b>Account</b>
          <select value={sel} onChange={(e) => pick(e.target.value)}>{active.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          {d && <span className="hint">{d.customer.code} · {d.customer.region}</span>}
        </div>
        {d && Object.keys(d.customer.meta || {}).length > 0 && <dl className="kv meta-grid">{Object.entries(d.customer.meta).map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd data-no-i18n>{String(v)}</dd></React.Fragment>)}</dl>}
      </section>
      <Notice error={msg.error || error} notice={msg.notice} />
      {!d ? <section className="panel">{sel ? 'Loading…' : 'No customers yet.'}</section> : (
        <>
          <div className="grid kpis" style={{ marginTop: 16 }}>
            <div className="metric"><small>Forecast</small><strong>{fmt(d.kpis.forecast)}</strong></div>
            <div className="metric"><small>Orders</small><strong>{fmt(d.kpis.orders)}</strong><span className="sub">Coverage {pct(d.kpis.coverage)}</span></div>
            <div className="metric"><small>Open demand</small><strong className={d.kpis.openGap ? 'neg' : ''}>{fmt(d.kpis.openGap)}</strong></div>
            <div className="metric"><small>Open orders</small><strong>{d.kpis.openOrders}</strong><span className="sub">{d.kpis.shortOrders} short-notice</span></div>
            <div className="metric"><small>Weighted pipeline</small><strong>{fmt(d.weightedPipeline)}</strong><span className="sub">{d.opportunities.filter((o) => !o.stage.startsWith('Closed')).length} open opportunities</span></div>
            <div className="metric"><small>Overdue tasks</small><strong className={d.kpis.overdueTasks ? 'neg' : ''}>{d.kpis.overdueTasks}</strong></div>
          </div>
          <div className="two-col">
            <section className="panel"><h2>Forecast vs. orders</h2>
              <div className="chart"><ResponsiveContainer width="100%" height={240}><ComposedChart data={d.months}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="monthKey" /><YAxis /><Tooltip /><Legend />
                <Area dataKey="forecast" fill="#dbe6ff" stroke="#9db7f5" name="Forecast" /><Bar dataKey="orders" fill="#315ee7" name="Orders" /></ComposedChart></ResponsiveContainer></div>
            </section>
            <section className="panel"><h2>Top parts</h2>
              <table><thead><tr><th>Part</th><th className="num">Forecast</th><th className="num">Orders</th><th className="num">Open</th></tr></thead>
                <tbody>{d.parts.map((p) => <tr key={p.partNo}><td>{p.partNo}</td><td className="num">{fmt(p.forecast)}</td><td className="num">{fmt(p.orders)}</td><td className="num">{fmt(p.gap)}</td></tr>)}</tbody></table>
            </section>
          </div>
          <div className="two-col">
            <section className="panel"><h2>Open orders vs. lead time</h2>
              {d.openOrders.length ? <table><thead><tr><th>Order</th><th>Part</th><th>Requested</th><th>Earliest</th><th>Status</th></tr></thead>
                <tbody>{d.openOrders.map((o) => <tr key={o.id} className={o.verdict === 'short' ? 'row-short' : ''}><td>{o.orderNo}</td><td>{o.partNo}</td><td>{o.requestedDate || '—'}</td><td>{o.earliest}</td><td><span className={`badge v-${o.verdict}`}>{o.verdict === 'short' ? `Short −${-o.slackDays}d` : o.verdict}</span></td></tr>)}</tbody></table> : <p className="hint">No open orders.</p>}
            </section>
            <section className="panel"><h2>Opportunities</h2>
              {d.opportunities.length ? <table><thead><tr><th>Name</th><th>Month</th><th className="num">Qty</th><th>Stage</th><th className="num">Weighted</th></tr></thead>
                <tbody>{d.opportunities.map((o) => <tr key={o.id}><td>{o.name}</td><td>{o.monthKey}</td><td className="num">{fmt(o.qty)}</td><td>{o.stage} · {o.probability}%</td><td className="num">{fmt(o.weightedQty)}</td></tr>)}</tbody></table> : <p className="hint">No opportunities for this customer. Add them on the Pipeline page.</p>}
            </section>
            <section className="panel"><h2>Activities & tasks</h2>
              <form onSubmit={add}>
                <div className="inline"><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                  <input style={{ flex: 1 }} placeholder="Subject (e.g. Confirm Q3 forecast)" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
                  <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} title="Due date" /><button>Add</button></div>
                <input style={{ width: '100%' }} placeholder="Notes (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </form>
              <ul className="acts">{d.activities.map((a) => {
                const late = a.status === 'Open' && a.dueDate && a.dueDate < today();
                return (
                  <li key={a.id} className={`clickable ${a.status === 'Done' ? 'done' : ''}`} onClick={rowOpen(() => setSelAct(a))} title="Click for details">
                    <input type="checkbox" checked={a.status === 'Done'} onChange={(e) => act(() => apiFetch(`/api/activities/${a.id}`, { method: 'PUT', body: JSON.stringify({ status: e.target.checked ? 'Done' : 'Open' }) }))} />
                    <div><b>{ICON[a.type]} {a.subject}</b>{a.notes && <div className="hint">{a.notes}</div>}<div className="hint">{a.owner}{a.dueDate && <> · due <span className={late ? 'neg' : ''}>{a.dueDate}{late ? ' (overdue)' : ''}</span></>}</div></div>
                    <button className="ghost" onClick={() => act(() => apiFetch(`/api/activities/${a.id}`, { method: 'DELETE' }))}>✕</button>
                  </li>);
              })}</ul>
              {!d.activities.length && <p className="hint">No activities yet. Log calls, meetings and follow-up tasks for this customer.</p>}
            </section>
          </div>
        </>
      )}
      {selAct && <ActivityDetail act={{ ...selAct, customerName: d?.customer?.name }} onClose={() => setSelAct(null)} onChanged={() => setTick((t) => t + 1)} />}
    </>
  );
}
