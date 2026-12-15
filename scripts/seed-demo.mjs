// Seeds a realistic demo dataset into the LOCAL SQLite database (default: data/demo.db).
// Usage: DB_PATH=data/demo.db node scripts/seed-demo.mjs
process.env.DB_PATH ||= 'data/demo.db';
const { db, initDb } = await import('../server/db.js');
initDb();

let seed = 42;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(Date.UTC(2026, 0 + i, 1)); return d.toISOString().slice(0, 7); });

db.exec(`DELETE FROM forecast_version_rows; DELETE FROM forecast_versions; DELETE FROM orders; DELETE FROM forecast_rows;
  DELETE FROM boms; DELETE FROM inventory; DELETE FROM products; DELETE FROM customers; DELETE FROM import_exceptions; DELETE FROM lead_times; DELETE FROM opportunities; DELETE FROM activities;`);

const customers = ['Acme Industrial', 'Borealis Robotics', 'Cobalt Medical', 'Delta Logistics', 'Evergreen Retail', 'Fuji Automation'];
const insC = db.prepare('INSERT INTO customers (code, name, region) VALUES (?,?,?)');
customers.forEach((n, i) => insC.run(`C${i + 1}`, n, pick(['Asia', 'EMEA', 'Americas'])));
const cids = db.prepare('SELECT id FROM customers').all().map((r) => r.id);

const fgs = Array.from({ length: 8 }, (_, i) => `FG-${String(i + 1).padStart(3, '0')}`);
const subs = ['SUB-A', 'SUB-B', 'SUB-C'];
const parts = ['CPU-100', 'RAM-8G', 'SSD-256', 'PSU-65W', 'CASE-1U', 'PCB-MAIN', 'FAN-40', 'CABLE-SATA'];
const insP = db.prepare('INSERT INTO products (part_no, description) VALUES (?,?)');
for (const p of [...fgs, ...subs, ...parts]) insP.run(p, p.startsWith('FG') ? 'Finished good' : p.startsWith('SUB') ? 'Sub-assembly' : 'Component');

const insB = db.prepare('INSERT INTO boms (top_part_no, component_part_no, qty) VALUES (?,?,?)');
subs.forEach((s) => { insB.run(s, 'PCB-MAIN', 1); insB.run(s, pick(['CPU-100', 'RAM-8G']), pick([1, 2])); });
fgs.forEach((fg, i) => {
  insB.run(fg, subs[i % 3], 1); insB.run(fg, 'CASE-1U', 1); insB.run(fg, 'PSU-65W', 1);
  insB.run(fg, ['SSD-256', 'FAN-40', 'CABLE-SATA'][i % 3], pick([1, 2, 4]));
});

const insF = db.prepare('INSERT INTO forecast_rows (customer_id, part_no, month_key, qty) VALUES (?,?,?,?)');
const insO0 = db.prepare('INSERT INTO orders (order_no, customer_id, part_no, month_key, qty, status, order_date, requested_date) VALUES (?,?,?,?,?,?,?,?)');
const addD = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
// requested date lands inside the order month; ~1 in 4 orders is a short-notice order (needed within 5-12 days)
const insO = { run: (no, c, fg, m, q, st) => { const req = `${m}-${String(5 + Math.floor(rnd() * 22)).padStart(2, '0')}`; const short = rnd() < 0.25; insO0.run(no, c, fg, m, q, st, addD(req, short ? -(5 + Math.floor(rnd() * 8)) : -(30 + Math.floor(rnd() * 50))), req); } };
let so = 1000;
db.transaction(() => {
  for (const c of cids) {
    for (const fg of fgs.filter(() => rnd() < 0.55)) {
      const base = 50 + Math.floor(rnd() * 400);
      months.forEach((m, mi) => {
        const f = Math.round(base * (0.8 + rnd() * 0.5));
        insF.run(c, fg, m, f);
        if (mi < 4) { // nearer months already have orders
          const cover = mi === 0 ? 0.6 + rnd() * 0.6 : mi === 1 ? 0.3 + rnd() * 0.5 : rnd() * 0.3;
          const q = Math.round(f * cover);
          if (q > 0) insO.run(`SO-${so++}`, c, fg, m, q, pick(['Confirmed', 'Confirmed', 'Shipped', 'Pending']));
        }
      });
    }
  }
  insO.run(`SO-${so++}`, cids[0], 'FG-008', months[0], 90, 'Confirmed'); // unforecasted order
})();

