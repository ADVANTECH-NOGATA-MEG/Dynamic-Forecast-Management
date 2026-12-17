import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';

export default function Products() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState({ partNo: '', description: '' });
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(() => apiFetch('/api/bootstrap').then((d) => setRows(d.products)).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const add = async (e) => {
    e.preventDefault(); setError('');
    try { await apiFetch('/api/products', { method: 'POST', body: JSON.stringify(form) }); setForm({ partNo: '', description: '' }); await load(); } catch (err) { setError(err.message); }
  };
  const shown = (rows || []).filter((p) => `${p.partNo} ${p.description || ''}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="panel">
      <h2>Products</h2>
      {error && <div className="error">{error}</div>}
      <form className="inline" onSubmit={add}>
        <input placeholder="Part number" value={form.partNo} onChange={(e) => setForm({ ...form, partNo: e.target.value })} required />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button>Save product</button>
      </form>
      <input className="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      {!rows ? 'Loading…' : (
        <table><thead><tr><th>Part number</th><th>Description</th></tr></thead>
          <tbody>{shown.slice(0, 500).map((p) => <tr key={p.id}><td>{p.partNo}</td><td>{p.description || '-'}</td></tr>)}</tbody></table>
      )}
    </section>
  );
}
