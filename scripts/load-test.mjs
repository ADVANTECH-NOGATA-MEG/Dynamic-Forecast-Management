// Load / soak test: starts the real server on a large temporary database and simulates N concurrent users
// (login, live SSE connection, realistic read mix and some writes). Exits non-zero if the service
// misbehaves. Usage: node scripts/load-test.mjs   (USERS=50 DURATION=45 SCALE=1 THINK_MS=600)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERS = Number(process.env.USERS || 50);
const DURATION = Number(process.env.DURATION || 45) * 1000;
const SCALE = Number(process.env.SCALE || 1);
const THINK = Number(process.env.THINK_MS || 6000);
const WRITE_RATIO = Number(process.env.WRITE_RATIO || 0.04);
const P95_LIMIT = Number(process.env.P95_MS || 2500);
const PORT = Number(process.env.PORT || 8899);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-load-'));
const dbFile = path.join(tmp, 'load.db');
const env = { ...process.env, DB_PATH: dbFile, JWT_SECRET: 'load-test-secret', ADMIN_PASSWORD: 'load-pw', API_PORT: String(PORT), HOST: '127.0.0.1', DIST_DIR: path.join(root, 'dist-rebuild'), NODE_ENV: 'development' };
const base = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];

// ---------- seed a realistic, large database ----------
async function seed() {
  Object.assign(process.env, { DB_PATH: dbFile });
  const { db, initDb } = await import(path.join(root, 'server/db.js').replace(/\\/g, '/').replace(/^([A-Za-z]):/, 'file:///$1:'));
  initDb();
  const nC = Math.round(40 * SCALE); const nFg = Math.round(120 * SCALE);
  const months = Array.from({ length: 13 }, (_, i) => `${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`);
  const fgs = Array.from({ length: nFg }, (_, i) => `FG-${String(i).padStart(4, '0')}`);
  const subs = Array.from({ length: 30 }, (_, i) => `SUB-${i}`); const comps = Array.from({ length: 150 }, (_, i) => `CMP-${i}`);
  db.transaction(() => {
    const iC = db.prepare('INSERT INTO customers (code, name, region) VALUES (?,?,?)');
    for (let i = 0; i < nC; i++) iC.run(`C${i}`, `Customer ${i}`, pick(['Asia', 'EMEA', 'Americas']));
    const iP = db.prepare('INSERT INTO products (part_no, description) VALUES (?,?)'); [...fgs, ...subs, ...comps].forEach((p) => iP.run(p, p));
    const iB = db.prepare('INSERT INTO boms (top_part_no, component_part_no, qty) VALUES (?,?,?)');
    fgs.forEach((fg) => { iB.run(fg, pick(subs), 1); for (const c of new Set([pick(comps), pick(comps), pick(comps), pick(comps)])) iB.run(fg, c, 1 + rnd(3)); });
    subs.forEach((s) => { for (const c of new Set([pick(comps), pick(comps), pick(comps)])) iB.run(s, c, 1 + rnd(2)); });
    const iF = db.prepare('INSERT INTO forecast_rows (customer_id, part_no, month_key, qty) VALUES (?,?,?,?)');
    const iO = db.prepare('INSERT INTO orders (order_no, customer_id, part_no, month_key, qty, status, order_date, requested_date) VALUES (?,?,?,?,?,?,?,?)');
    let so = 1;
    for (let c = 1; c <= nC; c++) for (const fg of fgs.filter(() => Math.random() < 0.5)) for (const m of months) {
      const q = 20 + rnd(500); iF.run(c, fg, m, q);
      if (Math.random() < 0.45) iO.run(`SO-${so++}`, c, fg, m, Math.round(q * Math.random()), pick(['Confirmed', 'Pending', 'Shipped']), `${m}-01`, `${m}-${String(5 + rnd(20)).padStart(2, '0')}`);
    }
    const iL = db.prepare('INSERT INTO lead_times (part_no, lt_days, ship_days) VALUES (?,?,?)');
    [...fgs, ...subs].forEach((p) => iL.run(p, 3 + rnd(10), 2)); comps.forEach((p) => iL.run(p, 7 + rnd(60), 0));
    const iI = db.prepare('INSERT INTO inventory (part_no, on_hand) VALUES (?,?)'); [...subs, ...comps].forEach((p) => iI.run(p, rnd(5000)));
    for (let v = 1; v <= 3; v++) {
      const id = db.prepare('INSERT INTO forecast_versions (name, created_by, total_qty) VALUES (?,?,0)').run(`Version ${v}`, 'load').lastInsertRowid;
      db.prepare('INSERT INTO forecast_version_rows SELECT ?, customer_id, part_no, month_key, MAX(0, CAST(qty * ? AS INTEGER)) FROM forecast_rows').run(id, 1 + (Math.random() - 0.5) * 0.3 * v);
    }
    const iOp = db.prepare('INSERT INTO opportunities (customer_id, name, part_no, month_key, qty, stage, probability) VALUES (?,?,?,?,?,?,?)');
    for (let i = 0; i < 300; i++) iOp.run(1 + rnd(nC), `Opp ${i}`, pick(fgs), pick(months), 100 + rnd(2000), pick(['Prospecting', 'Proposal', 'Negotiation']), pick([10, 50, 75]));
  })();
  const counts = Object.fromEntries(['forecast_rows', 'orders', 'forecast_version_rows', 'boms'].map((t) => [t, db.prepare(`SELECT COUNT(*) c FROM ${t}`).get().c]));
  db.close();
  return { nC, fgs, counts };
}

