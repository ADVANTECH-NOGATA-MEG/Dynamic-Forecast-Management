import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch, API_BASE_URL } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import ChangePassword from '../components/ChangePassword.jsx';

export default function Settings({ user }) {
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const admin = user?.role === 'admin';
  const [bk, setBk] = useState(null);
  const loadBk = useCallback(() => apiFetch('/api/backups').then(setBk).catch(() => setBk(null)), []);
  useEffect(() => { if (admin) loadBk(); }, [admin, loadBk]);
  const backupNow = async () => { setMsg({ error: '', notice: '' }); try { const r = await apiFetch('/api/backups', { method: 'POST', body: '{}' }); await loadBk(); setMsg({ error: '', notice: `Backup saved: ${r.name}` }); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  const getFile = async (name) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/backups/${encodeURIComponent(name)}`, { headers: { Authorization: `Bearer ${localStorage.getItem('df_token')}` } });
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      const url = URL.createObjectURL(await res.blob()); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setMsg({ error: e.message, notice: '' }); }
  };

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
    {admin && bk && (
      <section className="panel">
        <h2>Automatic database backup</h2>
        <p className="hint">{`${bk.auto ? `A full copy of the database (accounts, forecast, orders, versions, audit log) is saved automatically every ${bk.intervalHours} hours.` : 'Automatic backup is switched off on this server.'} Copies are thinned out over time (every one for 14 days, weekly for 12 weeks, then monthly) so forecast history stays recoverable for at least ${bk.retentionYears} years. Forecast versions younger than ${bk.retentionYears} years cannot be deleted without an explicit confirmation.`}</p>
        <p className="hint">Folder on the server: <code data-no-i18n>{bk.directory}</code></p>
        <div className="inline"><button onClick={backupNow}>Back up now</button></div>
        <div className="scroll"><table>
          <thead><tr><th>File</th><th>Created</th><th>Kind</th><th className="num">Size</th><th /></tr></thead>
          <tbody>{bk.backups.slice(0, 30).map((b) => (
            <tr key={b.name}><td data-no-i18n>{b.name}</td><td data-no-i18n>{b.createdAt.slice(0, 16).replace('T', ' ')} UTC</td><td>{{ auto: 'Automatic', manual: 'Manual', 'pre-restore': 'Before restore' }[b.kind] || b.kind}</td>
              <td className="num" data-no-i18n>{(b.sizeBytes / 1048576).toFixed(1)} MB</td><td className="actions"><button className="ghost" onClick={() => getFile(b.name)}>Download</button></td></tr>))}</tbody>
        </table>{!bk.backups.length && <p className="hint">No backup yet — the first one is written shortly after the server starts.</p>}{bk.backups.length > 30 && <p className="hint">Showing the 30 most recent of {bk.backups.length} copies.</p>}</div>
        <p className="hint">To recover from a copy, stop the server and replace the database file with it.</p>
      </section>
    )}
    </>
  );
}
