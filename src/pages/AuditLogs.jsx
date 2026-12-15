import React, { useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';

export default function AuditLogs() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { apiFetch('/api/audit-logs?limit=200').then(setRows).catch((e) => setError(e.message)); }, []);
  if (error) return <div className="error">{error}</div>;
  return (
    <section className="panel">
      <h2>Audit logs</h2>
      {!rows ? 'Loading…' : (
        <table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>Key</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.id}><td>{r.created_at}</td><td>{r.actor}</td><td>{r.action}</td><td>{r.entity}</td><td>{r.entity_key || '-'}</td></tr>)}</tbody></table>
      )}
    </section>
  );
}
