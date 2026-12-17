import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { fmt, useApi } from '../lib/hooks.js';
import { parseForecastSheet, readSheet } from '../lib/forecastImport.js';

const MAX_HISTORY = 50;

export default function Forecast() {
  const boot = useApi('/api/bootstrap');
  const data = boot.data;
  const [msg, setMsg] = useState({ error: '', notice: '' });
  const [summary, setSummary] = useState(null);
  const [cell, setCell] = useState({ customerId: '', partNo: '', monthKey: '', qty: '' });
  const [q, setQ] = useState('');
  const [hideZero, setHideZero] = useState(true);
  const [hist, setHist] = useState({ undo: [], redo: [] });
  const histRef = useRef(hist); histRef.current = hist;

  const { months, lines, names, total, activeCustomers } = useMemo(() => {
    if (!data) return { months: [], lines: [], names: new Map(), total: 0, activeCustomers: 0 };
    const names = new Map(data.customers.map((c) => [c.id, c.name]));
    const months = [...new Set(data.forecastRows.map((r) => r.monthKey))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const map = new Map(); let total = 0; const cs = new Set();
    for (const r of data.forecastRows) {
      const k = `${r.customerId}|${r.partNo}`;
      if (!map.has(k)) map.set(k, { customerId: r.customerId, partNo: r.partNo, cells: {}, sum: 0 });
      const l = map.get(k); l.cells[r.monthKey] = r.qty; l.sum += r.qty; total += r.qty; if (r.qty > 0) cs.add(r.customerId);
    }
    return { months, names, total, lines: [...map.values()], activeCustomers: cs.size };
  }, [data]);

  const visible = lines.filter((l) => (!hideZero || l.sum > 0) && (!q || `${l.partNo} ${names.get(l.customerId) || ''}`.toLowerCase().includes(q.toLowerCase())));

  const write = useCallback(async (p) => apiFetch('/api/forecast/cell', { method: 'PUT', body: JSON.stringify(p) }), []);
  const fail = (e) => setMsg({ error: e.message, notice: '' });

  const edit = async (line, month, value) => {
    const before = line.cells[month] ?? 0; const after = Number(value);
    if (value === '' || after === before) return;
    setMsg({ error: '', notice: '' });
    try {
      await write({ customerId: line.customerId, partNo: line.partNo, monthKey: month, qty: after });
      setHist((h) => ({ undo: [...h.undo, { customerId: line.customerId, partNo: line.partNo, monthKey: month, before, after }].slice(-MAX_HISTORY), redo: [] }));
    } catch (e) { fail(e); }
  };

  const step = useCallback(async (dir) => {
    const h = histRef.current; const from = dir === 'undo' ? h.undo : h.redo;
    if (!from.length) return;
    const c = from[from.length - 1];
    try {
      await write({ customerId: c.customerId, partNo: c.partNo, monthKey: c.monthKey, qty: dir === 'undo' ? c.before : c.after });
      setHist(dir === 'undo' ? { undo: h.undo.slice(0, -1), redo: [...h.redo, c] } : { undo: [...h.undo, c], redo: h.redo.slice(0, -1) });
    } catch (e) { fail(e); }
  }, [write]);

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey && histRef.current.undo.length) { e.preventDefault(); step('undo'); }
      else if ((k === 'y' || (k === 'z' && e.shiftKey)) && histRef.current.redo.length) { e.preventDefault(); step('redo'); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  const addCell = async (e) => {
    e.preventDefault(); setMsg({ error: '', notice: '' });
    const line = lines.find((l) => l.customerId === Number(cell.customerId) && l.partNo === cell.partNo);
    const before = line?.cells[cell.monthKey] ?? 0;
    try {
      await write({ ...cell, customerId: Number(cell.customerId), qty: Number(cell.qty) });
      setHist((h) => ({ undo: [...h.undo, { customerId: Number(cell.customerId), partNo: cell.partNo, monthKey: cell.monthKey, before, after: Number(cell.qty) }].slice(-MAX_HISTORY), redo: [] }));
      setMsg({ error: '', notice: 'Saved' });
    } catch (err) { fail(err); }
  };

  const importFile = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setMsg({ error: '', notice: '' }); setSummary(null);
    try {
      const parsed = parseForecastSheet(await readSheet(file), data.customers);
      setSummary(parsed.summary);
      if (parsed.summary.error) throw new Error(parsed.summary.error);
      const res = await apiFetch('/api/forecast/import', { method: 'POST', body: JSON.stringify({ rows: parsed.rows, exceptions: parsed.exceptions.map((x) => ({ ...x, error: `${x.error} (row ${x.rowRef})` })) }) });
      setMsg({ error: '', notice: `Imported ${res.imported} cells${parsed.exceptions.length + res.rejected ? `, ${parsed.exceptions.length + res.rejected} exception(s) — see Exceptions` : ''}` });
      setHist({ undo: [], redo: [] });
    } catch (err) { fail(err); }
  };

  if (!data) return <section className="panel">{boot.error ? <div className="error">{boot.error}</div> : 'Loading…'}</section>;
  return (
    <section className="panel">
      <h2>Forecast</h2>
      <Notice error={msg.error} notice={msg.notice} />
      <div className="grid kpis">
        <div className="metric"><small>Total forecast</small><strong>{fmt(total)}</strong></div>
        <div className="metric"><small>Active customers</small><strong>{activeCustomers}</strong></div>
        <div className="metric"><small>Forecast lines</small><strong>{lines.length}</strong></div>
      </div>
      <form className="inline" onSubmit={addCell}>
        <select value={cell.customerId} onChange={(e) => setCell({ ...cell, customerId: e.target.value })} required>
          <option value="">Customer…</option>
          {data.customers.filter((c) => !c.isDeleted).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input list="pn" placeholder="Part number" value={cell.partNo} onChange={(e) => setCell({ ...cell, partNo: e.target.value })} required />
        <datalist id="pn">{data.products.map((p) => <option key={p.id} value={p.partNo} />)}</datalist>
        <input placeholder="Month (YYYY-MM)" value={cell.monthKey} onChange={(e) => setCell({ ...cell, monthKey: e.target.value })} required />
        <input type="number" min="0" placeholder="Qty" value={cell.qty} onChange={(e) => setCell({ ...cell, qty: e.target.value })} required />
        <button>Set cell</button>
      </form>
      <div className="inline">
        <button className="ghost" disabled={!hist.undo.length} onClick={() => step('undo')} title="Ctrl/Cmd+Z">↶ Undo ({hist.undo.length})</button>
        <button className="ghost" disabled={!hist.redo.length} onClick={() => step('redo')} title="Ctrl/Cmd+Y">↷ Redo ({hist.redo.length})</button>
        <input placeholder="Search part / customer" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="chk"><input type="checkbox" checked={hideZero} onChange={(e) => setHideZero(e.target.checked)} /> Hide zero rows</label>
      </div>
      <label className="file">Import Excel / CSV (.xlsx, .xls, .csv — header row, month columns and Chinese/Japanese/English headers are detected automatically)<input type="file" accept=".xlsx,.xls,.csv,text/csv" onChange={importFile} /></label>
      {summary && !summary.error && (
        <div className="warn">Header row {summary.headerRow} ({summary.layout} layout) · months: {summary.monthColumns.join(', ') || 'from Month column'} · accepted {summary.accepted} · exceptions {summary.exceptions}
          {summary.unmapped.length > 0 && <> · ignored columns: {summary.unmapped.join(', ')}</>}</div>
      )}
      <div className="scroll">
        <table>
          <thead><tr><th>Customer</th><th>Part number</th>{months.map((m) => <th key={m}>{m}</th>)}<th className="num">Total</th></tr></thead>
          <tbody>
            {visible.map((l) => (
              <tr key={`${l.customerId}|${l.partNo}`}>
                <td>{names.get(l.customerId) || l.customerId}</td><td>{l.partNo}</td>
                {months.map((m) => (
                  <td key={`${m}-${l.cells[m] ?? ''}`}>
                    <input className="cell" type="number" min="0" defaultValue={l.cells[m] ?? ''} onBlur={(e) => edit(l, m, e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
                  </td>
                ))}
                <td className="num"><b>{fmt(l.sum)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <p className="hint">No forecast rows{hideZero ? ' (zero rows hidden)' : ''}. Add a cell or import a file.</p>}
      </div>
    </section>
  );
}
