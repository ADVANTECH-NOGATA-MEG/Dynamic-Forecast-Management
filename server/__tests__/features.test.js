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
    expect((await call(`/api/versions/${v2}`, { method: 'DELETE' })).data.ok).toBe(true);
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
    await call(`/api/customers/${c1}`, { method: 'DELETE' });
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
