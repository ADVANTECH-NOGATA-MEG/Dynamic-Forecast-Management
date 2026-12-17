import React, { useState } from 'react';
import { apiFetch } from '../config/api.js';
import { parseCsvObjects } from '../lib/csv.js';

// Generic CSV import button: parses with an alias table and posts { rows } to `endpoint`.
export default function CsvImport({ endpoint, aliases, required, label, example, onDone, onError }) {
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      const { rows, missing } = parseCsvObjects(await file.text(), aliases);
      const lacking = missing.filter((m) => required.includes(m));
      if (lacking.length) throw new Error(`Missing column(s): ${lacking.join(', ')}. Expected header: ${example}`);
      if (!rows.length) throw new Error('The file has no data rows.');
      const r = await apiFetch(endpoint, { method: 'POST', body: JSON.stringify({ rows }) });
      onDone(r);
    } catch (err) { onError(err.message); } finally { setBusy(false); }
  };
  return <label className="file">{busy ? 'Importing…' : label}<input type="file" accept=".csv,text/csv" onChange={pick} disabled={busy} /><small>Header: {example}</small></label>;
}
