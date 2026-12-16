import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';

const ROLE_INFO = {
  admin: 'Full access, including accounts, backup / restore and system status',
  manager: 'Runs all business data and reads the audit log; no account or system management',
  planner: 'Maintains forecast, orders, BOM, stock, lead times and versions; customers are read-only',
  sales: 'Account owner: forecast and CRM for assigned customers only (always customer-restricted)',
  viewer: 'Read-only access to everything except accounts and the system',
};
const RESOURCE_LABEL = {
  users: 'Accounts & roles', system: 'Backup, restore, system status', audit: 'Audit log', customers: 'Customers', products: 'Products', forecast: 'Forecast',
  orders: 'Orders', boms: 'BOM', supply: 'Stock & lead times', versions: 'Versions & waterfall', offset: 'Offset (per customer)',
  analytics: 'Dashboard, material forecast, pipeline summary, assistant', crm: 'Customer 360, activities, opportunities', exceptions: 'Import exceptions', core: 'Lookup data',
};
const blank = { username: '', displayName: '', email: '', role: 'planner', password: '', customerIds: [] };

export default function Users({ user }) {
  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [secret, setSecret] = useState(null); // temporary password, shown once

  const load = useCallback(() => Promise.all([apiFetch('/api/users'), apiFetch('/api/roles'), apiFetch('/api/bootstrap')])
    .then(([u, r, b]) => { setUsers(u); setRoles(r); setCustomers(b.customers.filter((c) => !c.isDeleted)); })
    .catch((e) => setMsg({ error: e.message, notice: '' })), []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn, notice) => {
    setMsg({ error: '', notice: '' });
    try { const r = await fn(); await load(); if (notice) setMsg({ error: '', notice }); return r; } catch (e) { setMsg({ error: e.message, notice: '' }); return null; }
  };
  const add = async (e) => {
    e.preventDefault();
    const r = await run(() => apiFetch('/api/users', { method: 'POST', body: JSON.stringify({ ...form, password: form.password || undefined }) }), 'Account created');
    if (r) { setForm(blank); setSecret(r.temporaryPassword ? { username: r.username, password: r.temporaryPassword } : null); }
  };
  const save = async () => {
    const r = await run(() => apiFetch(`/api/users/${editing.id}`, { method: 'PUT', body: JSON.stringify({ role: editing.role, displayName: editing.displayName, email: editing.email, active: editing.active, customerIds: editing.customerIds }) }), 'Account updated');
    if (r !== null) setEditing(null);
  };
  const reset = async (u) => {
    if (!window.confirm(`Reset the password of ${u.username}? They will be signed out and must choose a new password.`)) return;
    const r = await run(() => apiFetch(`/api/users/${u.id}/reset-password`, { method: 'POST', body: '{}' }));
    if (r) setSecret({ username: u.username, password: r.temporaryPassword });
  };
  const toggle = (u) => run(() => apiFetch(`/api/users/${u.id}`, { method: 'PUT', body: JSON.stringify({ active: !u.active }) }), u.active ? 'Account disabled' : 'Account enabled');
  const remove = (u) => window.confirm(`Delete the account ${u.username}? This cannot be undone.`) && run(() => apiFetch(`/api/users/${u.id}`, { method: 'DELETE' }), 'Account deleted');
  const toggleCustomer = (target, setTarget, id) => setTarget({ ...target, customerIds: target.customerIds.includes(id) ? target.customerIds.filter((x) => x !== id) : [...target.customerIds, id] });
  const names = (ids) => ids.map((id) => customers.find((c) => c.id === id)?.name || id).join(', ');

  const customerPicker = (value, setValue, role) => (
    <div className="picker">
      <small>{role === 'sales' ? 'Customers this person may see (required for sales accounts)' : 'Limit to these customers (leave empty for all customers)'}</small>
      <div className="chips">{customers.map((c) => <label key={c.id} className="chk"><input type="checkbox" checked={value.customerIds.includes(c.id)} onChange={() => toggleCustomer(value, setValue, c.id)} /> <span data-no-i18n>{c.name}</span></label>)}</div>
    </div>
  );

  if (!users) return <section className="panel">{msg.error ? <div className="error">{msg.error}</div> : 'Loading…'}</section>;
  return (
    <>
      <section className="panel">
        <h2>User accounts</h2>
        <Notice error={msg.error} notice={msg.notice} />
        {secret && <div className="ok secret"><b data-no-i18n>{secret.username}</b>: Temporary password (shown only once — pass it on securely; the person must change it at the first sign-in) <code data-no-i18n>{secret.password}</code> <button className="ghost" onClick={() => navigator.clipboard?.writeText(secret.password)}>Copy</button> <button className="ghost" onClick={() => setSecret(null)}>Close</button></div>}
        <form className="inline" onSubmit={add}>
          <input placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required autoComplete="off" />
          <input placeholder="Display name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} title="Role">{(roles?.roles || []).map((r) => <option key={r} value={r}>{r}</option>)}</select>
          <input placeholder="Password (empty = generate one)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
          <button>Add user</button>
        </form>
        <p className="hint">{ROLE_INFO[form.role]}</p>
        {customerPicker(form, setForm, form.role)}
        <div className="scroll"><table>
          <thead><tr><th>Username</th><th>Name</th><th>Role</th><th>Customers</th><th>Status</th><th>Last sign-in</th><th /></tr></thead>
          <tbody>{users.map((u) => (editing?.id === u.id ? (
            <tr key={u.id}>
              <td data-no-i18n>{u.username}</td>
              <td><input value={editing.displayName || ''} onChange={(e) => setEditing({ ...editing, displayName: e.target.value })} placeholder="Display name" /></td>
              <td><select value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} disabled={u.id === user?.id}>{roles.roles.map((r) => <option key={r} value={r}>{r}</option>)}</select></td>
              <td>{customerPicker(editing, setEditing, editing.role)}</td>
              <td><label className="chk"><input type="checkbox" checked={editing.active} disabled={u.id === user?.id} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} /> Active</label></td>
              <td /><td className="actions"><button onClick={save}>Save</button><button className="ghost" onClick={() => setEditing(null)}>Cancel</button></td>
            </tr>
          ) : (
            <tr key={u.id} className={u.active ? '' : 'muted'}>
              <td data-no-i18n><b>{u.username}</b>{u.id === user?.id ? ' ★' : ''}</td>
              <td data-no-i18n>{u.displayName || '—'}</td>
              <td><span className={`badge role-${u.role}`}>{u.role}</span></td>
              <td>{u.restricted ? (u.customerIds.length ? <span data-no-i18n>{names(u.customerIds)}</span> : '⚠ none assigned') : <i>All</i>}</td>
              <td>{u.active ? <span className="badge v-ok">Active</span> : <span className="badge b-over">Disabled</span>}{u.mustChange && <small> · must change password</small>}</td>
              <td data-no-i18n>{u.lastLoginAt ? `${u.lastLoginAt} UTC` : '—'}</td>
              <td className="actions">
                <button className="ghost" onClick={() => setEditing({ ...u })}>Edit</button>
                <button className="ghost" onClick={() => reset(u)}>Reset password</button>
                {u.id !== user?.id && <button className="ghost" onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button>}
                {u.id !== user?.id && <button className="danger" onClick={() => remove(u)}>Delete</button>}
              </td>
            </tr>
          )))}</tbody>
        </table></div>
        <p className="hint">Role or customer changes, disabling and password resets take effect immediately: the person's open sessions end and they sign in again.</p>
      </section>

      <section className="panel">
        <h2>What each role can do</h2>
        <div className="scroll"><table className="matrix">
          <thead><tr><th>Area</th>{roles.roles.map((r) => <th key={r}><span className={`badge role-${r}`}>{r}</span></th>)}</tr></thead>
          <tbody>
            {roles.resources.filter((r) => r !== 'core').map((res) => (
              <tr key={res}><td>{RESOURCE_LABEL[res]}</td>{roles.roles.map((r) => { const p = roles.permissions[r][res] || ''; const sc = roles.scopeable.includes(res) && (r === 'sales'); return <td key={r} className={`perm perm-${p || 'none'}`}>{p === 'rw' ? 'Read & write' : p === 'r' ? 'Read' : '—'}{p && sc ? ' *' : ''}</td>; })}</tr>
            ))}
          </tbody>
        </table></div>
        <p className="hint">* limited to the customers assigned to the account. Any account with assigned customers is restricted to them and cannot open company-wide pages (dashboard, versions, material forecast, …).</p>
        <ul className="hint">{roles.roles.map((r) => <li key={r}><b>{r}</b>: {ROLE_INFO[r]}</li>)}</ul>
      </section>
    </>
  );
}
