// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server;
let base;
let token;
let tmpDir;

const call = async (url, { method = 'GET', body, auth = true } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(base + url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
};

beforeAll(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-test-'));
  process.env.DB_PATH = path.join(tmpDir, 'test.db');
  process.env.ADMIN_PASSWORD = 'test-admin-pw';
  process.env.JWT_SECRET = 'test-secret';
  const { createApp } = await import('../app.js');
  server = await new Promise((resolve) => {
    const s = createApp().listen(0, '127.0.0.1', () => resolve(s));
  });
  base = `http://127.0.0.1:${server.address().port}`;
  const login = await call('/api/auth/login', { method: 'POST', auth: false, body: { username: 'admin', password: 'test-admin-pw' } });
  token = login.data.token;
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
  const { db } = await import('../db.js');
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('auth', () => {
  it('health is public', async () => {
    expect((await call('/api/health', { auth: false })).data).toEqual({ ok: true });
  });
  it('login obtained a token', () => expect(token).toBeTruthy());
  it('rejects bad password', async () => {
    const r = await call('/api/auth/login', { method: 'POST', auth: false, body: { username: 'admin', password: 'nope' } });
    expect(r.status).toBe(401);
  });
  it('protects routes', async () => {
    expect((await call('/api/bootstrap', { auth: false })).status).toBe(401);
  });
  it('rejects malformed JSON with 400', async () => {
    const res = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
    expect(res.status).toBe(400);
  });
  it('unknown api route is JSON 404', async () => {
    expect((await call('/api/nope')).status).toBe(404);
  });
});

describe('customers / products / forecast lifecycle', () => {
  let cid;
  it('creates, rejects duplicate code and updates a customer', async () => {
    const c = await call('/api/customers', { method: 'POST', body: { code: 'T-1', name: 'Tester' } });
    expect(c.status).toBe(200);
    cid = c.data.id;
    expect((await call('/api/customers', { method: 'POST', body: { code: 'T-1', name: 'Dup' } })).status).toBe(409);
    expect((await call('/api/customers', { method: 'POST', body: {} })).status).toBe(400);
    const u = await call(`/api/customers/${cid}`, { method: 'PUT', body: { name: 'Tester 2' } });
    expect(u.data.name).toBe('Tester 2');
    expect((await call('/api/customers/99999', { method: 'PUT', body: { name: 'x' } })).status).toBe(404);
  });

  it('toggles soft-delete status', async () => {
    expect((await call(`/api/customers/${cid}/status`, { method: 'PUT', body: { isDeleted: 'yes' } })).status).toBe(400);
    const s = await call(`/api/customers/${cid}/status`, { method: 'PUT', body: { isDeleted: true } });
    expect(s.data.isDeleted).toBe(1);
    await call(`/api/customers/${cid}/status`, { method: 'PUT', body: { isDeleted: false } });
  });

  it('upserts products and forecast cells with validation', async () => {
    expect((await call('/api/products', { method: 'POST', body: { partNo: 'PN-1', description: 'd' } })).data.partNo).toBe('PN-1');
    expect((await call('/api/forecast/cell', { method: 'PUT', body: { customerId: cid, partNo: 'PN-1', monthKey: '0', qty: 10.4 } })).status).toBe(200);
    expect((await call('/api/forecast/cell', { method: 'PUT', body: { customerId: cid, partNo: 'PN-1', monthKey: '0', qty: -1 } })).status).toBe(400);
    expect((await call('/api/forecast/cell', { method: 'PUT', body: { customerId: 424242, partNo: 'PN-1', monthKey: '0', qty: 1 } })).status).toBe(404);
    expect((await call('/api/forecast/cell', { method: 'PUT', body: { partNo: 'PN-1', monthKey: '0', qty: 1 } })).status).toBe(400);
  });

  it('imports valid rows and records bad rows as exceptions instead of failing', async () => {
    const r = await call('/api/forecast/import', {
      method: 'POST',
      body: { rows: [
        { customerId: cid, partNo: 'PN-1', monthKey: '1', qty: 5 },
        { customerId: cid, partNo: 'PN-1', monthKey: '2', qty: 'abc' },
        { customerId: 999999, partNo: 'PN-1', monthKey: '3', qty: 1 },
        { customerId: cid, monthKey: '4', qty: 1 },
      ], exceptions: [] },
    });
    expect(r.data).toMatchObject({ ok: true, imported: 1, rejected: 3 });
    expect((await call('/api/forecast/import', { method: 'POST', body: { rows: 'x' } })).status).toBe(400);
    const boot = await call('/api/bootstrap');
    const cells = boot.data.forecastRows.filter((x) => x.customerId === cid);
    expect(cells.map((x) => x.monthKey).sort()).toEqual(['0', '1']);
    expect(cells.find((x) => x.monthKey === '0').qty).toBe(10);
  });

  it('hard-deletes a customer with its forecast rows and audits everything', async () => {
    expect((await call(`/api/customers/${cid}`, { method: 'DELETE' })).data.ok).toBe(true);
    const boot = await call('/api/bootstrap');
    expect(boot.data.customers.some((c) => c.id === cid)).toBe(false);
    expect(boot.data.forecastRows.some((x) => x.customerId === cid)).toBe(false);
    const logs = await call('/api/audit-logs?limit=5');
    expect(logs.data.length).toBeLessThanOrEqual(5);
    expect(logs.data[0].action).toBe('delete');
  });
});

describe('bulk customer deactivation', () => {
  it('deactivates every customer (admin only route, before :id)', async () => {
    await call('/api/customers', { method: 'POST', body: { name: 'Bulk A' } });
    const r = await call('/api/customers/delete-all', { method: 'PUT' });
    expect(r.status).toBe(200);
    expect(r.data.deactivated).toBeGreaterThanOrEqual(1);
    const boot = await call('/api/bootstrap');
    expect(boot.data.customers.every((c) => c.isDeleted === 1)).toBe(true);
  });
});

describe('login rate limiting', () => {
  it('locks out after repeated failures', async () => {
    let last;
    for (let i = 0; i < 11; i += 1) {
      last = await call('/api/auth/login', { method: 'POST', auth: false, body: { username: 'admin', password: 'bad' } });
    }
    expect(last.status).toBe(429);
  });
});

describe('auth hardening', () => {
  it('rejects a tampered token', async () => {
    const res = await fetch(`${base}/api/bootstrap`, { headers: { Authorization: `Bearer ${token}x` } });
    expect(res.status).toBe(401);
  });
});
