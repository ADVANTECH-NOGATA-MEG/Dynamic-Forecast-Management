// Link to the RFQ-BOM-Control system: its SQLite file is opened READ-ONLY and its BOMs are mirrored here.
// RFQ BOM items are levelled: 1 = the model, 2 = its parts, 3 = parts of the level-2 sub-assembly above them.
import fs from 'node:fs';
import Database from 'better-sqlite3';

const norm = (s) => String(s ?? '').trim();

export function readRfqBoms(dbPath) {
  if (!fs.existsSync(dbPath) || !fs.statSync(dbPath).isFile()) throw new Error(`RFQ database not found: ${dbPath}`);
  const rfq = new Database(dbPath, { readonly: true, fileMustExist: true });
  try {
    if (!rfq.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='boms'").get()) throw new Error('This file has no BOM table (is it the RFQ system database?)');
    const latest = new Map(); // newest saved BOM per model
    for (const r of rfq.prepare('SELECT data FROM boms').all()) {
      let d; try { d = JSON.parse(r.data); } catch { continue; }
      const top = norm(d.top_part_no); if (!top) continue;
      const cur = latest.get(top); if (!cur || String(d.updated_at) > String(cur.updated_at)) latest.set(top, d);
    }
    const edges = new Map(); const products = new Map(); const children = new Map(); // children: top -> Set(component) for removing stale lines
    for (const [top, d] of latest) {
      products.set(top, d.description || d.name || ''); let lastL2 = top;
      for (const it of d.items || []) {
        const part = norm(it.partNo); const qty = Number(it.qty);
        if (!part || it.level === 1 || !(qty > 0)) continue;
        const owner = it.level === 3 ? lastL2 : top;
        if (it.level === 2) lastL2 = part;
        if (part === owner) continue;
        const key = `${owner}\u0000${part}`; edges.set(key, (edges.get(key) || 0) + qty); // same part twice under one parent: add up
        if (!children.has(owner)) children.set(owner, new Set()); children.get(owner).add(part);
        if (!products.has(part)) products.set(part, it.description || '');
      }
    }
    const rows = [...edges].map(([k, qty], i) => { const [topPartNo, componentPartNo] = k.split('\u0000'); return { rowRef: String(i + 1), topPartNo, componentPartNo, qty }; });
    return { models: latest.size, rows, products, children, tops: [...latest.keys()] };
  } finally { rfq.close(); }
}
