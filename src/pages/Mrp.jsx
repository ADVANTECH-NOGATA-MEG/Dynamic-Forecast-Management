import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import { Notice } from '../components/ui.jsx';
import { fmt, qs, useApi } from '../lib/hooks.js';
import { downloadCsv } from '../lib/csv.js';

export default function Mrp() {
  const [f, setF] = useState({ from: '', to: '', basis: '' });
  const [tick, setTick] = useState(0);
  const [err, setErr] = useState('');
  const { data, error, loading } = useApi(`/api/mrp${qs(f)}`, [tick]);
  const [onlyShort, setOnlyShort] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const saveStock = async (partNo, value) => {
    setErr('');
    try { await apiFetch('/api/inventory', { method: 'PUT', body: JSON.stringify({ partNo, onHand: Number(value) }) }); setTick((t) => t + 1); } catch (e) { setErr(e.message); }
  };
  const comps = (data?.components || []).filter((c) => !onlyShort || c.shortage > 0);
  const months = data?.months || [];
  return (
    <section className="panel">
      <h2>Material forecast (BOM explosion)</h2>
      <p className="hint">Finished-good demand is exploded through the multi-level BOM into component demand per month, then checked against on-hand stock.</p>
      <Notice error={err || error} />
      <div className="inline">
        <select value={f.basis} onChange={set('basis')}>
          <option value="">Automatic (forecast not yet ordered; orders only when there is no forecast)</option>
          <option value="remaining">Demand = remaining forecast (not yet ordered)</option>
          <option value="forecast">Demand = full forecast</option>
          <option value="total">Demand = remaining forecast + orders</option>
        </select>
        <input placeholder="From (YYYY-MM)" value={f.from} onChange={set('from')} />
        <input placeholder="To (YYYY-MM)" value={f.to} onChange={set('to')} />
        <label className="chk"><input type="checkbox" checked={onlyShort} onChange={(e) => setOnlyShort(e.target.checked)} /> Shortages only</label>
        <button className="ghost" disabled={!comps.length} onClick={() => downloadCsv('material-forecast.csv', ['Component', ...months, 'Total', 'On hand', 'Balance', 'Shortage', 'First short month', 'Risk score', 'Risk band', 'Reasoning', 'Top drivers'], comps.map((c) => [c.partNo, ...months.map((m) => c.months[m] || 0), c.total, c.onHand, c.balance, c.shortage, c.firstShortMonth || '', c.risk.score, c.risk.band, c.risk.reason, c.drivers.map((x) => x.fg).join(' / ')]))}>Export CSV</button>
      </div>
      {data?.warnings.map((w) => <div className="error" key={w}>{w}</div>)}
      {data?.noBom.length > 0 && <div className="warn">No BOM defined for: {data.noBom.join(', ')} — their materials are not included.</div>}
      {loading && !data ? 'Loading…' : (
        <div className="scroll"><table>
          <thead><tr><th>Component</th>{months.map((m) => <th key={m} className="num">{m}</th>)}<th className="num">Total</th><th className="num">On hand</th><th className="num">Balance</th><th>Risk</th><th>Top drivers</th><th>Status</th></tr></thead>
          <tbody>{comps.map((c) => (
            <tr key={c.partNo} className={c.shortage ? 'row-short' : ''}>
              <td>{c.partNo}</td>{months.map((m) => <td key={m} className="num">{fmt(c.months[m] || 0)}</td>)}
              <td className="num"><b>{fmt(c.total)}</b></td>
              <td className="num"><input className="cell" type="number" min="0" defaultValue={c.onHand} key={`${c.partNo}-${c.onHand}`} onBlur={(e) => Number(e.target.value) !== c.onHand && saveStock(c.partNo, e.target.value)} /></td>
              <td className={`num ${c.balance < 0 ? 'neg' : ''}`}>{fmt(c.balance)}</td>
              <td><span className={`badge band-${c.risk.band}`} title={c.risk.reason}>{c.risk.band} {c.risk.score}</span></td>
              <td className="hint">{c.drivers.map((x) => x.fg).join(', ') || '-'}{c.driverCount > 3 ? ` +${c.driverCount - 3}` : ''}</td>
              <td>{c.shortage ? <span className="badge b-over">Short {fmt(c.shortage)} from {c.firstShortMonth}</span> : <span className="badge b-covered">OK</span>}</td>
            </tr>))}</tbody>
        </table>{!comps.length && <p className="hint">No component demand. Add BOMs and forecast first.</p>}</div>
      )}
    </section>
  );
}
