// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server; let base; let tmpDir;
const tokens = {};

const call = async (who, url, { method = 'GET', body, raw } = {}) => {
  const headers = {};
  if (tokens[who]) headers.Authorization = `Bearer ${tokens[who]}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, data: raw ? null : await res.json().catch(() => null) };
};
const login = async (username, password) => {
  const r = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
  return { status: r.status, data: await r.json() };
};
const PW = 'Passw0rd-1';
const makeUser = async (username, role, extra = {}) => {
  const r = await call('admin', '/api/users', { method: 'POST', body: { username, password: PW, role, mustChange: false, ...extra } });
  expect(r.status, JSON.stringify(r.data)).toBe(201);
  tokens[username] = (await login(username, PW)).data.token;
  return r.data;
};


beforeAll(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-ingest-'));
  process.env.DB_PATH = path.join(tmpDir, 'i.db');
  process.env.ADMIN_PASSWORD = 'pw-admin-1';
  process.env.JWT_SECRET = 'secret-ingest';
  process.env.AUTO_INGEST = '0';
  const { createApp } = await import('../app.js');
  server = await new Promise((r) => { const s = createApp().listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  tokens.admin = (await login('admin', 'pw-admin-1')).data.token;
  await (call('admin', '/api/customers', { method: 'POST', body: { code: 'A', name: 'Alpha' } }));
  await call('admin', '/api/products', { method: 'POST', body: { partNo: 'P1' } });
  await makeUser('plan', 'planner');
}, 60000);
afterAll(async () => { await new Promise((r) => server.close(r)); server.closeAllConnections?.(); try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ } });

describe('automatic data sources', () => {
  let dir; let id;
  it('only administrators manage sources', async () => {
    expect((await call('plan', '/api/data-sources')).status).toBe(403);
    expect((await call('plan', '/api/data-sources', { method: 'POST', body: {} })).status).toBe(403);
  });
  it('validates a source', async () => {
    const bad = (body) => call('admin', '/api/data-sources', { method: 'POST', body });
    expect((await bad({ name: 'x', kind: 'nope', type: 'folder', location: '/x' })).status).toBe(400);
    expect((await bad({ name: 'x', kind: 'orders', type: 'url', location: 'ftp://h/x.csv' })).status).toBe(400);
    expect((await bad({ name: 'x', kind: 'orders', type: 'folder', location: '/x', intervalMin: 1 })).status).toBe(400);
  });
  it('imports a CSV dropped in a folder, archives it, and skips unchanged content', async () => {
    dir = path.join(tmpDir, 'drop'); fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'orders.csv'), 'Order ID,Customer,PN,Month,Quantity\nSO1,A,P1,2026-06,50\nSO2,A,NOPE,2026-06,5\n');
    const r = await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'ERP orders', kind: 'orders', type: 'folder', location: dir, intervalMin: 15 } });
    expect(r.status).toBe(201); id = r.data.id;
    const run = await call('admin', `/api/data-sources/${id}/run`, { method: 'POST', body: {} });
    expect(run.data).toMatchObject({ status: 'partial', imported: 1, rejected: 1 });
    expect((await call('admin', '/api/orders')).data.map((o) => o.orderNo)).toContain('SO1');
    expect(fs.readdirSync(path.join(dir, 'processed')).length).toBe(1);
    expect(fs.readdirSync(dir).filter((f) => f.endsWith('.csv'))).toEqual([]);
    expect((await call('admin', '/api/import-exceptions')).data.length).toBeGreaterThan(0);
  });
  it('imports from a URL, detects unchanged content, and reports bad input', async () => {
    const http = await import('node:http');
    let body = 'Customer,PN,Month,Qty\nA,P1,2026-07,70\n';
    const src = await new Promise((r) => { const s = http.createServer((_q, res) => { res.setHeader('Content-Type', 'text/csv'); res.end(body); }).listen(0, '127.0.0.1', () => r(s)); });
    const url = `http://127.0.0.1:${src.address().port}/f.csv`;
    const mk = (await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'fc', kind: 'forecast', type: 'url', location: url, authToken: 'secret-token' } })).data;
    expect(mk.hasToken).toBe(true); expect(JSON.stringify(mk)).not.toContain('secret-token');
    expect((await call('admin', `/api/data-sources/${mk.id}/run`, { method: 'POST', body: {} })).data).toMatchObject({ status: 'ok', imported: 1 });
    expect((await call('admin', `/api/data-sources/${mk.id}/run`, { method: 'POST', body: {} })).data.status).toBe('unchanged');
    body = 'Customer,PN\nA,P1\n';
    const bad = (await call('admin', `/api/data-sources/${mk.id}/run`, { method: 'POST', body: {} })).data;
    expect(bad.status).toBe('error'); expect(bad.message).toMatch(/Missing column/);
    const runs = (await call('admin', `/api/data-sources/${mk.id}/runs`)).data;
    expect(runs.map((x) => x.status)).toEqual(['error', 'ok']);
    expect((await call('admin', `/api/data-sources/${mk.id}`, { method: 'DELETE' })).status).toBe(200);
    await new Promise((r) => src.close(r));
  });
  it('lists sources and never exposes tokens', async () => {
    const list = (await call('admin', '/api/data-sources')).data;
    expect(list.sources.map((s) => s.name)).toContain('ERP orders');
    expect(Object.keys(list.kinds)).toEqual(expect.arrayContaining(['orders', 'forecast', 'boms', 'lead-times']));
  });

  it('links the RFQ system database: mirrors its BOMs, follows later changes, never writes to it', async () => {
    const { default: Database } = await import('better-sqlite3');
    const file = path.join(tmpDir, 'rfq.db'); const rfq = new Database(file);
    rfq.exec('CREATE TABLE boms (id TEXT PRIMARY KEY, rfq_id TEXT, data TEXT NOT NULL)');
    const put = (id, top, items, at) => rfq.prepare('INSERT OR REPLACE INTO boms VALUES (?,?,?)').run(id, null, JSON.stringify({ id, top_part_no: top, description: `desc ${top}`, items, updated_at: at }));
    const item = (level, partNo, qty) => ({ level, partNo, qty, description: `d ${partNo}` });
    put('B1', 'RF-TOP', [item(1, 'RF-TOP', 1), item(2, 'RF-SUB', 2), item(3, 'RF-MAT1', 3), item(2, 'RF-MAT2', 4), item(2, 'RF-OLD', 1)], '2026-01-01');
    rfq.close();
    expect((await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'x', kind: 'orders', type: 'rfq-db', location: file } })).status).toBe(400);
    expect((await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'bad', kind: 'boms', type: 'rfq-db', location: path.join(tmpDir, 'nope.db') } })).status).toBe(201);
    const ok = (await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'RFQ link', kind: 'boms', type: 'rfq-db', location: file, intervalMin: 5 } })).data;
    const run = () => call('admin', `/api/data-sources/${ok.id}/run`, { method: 'POST' });
    const lines = async (top) => (await call('admin', '/api/boms')).data.filter((b) => b.topPartNo === top).map((b) => `${b.componentPartNo}x${b.qty}`).sort();
    expect((await run()).data.status).toBe('ok');
    expect(await lines('RF-TOP')).toEqual(['RF-MAT2x4', 'RF-OLDx1', 'RF-SUBx2']);
    expect(await lines('RF-SUB')).toEqual(['RF-MAT1x3']); // level 3 hangs under the level-2 sub-assembly
    expect((await call('admin', '/api/bootstrap')).data.products.some((p) => p.partNo === 'RF-MAT1')).toBe(true);
    expect((await run()).data.status).toBe('unchanged');
    const w = new Database(file); // a new BOM version appears in the RFQ system: RF-OLD removed, quantity changed, a new model added
    w.prepare('INSERT OR REPLACE INTO boms VALUES (?,?,?)').run('B1', null, JSON.stringify({ id: 'B1', top_part_no: 'RF-TOP', items: [item(1, 'RF-TOP', 1), item(2, 'RF-SUB', 5), item(3, 'RF-MAT1', 3), item(2, 'RF-MAT2', 4)], updated_at: '2026-02-01' }));
    w.prepare('INSERT INTO boms VALUES (?,?,?)').run('B2', null, JSON.stringify({ id: 'B2', top_part_no: 'RF-NEW', items: [item(1, 'RF-NEW', 1), item(2, 'RF-MAT2', 1)], updated_at: '2026-02-01' })); w.close();
    expect((await run()).data.status).toBe('ok');
    expect(await lines('RF-TOP')).toEqual(['RF-MAT2x4', 'RF-SUBx5']);
    expect(await lines('RF-NEW')).toEqual(['RF-MAT2x1']);
    expect(fs.readFileSync(file).length).toBeGreaterThan(0);
  });

  it('reads an eSales backlog Excel dropped into a folder: creates customers, products and orders, then stays quiet', async () => {
    const { default: XLSX } = await import('xlsx');
    const dir = path.join(tmpDir, 'esales'); fs.mkdirSync(dir);
    const head = { TRAN_TYPE: 'B', CUSTOMER: 'ES1', CUSTOMER_NAME: 'eSales Co', CUS_COUNTRY: 'Japan', SALES_ENTITY: 'EMS', SALES_DISTRICT: 'Tokyo', Plant: 'JPM1', PROD_LINE: 'ATJE', PROD_DIVISION: 'D', PROD_GROUP: 'G', BacklogIsConfirmed: 'Y' };
    const line = (o) => ({ ...head, ORDER_DATE: '2026-10-01', DUE_DATE: '2027-03-15', YYYYMM: '202703', JPY: 1000, ...o });
    const ws = XLSX.utils.json_to_sheet([line({ ORDER_NO: 'E1', PROD_ITEM: 'ES-P1', QTY: 10 }), line({ ORDER_NO: 'E1', PROD_ITEM: 'ES-P1', QTY: 5 }), line({ ORDER_NO: 'E2', PROD_ITEM: 'ES-P2', QTY: 7, BacklogIsConfirmed: 'N' })]);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Data'); XLSX.writeFile(wb, path.join(dir, 'backlog.xlsx'));
    const src = (await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'eSales', kind: 'esales', type: 'folder', location: dir, archive: false } })).data;
    expect((await call('admin', '/api/data-sources', { method: 'POST', body: { name: 'u', kind: 'esales', type: 'url', location: 'https://x.example/a.xlsx' } })).status).toBe(400);
    const r = (await call('admin', `/api/data-sources/${src.id}/run`, { method: 'POST' })).data;
    expect(r).toMatchObject({ status: 'ok', imported: 3, rejected: 0 });
    const orders = (await call('admin', '/api/orders')).data.filter((o) => o.partNo.startsWith('ES-'));
    expect(orders.map((o) => o.orderNo).sort()).toEqual(['E1', 'E1/2', 'E2']);
    expect(orders.find((o) => o.orderNo === 'E2').status).toBe('Pending');
    expect((await call('admin', '/api/bootstrap')).data.customers.some((c) => c.code === 'ES1')).toBe(true);
    expect((await call('admin', `/api/data-sources/${src.id}/run`, { method: 'POST' })).data.status).toBe('unchanged');
  });
});
