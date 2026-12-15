import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../config/api.js';
import { parseCsv } from './parseCsv.js';

export default function Forecast() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cell, setCell] = useState({ customerId: '', partNo: '', monthKey: '', qty: '' });

  const load = useCallback(() => apiFetch('/api/bootstrap').then(setData).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const { months, lines, names } = useMemo(() => {
    if (!data) return { months: [], lines: [], names: new Map() };
    const names = new Map(data.customers.map((c) => [c.id, c.name]));
    const months = [...new Set(data.forecastRows.map((r) => r.monthKey))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const map = new Map();
    for (const r of data.forecastRows) {
      const k = `${r.customerId}|${r.partNo}`;
      if (!map.has(k)) map.set(k, { customerId: r.customerId, partNo: r.partNo, cells: {} });
      map.get(k).cells[r.monthKey] = r.qty;
    }
    return { months, names, lines: [...map.values()] };
  }, [data]);

  const save = async (payload) => {
    setError(''); setNotice('');
    try { await apiFetch('/api/forecast/cell', { method: 'PUT', body: JSON.stringify(payload) }); await load(); setNotice('Saved'); } catch (e) { setError(e.message); }
  };
  const onBlur = (line, month, value) => {
    if (value === '' || Number(value) === (line.cells[month] ?? 0)) return;
    save({ customerId: line.customerId, partNo: line.partNo, monthKey: month, qty: Number(value) });
  };
  const addCell = (e) => { e.preventDefault(); save({ ...cell, customerId: Number(cell.customerId), qty: Number(cell.qty) }); };
  const importFile = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setError(''); setNotice('');
    try {
      const rows = parseCsv(await file.text(), data.customers);
      const res = await apiFetch('/api/forecast/import', { method: 'POST', body: JSON.stringify({ rows, exceptions: [] }) });
      setNotice(`Imported ${res.imported} rows, rejected ${res.rejected}`);
      await load();
    } catch (err) { setError(err.message); }
  };

  if (!data) return <section className="panel">{error ? <div className="error">{error}</div> : 'Loading…'}</section>;
  return (
    <section className="panel">
      <h2>Forecast</h2>
      {error && <div className="error">{error}</div>}
      {notice && <div className="ok">{notice}</div>}
      <form className="inline" onSubmit={addCell}>
        <select value={cell.customerId} onChange={(e) => setCell({ ...cell, customerId: e.target.value })} required>
          <option value="">Customer…</option>
          {data.customers.filter((c) => !c.isDeleted).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input list="pn" placeholder="Part number" value={cell.partNo} onChange={(e) => setCell({ ...cell, partNo: e.target.value })} required />
        <datalist id="pn">{data.products.map((p) => <option key={p.id} value={p.partNo} />)}</datalist>
        <input placeholder="Month key" value={cell.monthKey} onChange={(e) => setCell({ ...cell, monthKey: e.target.value })} required />
        <input type="number" min="0" placeholder="Qty" value={cell.qty} onChange={(e) => setCell({ ...cell, qty: e.target.value })} required />
        <button>Set cell</button>
      </form>
      <label className="file">Import CSV (customerCode|customerId, partNo, monthKey, qty)<input type="file" accept=".csv,text/csv" onChange={importFile} /></label>
      <div className="scroll">
        <table>
          <thead><tr><th>Customer</th><th>Part number</th>{months.map((m) => <th key={m}>{m}</th>)}</tr></thead>
          <tbody>
            {lines.map((l) => (
              <tr key={`${l.customerId}|${l.partNo}`}>
                <td>{names.get(l.customerId) || l.customerId}</td><td>{l.partNo}</td>
                {months.map((m) => (
                  <td key={`${m}-${l.cells[m] ?? ''}`}>
                    <input className="cell" type="number" min="0" defaultValue={l.cells[m] ?? ''} onBlur={(e) => onBlur(l, m, e.target.value)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
