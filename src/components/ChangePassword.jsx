import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import { Notice } from './ui.jsx';

// Used from Settings and as the forced first-sign-in screen. On success the server hands back a fresh token
// (every other session of this account ends), which is stored so this one keeps going.
export default function ChangePassword({ onChanged, forced = false }) {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setMsg({ error: '', notice: '' });
    if (f.newPassword !== f.confirm) return setMsg({ error: 'The two new passwords do not match', notice: '' });
    setBusy(true);
    try {
      const r = await apiFetch('/api/auth/password', { method: 'POST', body: JSON.stringify({ currentPassword: f.currentPassword, newPassword: f.newPassword }) });
      localStorage.setItem('df_token', r.token);
      const u = { ...JSON.parse(localStorage.getItem('df_user') || '{}'), mustChange: false }; localStorage.setItem('df_user', JSON.stringify(u));
      setF({ currentPassword: '', newPassword: '', confirm: '' }); setMsg({ error: '', notice: 'Password changed' });
      onChanged?.(r.token, u);
    } catch (err) { setMsg({ error: err.message, notice: '' }); } finally { setBusy(false); }
  };
  return (
    <form className={forced ? 'login-card' : 'stack'} onSubmit={submit}>
      {forced && <><h2>Choose a new password</h2><p>Your password was set by an administrator. Choose your own before continuing.</p></>}
      <Notice error={msg.error} notice={msg.notice} />
      <label>Current password<input type="password" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} autoComplete="current-password" required /></label>
      <label>New password<input type="password" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} autoComplete="new-password" minLength={8} required /></label>
      <label>Repeat new password<input type="password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} autoComplete="new-password" required /></label>
      <small className="hint">At least 8 characters, with letters and numbers.</small>
      <button disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
    </form>
  );
}