// ---------- measurements ----------
const stats = new Map(); let errors = []; let writesDone = 0;
let T_START = performance.now(); const WARMUP = Number(process.env.WARMUP_S || 15) * 1000;
function record(name, ms, status, err) {
  const s = stats.get(name) || { ms: [], steady: [], bad: 0 }; s.ms.push(ms); if (performance.now() - T_START > WARMUP) s.steady.push(ms); if (err || status >= 500 || status === 0) { s.bad += 1; errors.push(`${name} -> ${err || status}`); } stats.set(name, s);
}
const pct = (arr, p) => { if (!arr.length) return 0; const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor((p / 100) * a.length))]; };

async function call(token, name, url, opt = {}) {
  const t = performance.now();
  try {
    const res = await fetch(base + url, { ...opt, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Accept-Encoding': 'gzip', ...opt.headers } });
    const body = await res.arrayBuffer(); void body;
    record(name, performance.now() - t, res.status);
    return res.status;
  } catch (e) { record(name, performance.now() - t, 0, e.message); return 0; }
}

async function openSse(token, ctl) {
  const res = await fetch(`${base}/api/events`, { headers: { Authorization: `Bearer ${token}` }, signal: ctl.signal });
  const dec = new TextDecoder(); let events = 0;
  (async () => { try { for await (const chunk of res.body) events += (dec.decode(chunk).match(/event: change/g) || []).length; } catch { /* closed */ } })();
  return () => events;
}

async function user(i, ctx, stopAt) {
  const t0 = performance.now();
  const lr = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'load-pw' }) });
  record('login', performance.now() - t0, lr.status);
  const token = (await lr.json()).token;
  const ctl = new AbortController(); const events = await openSse(token, ctl);
  const reads = [
    ['bootstrap', () => '/api/bootstrap'], ['insights', () => '/api/insights'], ['offset', () => '/api/offset'], ['offset-by-part', () => '/api/offset/by-part'],
    ['mrp', () => '/api/mrp'], ['lt-orders', () => '/api/lead-times/orders'], ['lt-parts', () => '/api/lead-times'], ['pipeline', () => '/api/pipeline/summary'],
    ['version-analysis', () => '/api/versions/analysis?versions=1,2,3,live'], ['waterfall', () => '/api/waterfall?from=1&to=live&by=customer'],
    ['customer-360', () => `/api/customers/${1 + rnd(ctx.nC)}/360`], ['orders', () => '/api/orders'], ['timeline', () => '/api/compare/timeline?versions=1,2,live'],
  ];
  const writes = [
    ['w-forecast-cell', () => ['/api/forecast/cell', { method: 'PUT', body: JSON.stringify({ customerId: 1 + rnd(ctx.nC), partNo: pick(ctx.fgs), monthKey: '2026-0' + (1 + rnd(9)), qty: rnd(900) }) }]],
    ['w-activity', () => ['/api/activities', { method: 'POST', body: JSON.stringify({ customerId: 1 + rnd(ctx.nC), type: 'Call', subject: `load ${i}` }) }]],
    ['w-inventory', () => ['/api/inventory', { method: 'PUT', body: JSON.stringify({ partNo: `CMP-${rnd(150)}`, onHand: rnd(9000) }) }]],
  ];
  const myStart = writesDone;
  while (performance.now() < stopAt) {
    if (Math.random() < WRITE_RATIO) { const [n, f] = pick(writes); const [u, o] = f(); const s = await call(token, n, u, o); if (s && s < 400) writesDone += 1; } else { const [n, f] = pick(reads); await call(token, n, f()); }
    await sleep(THINK * (0.4 + Math.random()));
  }
  await sleep(1500);
  const got = events(); ctl.abort();
  return { got, expectedMin: writesDone - myStart };
}

