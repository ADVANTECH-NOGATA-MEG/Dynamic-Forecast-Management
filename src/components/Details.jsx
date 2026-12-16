import React, { useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';
import Drawer from './Drawer.jsx';
import { Notice } from './ui.jsx';
import { fmt } from '../lib/hooks.js';
import { usePermissions } from '../lib/permissions.js';

const Field = ({ label, children }) => <label className="field">{label}{children}</label>;
const Rows = ({ rows }) => <dl className="kv">{rows.map(([k, v]) => <React.Fragment key={k}><dt>{k}</dt><dd>{v ?? '—'}</dd></React.Fragment>)}</dl>;

function useSaver(onChanged, onClose) {
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const run = async (fn, { close = false, ok = 'Saved' } = {}) => {
    setMsg({ error: '', notice: '' });
    try { await fn(); onChanged?.(); if (close) onClose(); else setMsg({ error: '', notice: ok }); } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };
  return [msg, run];
}

export function OrderDetail({ order, customerName, onClose, onChanged }) {
  const { canWrite } = usePermissions(); const w = canWrite('orders');
  const [f, setF] = useState({ orderDate: order.orderDate || '', requestedDate: order.requestedDate || '', status: order.status });
  const [msg, run] = useSaver(onChanged, onClose);
  const [meta, setMeta] = useState({});
  useEffect(() => { apiFetch(`/api/orders/${order.id}`).then((o) => setMeta(o.meta || {})).catch(() => {}); }, [order.id]);
  const save = () => run(async () => {
    await apiFetch(`/api/orders/${order.id}/dates`, { method: 'PUT', body: JSON.stringify({ orderDate: f.orderDate || null, requestedDate: f.requestedDate || null }) });
    if (f.status !== order.status) await apiFetch(`/api/orders/${order.id}/status`, { method: 'PUT', body: JSON.stringify({ status: f.status }) });
  }, { close: true });
  return (
    <Drawer title={`Order ${order.orderNo}`} subtitle={customerName} onClose={onClose}>
      <Notice error={msg.error} notice={msg.notice} />
      <Rows rows={[['Customer', <span data-no-i18n key="c">{customerName}</span>], ['Part', <span data-no-i18n key="p">{order.partNo}</span>], ['Month', order.monthKey], ['Quantity', fmt(order.qty)]]} />
      {Object.keys(meta).length > 0 && <><h3>Source details</h3><Rows rows={Object.entries(meta).map(([k, v]) => [k, <span data-no-i18n key={k}>{typeof v === 'number' ? v.toLocaleString() : String(v)}</span>])} /></>}
      <Field label="Order date"><input type="date" value={f.orderDate} disabled={!w} onChange={(e) => setF({ ...f, orderDate: e.target.value })} /></Field>
      <Field label="Requested date (month follows this date)"><input type="date" value={f.requestedDate} disabled={!w} onChange={(e) => setF({ ...f, requestedDate: e.target.value })} /></Field>
      <Field label="Status"><select value={f.status} disabled={!w} onChange={(e) => setF({ ...f, status: e.target.value })}>{['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select></Field>
      {w ? <div className="actions"><button onClick={save}>Save changes</button><button className="ghost" onClick={onClose}>Cancel</button>
        <button className="danger" onClick={() => window.confirm(`Delete order ${order.orderNo}?`) && run(() => apiFetch(`/api/orders/${order.id}`, { method: 'DELETE' }), { close: true })}>Delete</button></div>
        : <p className="hint">Read-only access: your role can view this page but not change it.</p>}
    </Drawer>
  );
}

export function OpportunityDetail({ opp, stages, onClose, onChanged }) {
  const { canWrite } = usePermissions(); const w = canWrite('crm');
  const locked = !!opp.convertedAt;
  const [f, setF] = useState({ name: opp.name, stage: opp.stage, probability: opp.probability, qty: opp.qty, monthKey: opp.monthKey, partNo: opp.partNo || '', note: opp.note || '' });
  const [msg, run] = useSaver(onChanged, onClose);
  const save = () => run(() => apiFetch(`/api/opportunities/${opp.id}`, { method: 'PUT', body: JSON.stringify({ ...f, qty: Number(f.qty), probability: Number(f.probability), partNo: f.partNo || null, ...(locked ? { qty: undefined, monthKey: undefined, partNo: undefined } : {}) }) }), { close: true });
  return (
    <Drawer title={opp.name} subtitle={opp.customerName} onClose={onClose}>
      <Notice error={msg.error} notice={msg.notice} />
      <Rows rows={[['Customer', <span data-no-i18n key="c">{opp.customerName}</span>], ['Weighted quantity', fmt(opp.weightedQty)], ['In forecast', opp.convertedAt ? 'Yes (quantity, part and month are locked)' : 'No']]} />
      <Field label="Name"><input value={f.name} disabled={!w} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Stage"><select value={f.stage} disabled={!w} onChange={(e) => setF({ ...f, stage: e.target.value })}>{stages.map((s) => <option key={s.name}>{s.name}</option>)}</select></Field>
      <Field label="Probability %"><input type="number" min="0" max="100" value={f.probability} disabled={!w} onChange={(e) => setF({ ...f, probability: e.target.value })} /></Field>
      <Field label="Quantity"><input type="number" min="0" value={f.qty} disabled={!w || locked} onChange={(e) => setF({ ...f, qty: e.target.value })} /></Field>
      <Field label="Month (YYYY-MM)"><input value={f.monthKey} disabled={!w || locked} onChange={(e) => setF({ ...f, monthKey: e.target.value })} /></Field>
      <Field label="Part number"><input value={f.partNo} disabled={!w || locked} onChange={(e) => setF({ ...f, partNo: e.target.value })} /></Field>
      <Field label="Notes"><textarea rows="3" value={f.note} disabled={!w} onChange={(e) => setF({ ...f, note: e.target.value })} /></Field>
      {w ? <div className="actions"><button onClick={save}>Save changes</button><button className="ghost" onClick={onClose}>Cancel</button>
        <button className="danger" onClick={() => window.confirm(`Delete "${opp.name}"?`) && run(() => apiFetch(`/api/opportunities/${opp.id}`, { method: 'DELETE' }), { close: true })}>Delete</button></div>
        : <p className="hint">Read-only access: your role can view this page but not change it.</p>}
    </Drawer>
  );
}

export function ActivityDetail({ act, onClose, onChanged }) {
  const { canWrite } = usePermissions(); const w = canWrite('crm');
  const [f, setF] = useState({ subject: act.subject, notes: act.notes || '', dueDate: act.dueDate || '', status: act.status });
  const [msg, run] = useSaver(onChanged, onClose);
  return (
    <Drawer title={act.subject} subtitle={`${act.type} · ${act.customerName}`} onClose={onClose}>
      <Notice error={msg.error} notice={msg.notice} />
      <Rows rows={[['Customer', <span data-no-i18n key="c">{act.customerName}</span>], ['Type', act.type], ['Owner', <span data-no-i18n key="o">{act.owner}</span>], ['Created', <span data-no-i18n key="d">{String(act.createdAt || '').slice(0, 10)}</span>]]} />
      <Field label="Subject"><input value={f.subject} disabled={!w} onChange={(e) => setF({ ...f, subject: e.target.value })} /></Field>
      <Field label="Notes"><textarea rows="4" value={f.notes} disabled={!w} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      <Field label="Due date"><input type="date" value={f.dueDate} disabled={!w} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
      <Field label="Status"><select value={f.status} disabled={!w} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="Open">Open</option><option value="Done">Done</option></select></Field>
      {w ? <div className="actions"><button onClick={() => run(() => apiFetch(`/api/activities/${act.id}`, { method: 'PUT', body: JSON.stringify({ ...f, dueDate: f.dueDate || null }) }), { close: true })}>Save changes</button>
        <button className="ghost" onClick={() => run(() => apiFetch(`/api/activities/${act.id}`, { method: 'PUT', body: JSON.stringify({ status: 'Done' }) }), { close: true })} disabled={act.status === 'Done'}>Mark done</button>
        <button className="danger" onClick={() => window.confirm(`Delete "${act.subject}"?`) && run(() => apiFetch(`/api/activities/${act.id}`, { method: 'DELETE' }), { close: true })}>Delete</button></div>
        : <p className="hint">Read-only access: your role can view this page but not change it.</p>}
    </Drawer>
  );
}

export function CustomerDetail({ id, onClose, onChanged }) {
  const { canWrite } = usePermissions(); const w = canWrite('customers');
  const [c, setC] = useState(null);
  const [f, setF] = useState({ code: '', name: '', region: '' });
  const [msg, run] = useSaver(onChanged, onClose);
  useEffect(() => { apiFetch(`/api/customers/${id}`).then((d) => { setC(d); setF({ code: d.code || '', name: d.name, region: d.region || '' }); }).catch((e) => run(() => { throw e; })); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Drawer title={c?.name || 'Customer'} subtitle={c?.code} onClose={onClose}>
      <Notice error={msg.error} notice={msg.notice} />
      {c && <>
        <Field label="Customer code"><input value={f.code} disabled={!w} onChange={(e) => setF({ ...f, code: e.target.value })} /></Field>
        <Field label="Customer name"><input value={f.name} disabled={!w} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Region"><input value={f.region} disabled={!w} onChange={(e) => setF({ ...f, region: e.target.value })} /></Field>
        {Object.keys(c.meta || {}).length > 0 && <><h3>Source details</h3><Rows rows={Object.entries(c.meta).map(([k, v]) => [k, <span data-no-i18n key={k}>{typeof v === 'number' ? v.toLocaleString() : String(v)}</span>])} /></>}
        {w ? <div className="actions"><button onClick={() => run(() => apiFetch(`/api/customers/${id}`, { method: 'PUT', body: JSON.stringify(f) }), { close: true })}>Save changes</button><button className="ghost" onClick={onClose}>Cancel</button></div>
          : <p className="hint">Read-only access: your role can view this page but not change it.</p>}
      </>}
    </Drawer>
  );
}
