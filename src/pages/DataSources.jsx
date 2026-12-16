import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';
import Drawer from '../components/Drawer.jsx';
import { rowOpen } from '../lib/rowOpen.js';
import { Notice } from '../components/ui.jsx';

const blank = { name: '', kind: 'orders', type: 'folder', location: '', authToken: '', intervalMin: 60, enabled: true, archive: true };
const STATUS_CLASS = { ok: 'v-ok', partial: 'b-unforecasted', error: 'b-over', unchanged: 'b-untouched' };
const STATUS_LABEL = { ok: 'Imported', partial: 'Imported with rejects', error: 'Failed', unchanged: 'No change' };

export default function DataSources() {
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [sel, setSel] = useState(null);
  const [runs, setRuns] = useState([]);
  const [busy, setBusy] = useState(0);
  const load = useCallback(() => apiFetch('/api/data-sources').then(setInfo).catch((e) => setMsg({ error: e.message, notice: '' })), []);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);

  const act = async (fn, ok) => { setMsg({ error: '', notice: '' }); try { const r = await fn(); await load(); if (ok) setMsg({ error: '', notice: ok }); return r; } catch (e) { setMsg({ error: e.message, notice: '' }); return null; } };
  const add = async (e) => { e.preventDefault(); const r = await act(() => apiFetch('/api/data-sources', { method: 'POST', body: JSON.stringify({ ...form, authToken: form.authToken || undefined }) }), 'Source added'); if (r) setForm(blank); };
  const runNow = async (s, force) => { setBusy(s.id); const r = await act(() => apiFetch(`/api/data-sources/${s.id}/run`, { method: 'POST', body: JSON.stringify({ force }) })); setBusy(0); if (r) setMsg({ error: r.status === 'error' ? r.message : '', notice: r.status === 'error' ? '' : r.message }); if (sel?.id === s.id) openRuns(s); };
  const openRuns = async (s) => { setSel(s); try { setRuns(await apiFetch(`/api/data-sources/${s.id}/runs`)); } catch { setRuns([]); } };

  if (!info) return <section className="panel">{msg.error ? <div className="error">{msg.error}</div> : 'Loading…'}</section>;
  const kinds = info.kinds;
  return (
    <>
      <section className="panel">
        <h2>Automatic data sources</h2>
        <p className="hint">Besides manual upload, the system can fetch data by itself: it checks a drop folder or a URL that serves a CSV on a schedule and imports it through the same checks as a manual upload. Unchanged files are skipped, rejected rows go to Exceptions.</p>
        <Notice error={msg.error} notice={msg.notice} />
        <form className="inline" onSubmit={add}>
          <input placeholder="Name (e.g. ERP orders)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value, type: e.target.value === 'esales' ? 'folder' : form.type })} title="Data type">{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value, kind: e.target.value === 'rfq-db' ? 'boms' : form.kind })} title="Source type"><option value="folder">Folder on the server</option><option value="url">URL (CSV)</option><option value="rfq-db">RFQ system database (BOM)</option></select>
          <input style={{ flex: 2 }} placeholder={form.type === 'folder' ? 'Folder path on the server' : form.type === 'rfq-db' ? 'Path to the RFQ system rfq.db' : 'https://erp.example.com/export/orders.csv'} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required />
          {form.type === 'url' && <input type="password" placeholder="Access token (optional)" value={form.authToken} onChange={(e) => setForm({ ...form, authToken: e.target.value })} autoComplete="off" />}
          <input type="number" min="5" max="10080" style={{ width: 110 }} value={form.intervalMin} onChange={(e) => setForm({ ...form, intervalMin: e.target.value })} title="Check every N minutes" />
          <button>Add source</button>
        </form>
        <p className="hint">{`Expected columns for ${kinds[form.kind].label}: ${kinds[form.kind].columns.join(', ')} (required: ${kinds[form.kind].required.join(', ')}). Column names are matched flexibly, like in manual import.`}</p>
        <div className="scroll"><table>
          <thead><tr><th>Name</th><th>Data</th><th>Source</th><th>Every</th><th>Last run</th><th>Result</th><th>On</th><th /></tr></thead>
          <tbody>{info.sources.map((s) => (
            <tr key={s.id} className="clickable" onClick={rowOpen(() => openRuns(s))} title="Click for run history">
              <td data-no-i18n><b>{s.name}</b></td><td>{kinds[s.kind]?.label}</td>
              <td data-no-i18n title={s.location}>{s.type === 'folder' ? '📁' : s.type === 'rfq-db' ? '🔗' : '🌐'} {s.location.length > 38 ? `…${s.location.slice(-37)}` : s.location}</td>
              <td data-no-i18n>{s.intervalMin} min</td><td data-no-i18n>{s.lastRunAt ? `${s.lastRunAt} UTC` : '—'}</td>
              <td>{s.lastStatus ? <><span className={`badge ${STATUS_CLASS[s.lastStatus]}`}>{STATUS_LABEL[s.lastStatus]}</span> <small data-no-i18n>{s.lastMessage}</small></> : '—'}</td>
              <td><input type="checkbox" checked={s.enabled} onChange={(e) => act(() => apiFetch(`/api/data-sources/${s.id}`, { method: 'PUT', body: JSON.stringify({ enabled: e.target.checked }) }))} /></td>
              <td className="actions"><button className="ghost" disabled={busy === s.id} onClick={() => runNow(s, false)}>{busy === s.id ? 'Running…' : 'Run now'}</button>
                <button className="danger" onClick={() => window.confirm(`Delete "${s.name}"?`) && act(() => apiFetch(`/api/data-sources/${s.id}`, { method: 'DELETE' }), 'Source deleted')}>Delete</button></td>
            </tr>))}</tbody>
        </table>{!info.sources.length && <p className="hint">No automatic sources yet. Add one above; manual upload keeps working everywhere.</p>}</div>
      </section>
      {sel && (
        <Drawer title={sel.name} subtitle={`${kinds[sel.kind]?.label} · every ${sel.intervalMin} min`} onClose={() => setSel(null)}>
          <p className="hint" data-no-i18n>{sel.location}</p>
          <div className="actions"><button onClick={() => runNow(sel, false)}>Run now</button><button className="ghost" onClick={() => runNow(sel, true)} title="Import again even if the content is unchanged">Re-import</button></div>
          <h3>Run history</h3>
          {!runs.length && <p className="hint">No runs yet.</p>}
          <ul className="runs">{runs.map((r) => <li key={r.id}><span className={`badge ${STATUS_CLASS[r.status]}`}>{STATUS_LABEL[r.status]}</span> <small data-no-i18n>{r.startedAt} UTC · {r.trigger}</small><div data-no-i18n>{r.message}</div></li>)}</ul>
        </Drawer>
      )}
    </>
  );
}
