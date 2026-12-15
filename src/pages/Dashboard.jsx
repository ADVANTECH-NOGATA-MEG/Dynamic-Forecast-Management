import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../config/api.js';

const Metric = ({ title, value }) => <section className="metric"><small>{title}</small><strong>{value}</strong></section>;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { apiFetch('/api/bootstrap').then(setData).catch((e) => setError(e.message)); }, []);
  const totals = useMemo(() => {
    const t = new Map();
    for (const r of data?.forecastRows || []) t.set(r.monthKey, (t.get(r.monthKey) || 0) + r.qty);
    return [...t.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }));
  }, [data]);
  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="panel">Loading…</div>;
  const max = Math.max(1, ...totals.map(([, v]) => v));
  return (
    <>
      <div className="grid">
        <Metric title="Active customers" value={data.customers.filter((c) => !c.isDeleted).length} />
        <Metric title="Products" value={data.products.length} />
        <Metric title="Forecast cells" value={data.forecastRows.length} />
        <Metric title="BOM rows" value={data.boms.length} />
      </div>
      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Forecast quantity by month</h2>
        {!totals.length ? 'No forecast data yet.' : (
          <div className="bars">{totals.map(([m, v]) => (
            <div key={m} className="bar"><div style={{ height: `${(v / max) * 100}%` }} title={`${m}: ${v}`} /><span>{m}</span><small>{v}</small></div>
          ))}</div>
        )}
      </section>
    </>
  );
}