const snap = (name, note) => {
  const rows = db.prepare('SELECT customer_id, part_no, month_key, qty FROM forecast_rows').all();
  const id = db.prepare('INSERT INTO forecast_versions (name, note, created_by, total_qty) VALUES (?,?,?,?)').run(name, note, 'demo', rows.reduce((s, r) => s + r.qty, 0)).lastInsertRowid;
  const ins = db.prepare('INSERT INTO forecast_version_rows VALUES (?,?,?,?,?)');
  rows.forEach((r) => ins.run(id, r.customer_id, r.part_no, r.month_key, r.qty));
};
snap('2026-01 baseline', 'First customer forecast');
// customers revise their forecast: some up, some down
db.prepare('SELECT id, customer_id, qty FROM forecast_rows').all().forEach((r) => {
  const k = r.customer_id === cids[0] ? 1.25 : r.customer_id === cids[2] ? 0.7 : 1 + (rnd() - 0.5) * 0.2;
  db.prepare('UPDATE forecast_rows SET qty=?, version_no=version_no+1 WHERE id=?').run(Math.round(r.qty * k), r.id);
});
snap('2026-02 revision', 'After customer review meeting');
db.prepare('SELECT id, qty FROM forecast_rows WHERE month_key>=?').all(months[3]).forEach((r) => db.prepare('UPDATE forecast_rows SET qty=? WHERE id=?').run(Math.round(r.qty * 1.1), r.id));

const insI = db.prepare('INSERT INTO inventory (part_no, on_hand) VALUES (?,?)');
[...parts, ...subs].forEach((p) => insI.run(p, Math.round(2000 + rnd() * 6000)));

const insL = db.prepare('INSERT INTO lead_times (part_no, lt_days, ship_days, note) VALUES (?,?,?,?)');
fgs.forEach((fg) => insL.run(fg, 5 + Math.floor(rnd() * 6), 2 + Math.floor(rnd() * 3), 'Assembly + test'));
subs.forEach((p) => insL.run(p, 3 + Math.floor(rnd() * 3), 0, 'Sub-assembly build'));
Object.entries({ 'CPU-100': 56, 'RAM-8G': 28, 'SSD-256': 35, 'PSU-65W': 21, 'CASE-1U': 14, 'PCB-MAIN': 42, 'FAN-40': 10, 'CABLE-SATA': 7 }).forEach(([p, d]) => insL.run(p, d, 0, 'Supplier quoted LT'));
const insA = db.prepare('INSERT INTO activities (customer_id, type, subject, notes, due_date, status, owner) VALUES (?,?,?,?,?,?,?)');
insA.run(cids[0], 'Meeting', 'Quarterly forecast review', 'Customer expects +25% in Q2', months[0] + '-28', 'Open', 'demo');
insA.run(cids[0], 'Call', 'Confirm rush order feasibility', null, '2026-01-05', 'Open', 'demo');
insA.run(cids[1], 'Email', 'Send revised delivery schedule', null, months[1] + '-10', 'Done', 'demo');

const insOpp = db.prepare('INSERT INTO opportunities (customer_id, name, part_no, month_key, qty, stage, probability, owner) VALUES (?,?,?,?,?,?,?,?)');
const STG = { Prospecting: 10, Qualification: 25, Proposal: 50, Negotiation: 75, 'Closed Won': 100, 'Closed Lost': 0 };
const stageNames = Object.keys(STG);
for (let i = 0; i < 14; i++) { const st = stageNames[i % 6]; insOpp.run(pick(cids), `New program ${i + 1}`, pick(fgs), months[1 + (i % 5)], 100 + Math.floor(rnd() * 900), st, STG[st], 'demo'); }

console.log(JSON.stringify({ db: process.env.DB_PATH, customers: cids.length, forecastRows: db.prepare('SELECT COUNT(*) c FROM forecast_rows').get().c, orders: db.prepare('SELECT COUNT(*) c FROM orders').get().c, versions: 2 }));
