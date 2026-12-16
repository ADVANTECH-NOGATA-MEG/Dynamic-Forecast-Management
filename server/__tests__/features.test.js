// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server; let base; let token; let tmpDir; let c1; let c2;

const call = async (url, { method = 'GET', body } = {}) => {
  const headers = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, data: await res.json().catch(() => null) };
};

beforeAll(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-feat-'));
  process.env.DB_PATH = path.join(tmpDir, 'f.db');
  process.env.ADMIN_PASSWORD = 'pw-feat';
  process.env.JWT_SECRET = 'secret-feat';
  const { createApp } = await import('../app.js');
  server = await new Promise((r) => { const s = createApp().listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  const login = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'pw-feat' }) });
  token = (await login.json()).token;
  c1 = (await call('/api/customers', { method: 'POST', body: { code: 'C1', name: 'Alpha' } })).data.id;
  c2 = (await call('/api/customers', { method: 'POST', body: { code: 'C2', name: 'Beta' } })).data.id;
  for (const p of ['FG-1', 'FG-2', 'SUB', 'CHIP']) await call('/api/products', { method: 'POST', body: { partNo: p } });
}, 60000);

afterAll(async () => {
  await new Promise((r) => server.close(r));
  (await import('../db.js')).db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const setCell = (customerId, partNo, monthKey, qty) => call('/api/forecast/cell', { method: 'PUT', body: { customerId, partNo, monthKey, qty } });

describe('orders import + offset', () => {
  it('imports orders by code, records bad rows as exceptions', async () => {
    await setCell(c1, 'FG-1', '2026-01', 100);
    await setCell(c2, 'FG-1', '2026-01', 40);
    const r = await call('/api/orders/import', { method: 'POST', body: { rows: [
      { orderNo: 'SO1', customerCode: 'C1', partNo: 'FG-1', monthKey: '2026-01', qty: 70 },
      { orderNo: 'SO2', customerId: c2, partNo: 'FG-1', monthKey: '2026-01', qty: 55 },
      { orderNo: 'SO3', customerCode: 'NOPE', partNo: 'FG-1', monthKey: '2026-01', qty: 1 },
      { orderNo: 'SO4', customerCode: 'C1', partNo: 'GHOST', monthKey: '2026-01', qty: 1 },
      { orderNo: 'SO5', customerCode: 'C1', partNo: 'FG-1', monthKey: 'Jan', qty: 1 },
      { customerCode: 'C1', partNo: 'FG-1', monthKey: '2026-01', qty: 1 },
    ] } });
    expect(r.data).toMatchObject({ imported: 2, rejected: 4 });
    const ex = await call('/api/import-exceptions');
    expect(ex.data.map((e) => e.error)).toEqual(expect.arrayContaining(['Customer not found', 'Product not found', 'Invalid month (expected YYYY-MM)', 'Missing orderNo']));
  });

  it('re-importing the same order updates instead of duplicating', async () => {
    await call('/api/orders/import', { method: 'POST', body: { rows: [{ orderNo: 'SO1', customerCode: 'C1', partNo: 'FG-1', monthKey: '2026-01', qty: 80 }] } });
    const o = (await call('/api/orders')).data.filter((x) => x.orderNo === 'SO1');
    expect(o).toHaveLength(1); expect(o[0].qty).toBe(80);
  });

  it('offsets orders against forecast with filters', async () => {
    const r = (await call('/api/offset?from=2026-01&to=2026-01')).data;
    const a = r.rows.find((x) => x.customerId === c1); const b = r.rows.find((x) => x.customerId === c2);
    expect(a).toMatchObject({ forecast: 100, orders: 80, remaining: 20, status: 'open' });
    expect(b).toMatchObject({ forecast: 40, orders: 55, excess: 15, status: 'over' });
    expect(r.summary).toMatchObject({ forecast: 140, orders: 135 });
    expect((await call(`/api/offset?customerId=${c2}`)).data.rows).toHaveLength(1);
    expect((await call('/api/offset?status=covered')).data.rows).toHaveLength(0);
  });

  it('cancelled orders stop consuming forecast', async () => {
    const id = (await call('/api/orders')).data.find((x) => x.orderNo === 'SO2').id;
    expect((await call(`/api/orders/${id}/status`, { method: 'PUT', body: { status: 'Bogus' } })).status).toBe(400);
    await call(`/api/orders/${id}/status`, { method: 'PUT', body: { status: 'Cancelled' } });
    const b = (await call(`/api/offset?customerId=${c2}`)).data.rows[0];
    expect(b).toMatchObject({ orders: 0, remaining: 40, status: 'untouched' });
  });
});

describe('versions + waterfall', () => {
  let v1; let v2;
  it('snapshots the live forecast and rejects empty names', async () => {
    expect((await call('/api/versions', { method: 'POST', body: { name: '' } })).status).toBe(400);
    v1 = (await call('/api/versions', { method: 'POST', body: { name: 'v1', note: 'baseline' } })).data.id;
    expect(v1).toBeTruthy();
  });
  it('is immune to later forecast changes and compares to live', async () => {
    await setCell(c1, 'FG-1', '2026-01', 150);
    await setCell(c2, 'FG-2', '2026-02', 25);
    expect((await call(`/api/versions/${v1}`)).data.rows.find((r) => r.customerId === c1).qty).toBe(100);
    const w = (await call(`/api/waterfall?from=${v1}&to=live&by=customer`)).data;
    expect(w).toMatchObject({ start: 140, end: 215, change: 75 });
    expect(w.steps.map((s) => s.label)).toEqual(expect.arrayContaining(['Alpha', 'Beta']));
    expect(w.bars.at(-1)).toMatchObject({ label: 'End', value: 215 });
  });
  it('compares two versions and supports by=part/month', async () => {
    v2 = (await call('/api/versions', { method: 'POST', body: { name: 'v2' } })).data.id;
    expect((await call(`/api/waterfall?from=${v1}&to=${v2}`)).data.change).toBe(75);
    expect((await call(`/api/waterfall?from=${v1}&to=${v2}&by=part`)).data.steps.map((s) => s.label)).toEqual(expect.arrayContaining(['FG-1', 'FG-2']));
    expect((await call(`/api/waterfall?from=${v1}&to=${v2}&by=month&month=2026-02`)).data.change).toBe(25);
    expect((await call('/api/waterfall?from=9999&to=live')).status).toBe(404);
  });
  it('deletes a version', async () => {
    expect((await call(`/api/versions/${v2}?override=retention`, { method: 'DELETE' })).data.ok).toBe(true);
    expect((await call(`/api/versions/${v2}`)).status).toBe(404);
  });
});

describe('BOM + MRP', () => {
  it('imports BOM rows and rejects bad ones', async () => {
    const r = await call('/api/boms/import', { method: 'POST', body: { rows: [
      { topPartNo: 'FG-1', componentPartNo: 'SUB', qty: 2 }, { topPartNo: 'SUB', componentPartNo: 'CHIP', qty: 3 },
      { topPartNo: 'FG-2', componentPartNo: 'CHIP', qty: 1 }, { topPartNo: 'X', componentPartNo: 'X', qty: 1 }, { topPartNo: 'FG-1', componentPartNo: 'Y', qty: 0 },
    ] } });
    expect(r.data).toMatchObject({ imported: 3, rejected: 2 });
  });
  it('explodes remaining demand and flags shortages vs stock', async () => {
    await call('/api/inventory', { method: 'PUT', body: { partNo: 'CHIP', onHand: 100 } });
    expect((await call('/api/inventory', { method: 'PUT', body: { partNo: 'CHIP', onHand: -1 } })).status).toBe(400);
    // 2026-01: FG-1 remaining = (150-80) + 40 = 110 ; 2026-02: FG-2 = 25
    const r = (await call('/api/mrp?basis=remaining')).data;
    const chip = r.components.find((c) => c.partNo === 'CHIP');
    expect(r.components.find((c) => c.partNo === 'SUB').months['2026-01']).toBe(220);
    expect(chip.months).toEqual({ '2026-01': 660, '2026-02': 25 });
    expect(chip).toMatchObject({ onHand: 100, shortage: 585, firstShortMonth: '2026-01' });
    const total = (await call('/api/mrp?basis=total')).data.components.find((c) => c.partNo === 'CHIP');
    expect(total.total).toBeGreaterThanOrEqual(chip.total);
  });
  it('deleting a customer also removes its orders', async () => {
    await call(`/api/customers/${c1}?override=retention`, { method: 'DELETE' });
    expect((await call('/api/orders')).data.some((o) => o.customerId === c1)).toBe(false);
  });
  it('clears import exceptions', async () => {
    expect((await call('/api/import-exceptions?source=bom-import', { method: 'DELETE' })).data.deleted).toBe(2);
    expect((await call('/api/import-exceptions', { method: 'DELETE' })).data.ok).toBe(true);
    expect((await call('/api/import-exceptions')).data).toHaveLength(0);
  });
});

describe('insights, by-part offset, timeline, risk, backup', () => {
  it('computes insights: at-risk customers, heatmap and rule findings', async () => {
    const r = (await call('/api/insights')).data;
    expect(r.kpis.totalForecast).toBeGreaterThan(0);
    expect(r.kpis.netUncovered).toBeGreaterThan(0);
    expect(r.heatmap.rows.length).toBeGreaterThan(0);
    expect(Array.isArray(r.findings)).toBe(true);
    expect(r.regions.length).toBeGreaterThan(0);
  });

  it('by-part offset has gross/orders/net rows and cumulative net', async () => {
    const r = (await call('/api/offset/by-part')).data;
    expect(r.months.length).toBeGreaterThan(0);
    const p = r.parts[0];
    expect(p.totals.net).toBeLessThanOrEqual(p.totals.gross);
    const last = r.months.at(-1);
    expect(r.all.cumulativeNet[last]).toBe(r.months.reduce((s, m) => s + r.all.net[m], 0));
  });

  it('timeline compares versions with the live forecast', async () => {
    const v = (await call('/api/versions')).data[0].id;
    const t = (await call(`/api/compare/timeline?versions=${v},live`)).data;
    expect(t.series).toHaveLength(2);
    expect(t.data[0]).toHaveProperty('Live forecast');
    expect((await call('/api/compare/timeline?versions=9999')).status).toBe(404);
  });

  it('mrp rows carry a risk score and top drivers', async () => {
    const c = (await call('/api/mrp')).data.components.find((x) => x.partNo === 'CHIP');
    expect(c.risk.score).toBeGreaterThanOrEqual(0);
    expect(['Stable', 'Moderate', 'High', 'Critical']).toContain(c.risk.band);
    expect(c.drivers.length).toBeGreaterThan(0);
  });

  it('backs up and restores the database', async () => {
    const backup = (await call('/api/backup')).data;
    expect(backup.tables.products.length).toBeGreaterThan(0);
    const before = (await call('/api/bootstrap')).data;
    await call('/api/products', { method: 'POST', body: { partNo: 'TEMP-ONLY' } });
    expect((await call('/api/restore', { method: 'POST', body: { nope: 1 } })).status).toBe(400);
    expect((await call('/api/restore', { method: 'POST', body: backup })).data.ok).toBe(true);
    const after = (await call('/api/bootstrap')).data;
    expect(after.products.some((p) => p.partNo === 'TEMP-ONLY')).toBe(false);
    expect(after.products.length).toBe(before.products.length);
    expect(after.forecastRows.length).toBe(before.forecastRows.length);
  });
});

describe('lead time and customer 360', () => {
  let lc;
  beforeAll(async () => {
    lc = (await call('/api/customers', { method: 'POST', body: { code: 'LC1', name: 'LT Customer' } })).data.id;
    for (const p of ['LT-FG', 'LT-SUB', 'LT-RM1', 'LT-RM2']) await call('/api/products', { method: 'POST', body: { partNo: p } });
    await call('/api/boms/import', { method: 'POST', body: { rows: [
      { topPartNo: 'LT-FG', componentPartNo: 'LT-SUB', qty: 1 }, { topPartNo: 'LT-FG', componentPartNo: 'LT-RM1', qty: 2 },
      { topPartNo: 'LT-SUB', componentPartNo: 'LT-RM2', qty: 1 }] } });
    for (const [partNo, ltDays, shipDays] of [['LT-FG', 5, 2], ['LT-SUB', 4, 0], ['LT-RM1', 10, 0], ['LT-RM2', 21, 0]]) await call('/api/lead-times', { method: 'PUT', body: { partNo, ltDays, shipDays } });
  });

  it('adds material critical path, production and shipping LT', async () => {
    const r = (await call('/api/lead-times/check?partNo=LT-FG&qty=10&useStock=0&orderDate=2026-03-01&requestedDate=2026-03-20')).data;
    // RM2 21d -> SUB +4 = 25d (beats RM1 10d) -> FG +5 = 30d -> ship +2 = 32d
    expect(r).toMatchObject({ totalDays: 32, materialDays: 25, productionDays: 5, shipDays: 2, earliest: '2026-04-02', verdict: 'short', slackDays: -13 });
    expect(r.criticalPath.map((p) => p.partNo)).toEqual(['LT-FG', 'LT-SUB', 'LT-RM2']);
    expect(r.bottleneck.partNo).toBe('LT-RM2');
  });

  it('stock removes a material from the critical path', async () => {
    await call('/api/inventory', { method: 'PUT', body: { partNo: 'LT-RM2', onHand: 1000 } });
    const r = (await call('/api/lead-times/check?partNo=LT-FG&qty=10&orderDate=2026-03-01&requestedDate=2026-03-20')).data;
    expect(r.totalDays).toBe(10 + 5 + 2); expect(r.bottleneck.partNo).toBe('LT-RM1'); expect(r.verdict).toBe('tight'); // earliest 03-18, asked 03-20
    await call('/api/inventory', { method: 'PUT', body: { partNo: 'LT-RM1', onHand: 1000 } });
    expect((await call('/api/lead-times/check?partNo=LT-FG&qty=10&orderDate=2026-03-01&requestedDate=2026-03-20')).data.totalDays).toBe(4 + 5 + 2);
    expect((await call('/api/lead-times/check?partNo=LT-FG&qty=1&useStock=0&orderDate=2026-03-01&requestedDate=2026-04-02')).data.verdict).toBe('tight');
  });

  it('validates input', async () => {
    expect((await call('/api/lead-times', { method: 'PUT', body: { partNo: 'LT-FG', ltDays: -1 } })).status).toBe(400);
    expect((await call('/api/lead-times', { method: 'PUT', body: { partNo: 'NOPE', ltDays: 1 } })).status).toBe(404);
    expect((await call('/api/lead-times/check?partNo=NOPE')).status).toBe(404);
  });

  it('flags short-notice open orders and ignores closed ones', async () => {
    await call('/api/orders/import', { method: 'POST', body: { rows: [
      { orderNo: 'LT1', customerCode: 'LC1', partNo: 'LT-FG', qty: 10, orderDate: '2026-03-01', requestedDate: '2026-03-05' },
      { orderNo: 'LT2', customerCode: 'LC1', partNo: 'LT-FG', qty: 10, orderDate: '2026-03-01', requestedDate: '2026-06-30' },
      { orderNo: 'LT3', customerCode: 'LC1', partNo: 'LT-FG', qty: 10, orderDate: '2026-03-01', requestedDate: '2026-03-05', status: 'Shipped' },
      { orderNo: 'LT4', customerCode: 'LC1', partNo: 'LT-FG', qty: 10, orderDate: '2026-03-01', requestedDate: '03/05' }] } });
    const r = (await call('/api/lead-times/orders')).data;
    const by = Object.fromEntries(r.orders.filter((o) => o.orderNo.startsWith('LT')).map((o) => [o.orderNo, o]));
    expect(by.LT1.verdict).toBe('short'); expect(by.LT1.shortByDays).toBeGreaterThan(0);
    expect(by.LT2.verdict).toBe('ok'); expect(by.LT3).toBeUndefined(); expect(by.LT4).toBeUndefined();
    expect(r.orders[0].verdict).toBe('short');
    expect(r.summary.short).toBeGreaterThanOrEqual(1);
  });

  it('customer 360 aggregates kpis and activities', async () => {
    const a = await call('/api/activities', { method: 'POST', body: { customerId: lc, type: 'Call', subject: 'Confirm Q2 forecast', dueDate: '2020-01-01' } });
    expect(a.status).toBe(201);
    expect((await call('/api/activities', { method: 'POST', body: { customerId: lc, subject: '' } })).status).toBe(400);
    let r = (await call(`/api/customers/${lc}/360`)).data;
    expect(r.customer.name).toBe('LT Customer'); expect(r.kpis.overdueTasks).toBe(1); expect(r.kpis.shortOrders).toBeGreaterThanOrEqual(1);
    await call(`/api/activities/${a.data.id}`, { method: 'PUT', body: { status: 'Done' } });
    r = (await call(`/api/customers/${lc}/360`)).data;
    expect(r.kpis.overdueTasks).toBe(0); expect(r.activities[0].status).toBe('Done');
    expect((await call('/api/customers/9999/360')).status).toBe(404);
    expect((await call(`/api/activities/${a.data.id}`, { method: 'DELETE' })).data.ok).toBe(true);
  });

  it('backup includes lead times and activities', async () => {
    const b = (await call('/api/backup')).data;
    expect(b.tables.lead_times.length).toBe(4);
    const legacy = Object.fromEntries(Object.entries(b.tables).filter(([k]) => k !== 'lead_times' && k !== 'activities'));
    expect((await call('/api/restore', { method: 'POST', body: { ...b, tables: legacy } })).data.ok).toBe(true);
  });
});

describe('opportunities and weighted pipeline', () => {
  let oc; let oid;
  beforeAll(async () => { oc = (await call('/api/customers', { method: 'POST', body: { code: 'OC1', name: 'Opp Customer' } })).data.id; });
  const mk = (b) => call('/api/opportunities', { method: 'POST', body: { customerId: oc, name: 'Deal', monthKey: '2026-07', qty: 1000, partNo: 'FG-1', ...b } });

  it('creates with the stage default probability and validates input', async () => {
    const r = await mk({ stage: 'Proposal' }); expect(r.status).toBe(201); oid = r.data.id;
    const list = (await call(`/api/opportunities?customerId=${oc}`)).data;
    expect(list[0]).toMatchObject({ stage: 'Proposal', probability: 50, category: 'Best Case', weightedQty: 500, customerName: 'Opp Customer' });
    for (const bad of [{ name: '' }, { stage: 'Nope' }, { monthKey: '2026-13' }, { qty: -1 }, { probability: 101 }, { partNo: 'NOPE' }, { customerId: 99999 }]) expect((await mk(bad)).status).toBeGreaterThanOrEqual(400);
  });

  it('moving stage resets probability unless set explicitly', async () => {
    await call(`/api/opportunities/${oid}`, { method: 'PUT', body: { stage: 'Negotiation' } });
    expect((await call(`/api/opportunities?customerId=${oc}`)).data[0].probability).toBe(75);
    await call(`/api/opportunities/${oid}`, { method: 'PUT', body: { stage: 'Negotiation', probability: 60 } });
    expect((await call(`/api/opportunities?customerId=${oc}`)).data[0].probability).toBe(60);
  });

  it('summarises weighted pipeline against forecast by month', async () => {
    const s = (await call('/api/pipeline/summary')).data;
    expect(s.kpis.weightedQty).toBeGreaterThanOrEqual(600); expect(s.kpis.commitQty).toBeGreaterThanOrEqual(1000);
    expect(s.months.find((m) => m.monthKey === '2026-07').Commit).toBe(600);
  });

  it('converts Closed Won to forecast exactly once and locks the quantity', async () => {
    expect((await call(`/api/opportunities/${oid}/convert`, { method: 'POST' })).status).toBe(409); // not won yet
    await call(`/api/opportunities/${oid}`, { method: 'PUT', body: { stage: 'Closed Won' } });
    const before = (await call('/api/bootstrap')).data.forecastRows.filter((r) => r.customerId === oc).length;
    expect((await call(`/api/opportunities/${oid}/convert`, { method: 'POST' })).data.ok).toBe(true);
    const rows = (await call('/api/bootstrap')).data.forecastRows.filter((r) => r.customerId === oc);
    expect(before).toBe(0); expect(rows).toEqual([expect.objectContaining({ partNo: 'FG-1', monthKey: '2026-07', qty: 1000 })]);
    expect((await call(`/api/opportunities/${oid}/convert`, { method: 'POST' })).status).toBe(409);
    expect((await call(`/api/opportunities/${oid}`, { method: 'PUT', body: { qty: 5 } })).status).toBe(409);
    const s = (await call('/api/pipeline/summary')).data; // converted win must not be double counted
    expect(s.months.find((m) => m.monthKey === '2026-07').Closed).toBe(0);
  });

  it('shows opportunities on customer 360 and in backups; delete works', async () => {
    const r2 = await mk({ stage: 'Qualification', name: 'Second' });
    const d = (await call(`/api/customers/${oc}/360`)).data;
    expect(d.opportunities).toHaveLength(2); expect(d.weightedPipeline).toBe(250);
    expect((await call('/api/backup')).data.tables.opportunities).toHaveLength(2);
    expect((await call(`/api/opportunities/${r2.data.id}`, { method: 'DELETE' })).data.ok).toBe(true);
    expect((await call('/api/opportunities/999999', { method: 'DELETE' })).status).toBe(404);
  });
});

describe('multi-version analysis api', () => {
  it('requires 2-8 known versions and returns an analysis', async () => {
    const vs = (await call('/api/versions')).data;
    expect((await call('/api/versions/analysis?versions=live')).status).toBe(400);
    expect((await call('/api/versions/analysis?versions=1,9999')).status).toBe(404);
    const id = (await call('/api/versions', { method: 'POST', body: { name: 'analysis-a' } })).data.id;
    const a = (await call(`/api/versions/analysis?versions=live,${id}`)).data;
    expect(a.versions).toHaveLength(2); expect(a.versions[1].name).toBe('Live forecast'); // live always last
    expect(a.stability).toBe(100); expect(vs).toBeDefined();
  });
});

describe('robustness: hostile and malformed input never takes the server down', () => {
  const H = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
  const alive = async () => expect((await fetch(`${base}/api/health`)).status).toBe(200);

  it('survives malformed JSON, oversized bodies and wrong types', async () => {
    expect((await fetch(`${base}/api/customers`, { method: 'POST', headers: H(), body: '{"name": ' })).status).toBe(400);
    expect((await fetch(`${base}/api/orders/import`, { method: 'POST', headers: H(), body: JSON.stringify({ rows: 'nope' }) })).status).toBe(400);
    expect((await fetch(`${base}/api/forecast/import`, { method: 'POST', headers: H(), body: JSON.stringify({ rows: [null, 5, 'x', {}, { customerId: {}, partNo: [] }] }) })).status).toBeLessThan(500);
    expect((await fetch(`${base}/api/customers`, { method: 'POST', headers: H(), body: JSON.stringify({ name: 'x'.repeat(6 * 1024 * 1024) }) })).status).toBe(413);
    await alive();
  });

  it('answers bad ids and filters with 4xx, never 5xx', async () => {
    for (const url of ['/api/customers/abc/360', '/api/customers/-1/360', '/api/versions/abc', '/api/versions/analysis?versions=a,b', '/api/waterfall?from=zzz&to=live',
      '/api/lead-times/check?partNo=', '/api/lead-times/check?partNo=FG-1&qty=NaN&requestedDate=bad', '/api/offset?from=%00&limit=-5', '/api/orders?limit=abc&q=%27%3B--', `/api/offset?partNo=${'a'.repeat(5000)}`]) {
      const r = await call(url); expect(r.status, url).toBeLessThan(500);
    }
    for (const [url, method] of [['/api/activities/abc', 'DELETE'], ['/api/opportunities/abc', 'PUT'], ['/api/orders/abc/status', 'PUT'], ['/api/opportunities/1e99/convert', 'POST']]) {
      const r = await call(url, { method, body: {} }); expect(r.status, url).toBeLessThan(500);
    }
    await alive();
  });

  it('cleans up after many abandoned live connections', async () => {
    const { clientCount } = await import('../events.js');
    const before = clientCount();
    const ctls = Array.from({ length: 60 }, () => new AbortController());
    await Promise.all(ctls.map((c) => fetch(`${base}/api/events`, { headers: { Authorization: `Bearer ${token}` }, signal: c.signal }).then((r) => r.body.getReader().read())));
    expect(clientCount()).toBe(before + 60);
    ctls.forEach((c) => c.abort());
    for (let i = 0; i < 40 && clientCount() > before; i++) await new Promise((r) => setTimeout(r, 50));
    expect(clientCount()).toBe(before);
    await alive();
  });
});

describe('data-analysis assistant', () => {
  const ask = async (q) => (await call(`/api/assistant?q=${encodeURIComponent(q)}`)).data;

  it('answers in the language of the question and picks the right intent', async () => {
    expect((await ask('目前整體狀況如何？')).intent).toBe('overview');
    const o = await ask('Give me an overview'); expect(o.intent).toBe('overview'); expect(o.text).toMatch(/Forecast .* orders/);
    expect((await ask('which customers are at risk?')).intent).toBe('risk');
    expect((await ask('哪些客戶是高風險')).text).toMatch(/客戶|涵蓋/);
    expect((await ask('有哪些短單？')).intent).toBe('short-orders');
    expect((await ask('哪些物料會缺料')).intent).toBe('materials');
    expect((await ask('機會加權預測是多少')).intent).toBe('pipeline');
    expect((await ask('預測缺口最大的機種')).intent).toBe('gap');
  });

  it('understands part numbers and customer names', async () => {
    const lt = await ask('LT-FG 交期多久？');
    expect(lt.intent).toBe('leadtime'); expect(lt.text).toMatch(/LT-FG.*\d+ 天/);
    const part = await ask('how is LT-FG doing'); expect(part.intent).toBe('part'); expect(part.table.columns).toHaveLength(4);
    const c = await ask('Opp Customer 的狀況'); expect(c.intent).toBe('customer'); expect(c.text).toContain('Opp Customer');
    expect((await ask('2026-07')).intent).toBe('month');
  });

  it('versions: needs a saved version, then explains the change', async () => {
    const r = await ask('最近版本有什麼變動？'); expect(r.intent).toBe('versions');
  });

  it('handles empty, unknown, oversized and hostile questions gracefully', async () => {
    expect((await ask('')).suggestions.length).toBeGreaterThan(0);
    expect((await ask('xyzzy blah')).intent).toBe('help');
    expect((await ask('a'.repeat(5000))).intent).toBeDefined();
    expect((await ask("'; DROP TABLE customers; --")).text).toBeTruthy();
    expect((await call('/api/customers')).status).toBeLessThan(500);
    expect((await fetch(`${base}/api/assistant?q=hi`)).status).toBe(401);
  });

  it('explains terms and usage, and attaches a calculation note to data answers', async () => {
    const c = await ask('涵蓋率是怎麼算的？'); expect(c.intent).toBe('explain'); expect(c.text).toMatch(/訂單數量 ÷ 預測數量/);
    expect((await ask('How is weighted forecast calculated?')).text).toMatch(/stage probability/);
    expect((await ask('短單怎麼算')).text).toMatch(/最早可出貨/);
    expect((await ask('這個系統怎麼用？')).intent).toBe('usage');
    expect((await ask('what is offset')).intent).toBe('explain');
    const o = await ask('Give me an overview'); expect(o.note).toMatch(/coverage/);
    expect((await ask('which orders are short notice')).note).toMatch(/Earliest ship/);
    expect((await ask('LT-FG 交期多久？')).intent).toBe('leadtime');
  });

  it('replies in the UI language when one is given', async () => {
    const zh = (await call(`/api/assistant?lang=zh-TW&q=${encodeURIComponent('Give me an overview')}`)).data;
    expect(zh.text).toMatch(/整體預測/);
    const en = (await call(`/api/assistant?lang=en&q=${encodeURIComponent('目前整體狀況如何？')}`)).data;
    expect(en.text).toMatch(/Forecast/);
  });

  it('keeps extra source columns with an order and returns them on the order detail', async () => {
    const cust = (await call('/api/customers', { method: 'POST', body: { code: 'MT', name: 'Meta Co' } })).data;
    await call('/api/products', { method: 'POST', body: { partNo: 'MT-1' } });
    const r = await call('/api/orders/import', { method: 'POST', body: { rows: [{ orderNo: 'M1', customerCode: 'MT', partNo: 'MT-1', qty: 3, monthKey: '2027-01', meta: { 'End customer': 'X Corp', 'Amount JPY': 1234, empty: '', nested: { a: 1 } } }] } });
    expect(r.data.imported).toBe(1);
    const list = (await call('/api/orders?customerId=' + cust.id)).data;
    const d = (await call('/api/orders/' + list[0].id)).data;
    expect(d.meta).toEqual({ 'End customer': 'X Corp', 'Amount JPY': 1234 });
    expect((await call('/api/orders/999999')).status).toBe(404);
  });

  it('stores customer attributes and shows them on the customer detail and Customer 360', async () => {
    const c = (await call('/api/customers', { method: 'POST', body: { code: 'CM', name: 'Attr Co', meta: { 'Sales person': 'A. Sales', 'End customers': 'X, Y', bad: { n: 1 } } } })).data;
    expect((await call(`/api/customers/${c.id}`)).data.meta).toEqual({ 'Sales person': 'A. Sales', 'End customers': 'X, Y' });
    expect((await call(`/api/customers/${c.id}/360`)).data.customer.meta['Sales person']).toBe('A. Sales');
    await call(`/api/customers/${c.id}`, { method: 'PUT', body: { name: 'Attr Co 2' } }); // editing basics keeps the details
    expect((await call(`/api/customers/${c.id}`)).data).toMatchObject({ name: 'Attr Co 2', meta: { 'Sales person': 'A. Sales' } });
    expect((await call('/api/customers/999999')).status).toBe(404);
  });

  it('dashboard: quantity and amount by plant / process / district, biggest customers first, urgent vs stable, drill-down rows', async () => {
    const small = (await call('/api/customers', { method: 'POST', body: { code: 'DS', name: 'Small Co' } })).data;
    const big = (await call('/api/customers', { method: 'POST', body: { code: 'DB', name: 'Big Co' } })).data;
    for (const p of ['DP-1', 'DP-2']) await call('/api/products', { method: 'POST', body: { partNo: p } });
    const mk = (orderNo, cc, partNo, qty, od, rd, plant, prodLine, district, jpy) => ({ orderNo, customerCode: cc, partNo, qty, orderDate: od, requestedDate: rd, plant, prodLine, district, amountJpy: jpy });
    const imp = await call('/api/orders/import', { method: 'POST', body: { rows: [
      mk('D1', 'DB', 'DP-1', 100, '2027-01-01', '2027-06-01', 'JPM1', 'LINE-A', 'Osaka', 1000),   // 151 days ahead: stable
      mk('D2', 'DB', 'DP-1', 50, '2027-05-01', '2027-06-10', 'JPM2', 'LINE-B', 'Osaka', 500),     // 40 days: urgent (<= 90)
      mk('D3', 'DS', 'DP-2', 10, '2027-01-01', '2027-06-20', 'JPM1', 'LINE-A', 'Tokyo', 90),
    ] } });
    expect(imp.data.imported).toBe(3);
    await call('/api/process-map', { method: 'PUT', body: { assign: [{ line: 'LINE-A', process: 'SMT' }, { line: 'LINE-B', process: 'Assembly' }] } });
    expect((await call('/api/process-map', { method: 'PUT', body: { line: 'X', process: 'Nope' } })).status).toBe(400);
    const d = (await call('/api/dashboard/breakdown?by=plant')).data;
    const m = d.months.find((x) => x.monthKey === '2027-06');
    expect(m).toMatchObject({ orderQty: 160, orderJpy: 1590, urgentQty: 50, stableQty: 110 });
    expect(m.groups.JPM1).toEqual({ qty: 110, jpy: 1090 }); expect(m.groups.JPM2).toEqual({ qty: 50, jpy: 500 });
    const names = d.customers.filter((c) => c.orderQty > 0).map((c) => c.name);
    expect(names.indexOf('Big Co')).toBeLessThan(names.indexOf('Small Co')); // biggest first
    expect(d.districts[0]).toMatchObject({ district: 'Osaka', orderQty: 150 });
    expect(d.byProcess.find((x) => x.name === 'SMT').orderQty).toBe(110); expect(d.byProcess.find((x) => x.name === 'Assembly').orderQty).toBe(50);
    const heatRow = d.heat.rows.find((r) => r.name === 'Big Co'); const col = d.heat.months.indexOf('2027-06');
    expect(heatRow.cells[col]).toEqual({ urgent: 50, stable: 100 });
    expect((await call('/api/dashboard/breakdown?by=process&plant=JPM1')).data.totals.orderQty).toBe(110);
    expect((await call(`/api/dashboard/breakdown?urgentDays=30&customerId=${big.id}`)).data.totals.urgentQty).toBe(0);
    const lines = (await call(`/api/dashboard/lines?customerId=${big.id}&urgency=urgent`)).data;
    expect(lines.orders.map((o) => o.orderNo)).toEqual(['D2']); expect(lines.summary).toMatchObject({ orderQty: 50, orderJpy: 500 });
    expect(small.id).toBeGreaterThan(0);
  });

  it('sets lead times for whole product lines; ordered items without a BOM count as models', async () => {
    await call('/api/customers', { method: 'POST', body: { code: 'LB', name: 'LT Bulk' } });
    for (const p of ['LB-1', 'LB-2', 'LB-3']) await call('/api/products', { method: 'POST', body: { partNo: p } });
    await call('/api/orders/import', { method: 'POST', body: { rows: [
      { orderNo: 'L1', customerCode: 'LB', partNo: 'LB-1', qty: 5, monthKey: '2027-02', prodLine: 'LA' }, { orderNo: 'L2', customerCode: 'LB', partNo: 'LB-2', qty: 7, monthKey: '2027-02', prodLine: 'LA' },
      { orderNo: 'L3', customerCode: 'LB', partNo: 'LB-3', qty: 9, monthKey: '2027-02', prodLine: 'LB' }] } });
    await call('/api/lead-times', { method: 'PUT', body: { partNo: 'LB-2', ltDays: 99, shipDays: 1 } });
    let list = (await call('/api/lead-times')).data; const row = (n) => list.find((x) => x.partNo === n);
    expect(row('LB-1')).toMatchObject({ kind: 'model', prodLine: 'LA', orderQty: 5, ltDays: null });
    const r = await call('/api/lead-times/bulk', { method: 'PUT', body: { line: 'LA', ltDays: 30, shipDays: 3 } });
    expect(r.data).toMatchObject({ models: 2, set: 1 }); // LB-2 already had a value and is kept
    list = (await call('/api/lead-times')).data;
    expect(row('LB-1')).toMatchObject({ ltDays: 30, shipDays: 3 }); expect(row('LB-2').ltDays).toBe(99); expect(row('LB-3').ltDays).toBeNull();
    await call('/api/lead-times/bulk', { method: 'PUT', body: { line: 'LA', ltDays: 30, shipDays: 3, overwrite: true } });
    expect(((await call('/api/lead-times')).data.find((x) => x.partNo === 'LB-2')).ltDays).toBe(30);
    expect((await call('/api/lead-times/bulk', { method: 'PUT', body: { ltDays: -1 } })).status).toBe(400);
  });

  it('analyses orders (Pareto, notice, price spread, findings) and forecast coverage', async () => {
    await call('/api/customers', { method: 'POST', body: { code: 'AN1', name: 'An One' } });
    await call('/api/customers', { method: 'POST', body: { code: 'AN2', name: 'An Two' } });
    for (const p of ['AN-A', 'AN-B']) await call('/api/products', { method: 'POST', body: { partNo: p } });
    const o = (orderNo, c, partNo, qty, jpy, orderDate, requestedDate, status) => ({ orderNo, customerCode: c, partNo, qty, monthKey: '2031-05', orderDate, requestedDate, amountJpy: jpy, status, prodLine: 'ZZ' });
    await call('/api/orders/import', { method: 'POST', body: { rows: [
      o('AN1', 'AN1', 'AN-A', 100, 10000, '2031-01-01', '2031-05-10', 'Confirmed'), o('AN2', 'AN2', 'AN-A', 100, 12000, '2031-04-20', '2031-05-10', 'Pending'),
      o('AN3', 'AN1', 'AN-B', 10, 100, '2031-01-01', '2031-05-20', 'Confirmed')] } });
    const a = (await call('/api/analytics/orders')).data;
    expect(a.empty).toBe(false); expect(a.months.find((m) => m.month === '2031-05')).toMatchObject({ lines: 3, qty: 210, pendingQty: 100 });
    expect(a.priceSpread.find((p) => p.partNo === 'AN-A')).toMatchObject({ minPrice: 100, maxPrice: 120, spreadPct: 18.2 });
    expect(a.customers.rows[0].abc).toBe('A'); expect(a.noticeBuckets.reduce((s, b) => s + b.lines, 0)).toBeLessThanOrEqual(a.kpis.lines); // lines without dates are not counted
    expect(a.findings.some((f) => f.id === 'pending')).toBe(true);
    const cust = (await call('/api/bootstrap')).data.customers.find((c) => c.code === 'AN1');
    await call('/api/forecast/import', { method: 'POST', body: { rows: [{ customerId: cust.id, partNo: 'AN-A', monthKey: '2031-05', qty: 150 }] } });
    const f = (await call('/api/analytics/forecast')).data;
    expect(f.hasForecast).toBe(true); expect(f.months.find((m) => m.month === '2031-05')).toMatchObject({ forecast: 150, covered: 100 });
  });
});
