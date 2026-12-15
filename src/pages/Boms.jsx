import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import CsvImport from '../components/CsvImport.jsx';
import { Notice } from '../components/ui.jsx';
import { fmt, useApi } from '../lib/hooks.js';
import { BOM_ALIASES, downloadCsv } from '../lib/csv.js';

export default function Boms() {
  const [tick, setTick] = useState(0);
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const { data, error } = useApi('/api/boms', [tick]);
  const rows = (data || []).filter((b) => !q || `${b.topPartNo} ${b.componentPartNo}`.toLowerCase().includes(q.toLowerCase()));
  const del = async (id) => { try { await apiFetch(`/api/boms/${id}`, { method: 'DELETE' }); setTick((t) => t + 1); } catch (e) { setMsg({ error: e.message, notice: '' }); } };
  return (
    <section className="panel">
      <h2>Bill of materials</h2>
      <Notice error={msg.error || error} notice={msg.notice} />
      <CsvImport endpoint="/api/boms/import" aliases={BOM_ALIASES} required={['topPartNo', 'componentPartNo', 'qty']} label="Import BOM (CSV)" example="topPartNo, componentPartNo, qty"
        onDone={(r) => { setMsg({ error: '', notice: `Imported ${r.imported}, rejected ${r.rejected}${r.rejected ? ' — see Exceptions' : ''}` }); setTick((t) => t + 1); }} onError={(e) => setMsg({ error: e, notice: '' })} />
      <div className="inline"><input placeholder="Search part" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="ghost" disabled={!rows.length} onClick={() => downloadCsv('bom.csv', ['topPartNo', 'componentPartNo', 'qty'], rows.map((b) => [b.topPartNo, b.componentPartNo, b.qty]))}>Export CSV</button></div>
      <table><thead><tr><th>Parent (FG / sub-assembly)</th><th>Component</th><th className="num">Qty per</th><th /></tr></thead>
        <tbody>{rows.slice(0, 1000).map((b) => <tr key={b.id}><td>{b.topPartNo}</td><td>{b.componentPartNo}</td><td className="num">{fmt(b.qty)}</td><td className="actions"><button className="danger" onClick={() => del(b.id)}>Delete</button></td></tr>)}</tbody></table>
      {!rows.length && <p className="hint">No BOM rows. Import a CSV; multi-level BOMs (a component that is itself a parent) are supported.</p>}
    </section>
  );
}