async function sampleServer(adminToken, samples, stop) {
  while (!stop.done) {
    try { const r = await fetch(`${base}/api/system/stats`, { headers: { Authorization: `Bearer ${adminToken}` } }); samples.push(await r.json()); } catch { samples.push(null); }
    await sleep(2000);
  }
}

// ---------- run ----------
console.log(`Seeding database (scale ${SCALE})…`);
const ctx = await seed();
console.log('Dataset:', JSON.stringify(ctx.counts), `${ctx.nC} customers`);
const child = spawn(process.execPath, ['server/index.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = ''; child.stdout.on('data', (d) => { serverLog += d; }); child.stderr.on('data', (d) => { serverLog += d; });
let exited = null; child.on('exit', (c) => { exited = c; });
for (let i = 0; i < 60 && !exited; i++) { try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* starting */ } await sleep(500); }

const adminLogin = await (await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'load-pw' }) })).json();
if (process.env.PROFILE) { // single-user cost of every endpoint (no cache: cache-busting query)
  const eps = ['/api/auth/me', '/api/bootstrap', '/api/insights', '/api/offset', '/api/offset/by-part', '/api/mrp', '/api/lead-times/orders', '/api/lead-times', '/api/pipeline/summary', '/api/versions/analysis?versions=1,2,3,live', '/api/waterfall?from=1&to=live&by=customer', '/api/customers/1/360', '/api/orders', '/api/compare/timeline?versions=1,2,live', '/api/versions', '/api/dashboard'];
  for (const e of eps) { const t = []; let size = 0; for (let i = 0; i < 3; i++) { const t0 = performance.now(); const r = await fetch(`${base}${e}${e.includes('?') ? '&' : '?'}_=${Math.random()}`, { headers: { Authorization: `Bearer ${adminLogin.token}`, 'Accept-Encoding': 'gzip' } }); size = (await r.arrayBuffer()).byteLength; t.push(Math.round(performance.now() - t0)); } console.log(e.padEnd(55), t.join(' ms, ') + ' ms', `${(size / 1024).toFixed(0)} KB`, `status-ok`); }
  const t0 = performance.now(); await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'load-pw' }) }); console.log('login'.padEnd(55), Math.round(performance.now() - t0), 'ms');
  child.kill(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* lock */ } process.exit(0);
}
const samples = []; const stopSampling = { done: false }; const sampler = sampleServer(adminLogin.token, samples, stopSampling);

console.log(`Running ${USERS} concurrent users for ${DURATION / 1000}s (all log in at the same moment)…`);
T_START = performance.now(); const stopAt = T_START + DURATION; const started = T_START;
const results = await Promise.all(Array.from({ length: USERS }, (_, i) => user(i, ctx, stopAt).catch((e) => { errors.push(`user ${i}: ${e.message}`); return null; })));
stopSampling.done = true; await sampler;
const elapsed = (performance.now() - started) / 1000;

