import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { useApi } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';

export default function Exceptions() {
  const [tick, setTick] = useState(0);
  const [err, setErr] = useState('');
  const { data, error } = useApi('/api/import-exceptions', [tick]);
  const act = async (fn) => { setErr(''); try { await fn(); setTick((t) => t + 1); } catch (e) { setErr(e.message); } };
  return (
    <section className="panel">
      <h2>Import exceptions</h2>
      <p className="hint">Rows rejected during import. Fix the source file (e.g. add the missing customer or product) and import again — imports are idempotent, so re-importing only updates rows.</p>
      <Notice error={err || error} />
      <div className="inline">
        <button className="ghost" disabled={!data?.length} onClick={() => downloadCsv('import-exceptions.csv', ['Source', 'Row', 'Customer code', 'Part', 'Error', 'Time'], data.map((e) => [e.source, e.rowRef, e.customerCode, e.partNo, e.error, e.createdAt]))}>Export CSV</button>
        <button className="danger" disabled={!data?.length} onClick={() => window.confirm('Clear all exceptions?') && act(() => apiFetch('/api/import-exceptions', { method: 'DELETE' }))}>Clear all</button>
      </div>
      <table><thead><tr><th>Source</th><th>Row</th><th>Customer</th><th>Part</th><th>Error</th><th>Time</th><th /></tr></thead>
        <tbody>{(data || []).map((e) => <tr key={e.id}><td>{e.source}</td><td>{e.rowRef || '-'}</td><td>{e.customerCode || '-'}</td><td>{e.partNo || '-'}</td><td className="neg">{e.error}</td><td>{e.createdAt}</td>
          <td className="actions"><button className="ghost" onClick={() => act(() => apiFetch(`/api/import-exceptions/${e.id}`, { method: 'DELETE' }))}>Dismiss</button></td></tr>)}</tbody></table>
      {data && !data.length && <p className="hint">No exceptions 🎉</p>}
    </section>
  );
}
