import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch, deleteForecastData } from '../config/api.js';
import { rowOpen } from '../lib/rowOpen.js';
import { CustomerDetail } from '../components/Details.jsx';

export default function Customers({ user }) {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ code: '', name: '', region: 'Asia' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [sel, setSel] = useState(null);

  const load = useCallback(() => apiFetch('/api/bootstrap').then((d) => setRows(d.customers)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn) => { setError(''); try { await fn(); await load(); } catch (e) { setError(e.message); } };
  const add = (e) => { e.preventDefault(); run(async () => { await apiFetch('/api/customers', { method: 'POST', body: JSON.stringify(form) }); setForm({ code: '', name: '', region: 'Asia' }); }); };
  const save = () => run(async () => { await apiFetch(`/api/customers/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) }); setEditing(null); });
  const toggle = (c) => run(() => apiFetch(`/api/customers/${c.id}/status`, { method: 'PUT', body: JSON.stringify({ isDeleted: !c.isDeleted }) }));
  const remove = (c) => { if (window.confirm(`Permanently delete ${c.name} and its forecast data?`)) run(() => deleteForecastData(`/api/customers/${c.id}`)); };

  return (
    <section className="panel">
      <h2>Customers</h2>
      {error && <div className="error">{error}</div>}
      <form className="inline" onSubmit={add}>
        <input placeholder="Customer code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <input placeholder="Customer name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
        <button>Add customer</button>
      </form>
      {!rows ? 'Loading…' : (
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Region</th><th>Status</th><th /></tr></thead>
          <tbody>
            {rows.map((c) => (editing?.id === c.id ? (
              <tr key={c.id}>
                <td><input value={editing.code || ''} onChange={(e) => setEditing({ ...editing, code: e.target.value })} /></td>
                <td><input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></td>
                <td><input value={editing.region} onChange={(e) => setEditing({ ...editing, region: e.target.value })} /></td>
                <td>{c.isDeleted ? 'Inactive' : 'Active'}</td>
                <td className="actions"><button onClick={save}>Save</button><button className="ghost" onClick={() => setEditing(null)}>Cancel</button></td>
              </tr>
            ) : (
              <tr key={c.id} className={`clickable ${c.isDeleted ? 'muted' : ''}`} onClick={rowOpen(() => setSel(c.id))} title="Click for details">
                <td>{c.code || '-'}</td><td>{c.name}</td><td>{c.region}</td><td>{c.isDeleted ? 'Inactive' : 'Active'}</td>
                <td className="actions">
                  <button className="ghost" onClick={() => setEditing({ ...c })}>Edit</button>
                  <button className="ghost" onClick={() => toggle(c)}>{c.isDeleted ? 'Restore' : 'Deactivate'}</button>
                  {user?.role === 'admin' && <button className="danger" onClick={() => remove(c)}>Delete</button>}
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      )}
      {sel && <CustomerDetail id={sel} onClose={() => setSel(null)} onChanged={load} />}
    </section>
  );
}
