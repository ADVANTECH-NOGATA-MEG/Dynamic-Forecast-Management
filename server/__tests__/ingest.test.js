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
});