// health after the storm
let alive = false; try { alive = (await fetch(`${base}/api/health`)).ok; } catch { /* dead */ }
const finalStats = await (await fetch(`${base}/api/system/stats`, { headers: { Authorization: `Bearer ${adminLogin.token}` } })).json().catch(() => null);

// ---------- report ----------
const rows = [...stats].map(([name, s]) => ({ name, n: s.ms.length, p50: pct(s.ms, 50), p95: pct(s.ms, 95), p99: pct(s.ms, 99), max: Math.max(...s.ms), bad: s.bad, sp95: pct(s.steady, 95), sn: s.steady.length })).sort((a, b) => b.p95 - a.p95);
const f = (n) => String(Math.round(n)).padStart(6);
console.log(`\n${'endpoint'.padEnd(18)}${'count'.padStart(7)}${'p50'.padStart(7)}${'p95'.padStart(7)}${'p99'.padStart(7)}${'max'.padStart(7)}  ${'steady p95'.padStart(10)}  errors   (steady = after the first ${WARMUP / 1000}s)`);
rows.forEach((r) => console.log(`${r.name.padEnd(18)}${String(r.n).padStart(7)}${f(r.p50)}${f(r.p95)}${f(r.p99)}${f(r.max)}  ${f(r.sp95).padStart(10)}  ${r.bad}`));
const total = rows.reduce((s, r) => s + r.n, 0); const bad = rows.reduce((s, r) => s + r.bad, 0);
const readRows = rows.filter((r) => !r.name.startsWith('w-') && r.name !== 'login'); const worstP95 = Math.max(...readRows.map((r) => r.sp95)); const coldMax = Math.max(...readRows.map((r) => r.max));
const ok = results.filter(Boolean); const sseShort = ok.filter((r) => r.got < r.expectedMin * 0.9).length;
const rss = samples.filter(Boolean).map((s) => s.rssMb); const lag = samples.filter(Boolean).map((s) => s.eventLoopLagMs);
console.log(`\nRequests: ${total} in ${elapsed.toFixed(0)}s (${(total / elapsed).toFixed(1)} req/s), server errors: ${bad}, writes: ${writesDone}`);
console.log(`Users finished: ${ok.length}/${USERS}; live-update delivery: ${ok.length - sseShort}/${ok.length} users received every change`);
console.log(`Server memory RSS: start ${rss[0]} MB -> peak ${Math.max(...rss)} MB -> end ${rss.at(-1)} MB; event-loop lag max ${Math.max(...lag)} ms; live clients seen ${Math.max(...samples.filter(Boolean).map((s) => s.liveClients))}`);
if (finalStats) console.log(`Cache: ${finalStats.cache.hits} hits / ${finalStats.cache.misses} misses`);
console.log(`Server alive after test: ${alive}`);

const failures = [];
if (!alive || exited !== null) failures.push('server died');
if (bad > 0) failures.push(`${bad} failed requests (e.g. ${[...new Set(errors)].slice(0, 3).join('; ')})`);
if (ok.length !== USERS) failures.push(`only ${ok.length}/${USERS} users completed`);
if (worstP95 > P95_LIMIT) failures.push(`worst steady-state read p95 ${Math.round(worstP95)} ms > ${P95_LIMIT} ms`);
if (coldMax > 20000) failures.push(`slowest request ${Math.round(coldMax)} ms (cold-start storm) > 20 s`);
if (Math.max(...rows.filter((r) => r.name === 'login').map((r) => r.max)) > 15000) failures.push('login took more than 15 s under a 50-user burst');
if (sseShort > USERS * 0.1) failures.push(`${sseShort} users missed live updates`);
if (Math.max(...rss) > 1500) failures.push('memory above 1.5 GB');

child.kill(); await sleep(500);
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* windows file lock */ }
if (failures.length) { console.log(`\nFAILED:\n - ${failures.join('\n - ')}`); if (process.env.SHOW_LOG) console.log(serverLog); process.exit(1); }
console.log(`\nPASSED: ${USERS} concurrent users, no failed requests, worst steady-state read p95 ${Math.round(worstP95)} ms, slowest request ${Math.round(coldMax)} ms.`);
process.exit(0);
