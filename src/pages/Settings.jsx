import React, { useState } from 'react';
import { apiFetch, API_BASE_URL } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import ChangePassword from '../components/ChangePassword.jsx';

export default function Settings({ user }) {
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const admin = user?.role === 'admin';

  const download = async () => {
    setMsg({ error: '', notice: '' });
    try {
      const res = await fetch(`${API_BASE_URL}/api/backup`, { headers: { Authorization: `Bearer ${localStorage.getItem('df_token')}` } });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Backup failed (${res.status})`);
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a'); a.href = url; a.download = `forecast-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg({ error: '', notice: 'Backup downloaded' });
    } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };

  const restore = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    if (!window.confirm('Restore replaces ALL customers, products, forecast, orders, BOMs, versions and stock with the backup. Continue?')) return;
    try {
      const r = await apiFetch('/api/restore', { method: 'POST', body: await file.text() , headers: { 'Content-Type': 'application/json' } });
      setMsg({ error: '', notice: `Restored: ${Object.entries(r.counts).map(([k, v]) => `${k} ${v}`).join(', ')}` });
    } catch (err) { setMsg({ error: err.message, notice: '' }); }
  };

  return (
    <>
    <section className="panel">
      <h2>My account</h2>
      <p className="hint"><b data-no-i18n>{user?.username}</b> · {user?.role}</p>
      <ChangePassword />
    </section>
    <section className="panel">
      <h2>Settings & data</h2>
      <Notice error={msg.error} notice={msg.notice} />
      <h3>Local database backup</h3>
      <p className="hint">All data lives in the local SQLite database on the server. A backup is one JSON file with customers, products, BOMs, forecast, orders, versions and stock. Admin only.</p>
      <div className="inline">
        <button disabled={!admin} onClick={download}>Download backup</button>
        <label className="file" style={{ margin: 0 }}>Restore from backup<input type="file" accept="application/json,.json" disabled={!admin} onChange={restore} /></label>
      </div>
      {!admin && <p className="hint">Sign in as an administrator to back up or restore.</p>}
    </section>
    </>
  );
}
