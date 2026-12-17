// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server; let base; let tmpDir; let c1; let c2;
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
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-rbac-'));
  process.env.DB_PATH = path.join(tmpDir, 'r.db');
  process.env.ADMIN_PASSWORD = 'pw-admin-1';
  process.env.JWT_SECRET = 'secret-rbac';
  const { createApp } = await import('../app.js');
  server = await new Promise((r) => { const s = createApp().listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  tokens.admin = (await login('admin', 'pw-admin-1')).data.token;
  c1 = (await call('admin', '/api/customers', { method: 'POST', body: { code: 'A', name: 'Alpha' } })).data.id;
  c2 = (await call('admin', '/api/customers', { method: 'POST', body: { code: 'B', name: 'Beta' } })).data.id;
  await call('admin', '/api/products', { method: 'POST', body: { partNo: 'P1' } });
  for (const [cid, qty] of [[c1, 100], [c2, 900]]) await call('admin', '/api/forecast/cell', { method: 'PUT', body: { customerId: cid, partNo: 'P1', monthKey: '2026-05', qty } });
  await call('admin', '/api/orders/import', { method: 'POST', body: { rows: [{ orderNo: 'O1', customerCode: 'A', partNo: 'P1', qty: 10, requestedDate: '2026-05-10' }, { orderNo: 'O2', customerCode: 'B', partNo: 'P1', qty: 20, requestedDate: '2026-05-12' }] } });
  await makeUser('mgr', 'manager'); await makeUser('plan', 'planner'); await makeUser('view', 'viewer');
  await makeUser('sale', 'sales', { customerIds: [c1] });
}, 60000);

afterAll(async () => {
  await new Promise((r) => server.close(r));
  (await import('../db.js')).db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('authentication', () => {
  it('rejects missing, malformed and tampered tokens', async () => {
    expect((await call('nobody', '/api/orders')).status).toBe(401);
    tokens.bad = 'not.a.token'; expect((await call('bad', '/api/orders')).status).toBe(401);
    expect((await fetch(`${base}/api/health`)).status).toBe(200); // public
  });
  it('/api/auth/me reports role, permissions and restriction', async () => {
    const a = (await call('admin', '/api/auth/me')).data;
    expect(a.user.role).toBe('admin'); expect(a.permissions.users).toBe('rw'); expect(a.restricted).toBe(false);
    const s = (await call('sale', '/api/auth/me')).data;
    expect(s.restricted).toBe(true); expect(s.customerIds).toEqual([c1]); expect(s.permissions.analytics).toBe('');
  });
});

describe('role permissions', () => {
  it('viewer can read but never write', async () => {
    expect((await call('view', '/api/orders')).status).toBe(200);
    expect((await call('view', '/api/insights')).status).toBe(200);
    for (const [url, method, body] of [['/api/customers', 'POST', { name: 'x' }], ['/api/forecast/cell', 'PUT', { customerId: c1, partNo: 'P1', monthKey: '2026-06', qty: 1 }],
      ['/api/products', 'POST', { partNo: 'Z' }], ['/api/versions', 'POST', { name: 'v' }], ['/api/activities', 'POST', { customerId: c1, subject: 's' }]]) {
      expect((await call('view', url, { method, body })).status, `${method} ${url}`).toBe(403);
    }
  });
  it('planner maintains planning data but not customers, accounts or the system', async () => {
    expect((await call('plan', '/api/forecast/cell', { method: 'PUT', body: { customerId: c1, partNo: 'P1', monthKey: '2026-06', qty: 5 } })).status).toBe(200);
    expect((await call('plan', '/api/products', { method: 'POST', body: { partNo: 'P-PLAN' } })).status).toBe(200);
    expect((await call('plan', '/api/customers', { method: 'POST', body: { name: 'Nope' } })).status).toBe(403);
    expect((await call('plan', '/api/users')).status).toBe(403);
    expect((await call('plan', '/api/backup')).status).toBe(403);
    expect((await call('plan', '/api/audit-logs')).status).toBe(403);
  });
  it('manager runs business data (and reads the audit log) but not accounts or backups', async () => {
    expect((await call('mgr', '/api/customers', { method: 'POST', body: { name: 'By manager' } })).status).toBe(200);
    expect((await call('mgr', '/api/audit-logs')).status).toBe(200);
    expect((await call('mgr', '/api/users')).status).toBe(403);
    expect((await call('mgr', '/api/restore', { method: 'POST', body: {} })).status).toBe(403);
    expect((await call('mgr', '/api/system/stats')).status).toBe(403);
  });
  it('admin can do everything, including system status', async () => {
    expect((await call('admin', '/api/users')).status).toBe(200);
    expect((await call('admin', '/api/system/stats')).status).toBe(200);
  });
});

describe('customer-restricted accounts (sales)', () => {
  it('only ever see their own customers, in every data endpoint', async () => {
    const boot = (await call('sale', '/api/bootstrap')).data;
    expect(boot.customers.map((c) => c.id)).toEqual([c1]);
    expect(boot.forecastRows.every((r) => r.customerId === c1)).toBe(true); expect(boot.boms).toEqual([]);
    const orders = (await call('sale', '/api/orders')).data; expect(orders.map((o) => o.orderNo)).toEqual(['O1']);
    const off = (await call('sale', '/api/offset')).data; expect(off.rows.every((r) => r.customerId === c1)).toBe(true); expect(off.summary.forecast).toBeLessThan(200); expect(off.summary.forecast).toBe(off.rows.reduce((t, r) => t + r.forecast, 0)); // Beta's 900 is not counted
    expect((await call('sale', `/api/customers/${c1}/360`)).status).toBe(200);
    expect((await call('sale', `/api/customers/${c2}/360`)).status).toBe(403);
  });
  it('cannot reach company-wide analytics or planning pages', async () => {
    for (const url of ['/api/insights', '/api/mrp', '/api/waterfall?from=live&to=live', '/api/versions', '/api/lead-times/orders', '/api/pipeline/summary', '/api/assistant?q=hi', '/api/offset/by-part', '/api/boms']) {
      expect((await call('sale', url)).status, url).toBe(403);
    }
  });
  it('can only write for their own customers', async () => {
    expect((await call('sale', '/api/forecast/cell', { method: 'PUT', body: { customerId: c1, partNo: 'P1', monthKey: '2026-07', qty: 7 } })).status).toBe(200);
    expect((await call('sale', '/api/forecast/cell', { method: 'PUT', body: { customerId: c2, partNo: 'P1', monthKey: '2026-07', qty: 7 } })).status).toBe(403);
    expect((await call('sale', '/api/forecast/import', { method: 'POST', body: { rows: [] } })).status).toBe(403);
    expect((await call('sale', '/api/activities', { method: 'POST', body: { customerId: c1, subject: 'call them' } })).status).toBe(201);
    expect((await call('sale', '/api/activities', { method: 'POST', body: { customerId: c2, subject: 'sneaky' } })).status).toBe(403);
    const opp = await call('sale', '/api/opportunities', { method: 'POST', body: { customerId: c1, name: 'Mine', monthKey: '2026-08', qty: 5, stage: 'Proposal' } });
    expect(opp.status).toBe(201);
    const other = await call('admin', '/api/opportunities', { method: 'POST', body: { customerId: c2, name: 'Theirs', monthKey: '2026-08', qty: 5, stage: 'Proposal' } });
    expect((await call('sale', `/api/opportunities/${other.data.id}`, { method: 'DELETE' })).status).toBe(403);
    expect((await call('sale', '/api/opportunities')).data.map((o) => o.name)).toEqual(['Mine']);
    const acts = (await call('sale', '/api/activities')).data; expect(acts.every((a) => a.customerId === c1)).toBe(true);
  });
  it('never receive another user\'s cached answer for the same URL', async () => {
    const admin1 = (await call('admin', '/api/orders')).data.length; // fills the cache for this URL
    const sale = (await call('sale', '/api/orders')).data.length;
    const admin2 = (await call('admin', '/api/orders')).data.length;
    expect(admin1).toBe(2); expect(admin2).toBe(2); expect(sale).toBe(1);
  });
  it('a viewer assigned customers becomes restricted too', async () => {
    const v = await makeUser('view2', 'viewer', { customerIds: [c2] });
    expect(v.restricted).toBe(true);
    expect((await call('view2', '/api/orders')).data.map((o) => o.orderNo)).toEqual(['O2']);
    expect((await call('view2', '/api/insights')).status).toBe(403);
  });
});

describe('account management', () => {
  it('validates new accounts', async () => {
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'ab', password: PW, role: 'viewer' } })).status).toBe(400);
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'okname', password: 'short1', role: 'viewer' } })).status).toBe(400);
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'okname', password: 'onlyletters', role: 'viewer' } })).status).toBe(400);
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'okname', password: PW, role: 'superuser' } })).status).toBe(400);
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'MGR', password: PW, role: 'viewer' } })).status).toBe(409); // case-insensitive
    expect((await call('admin', '/api/users', { method: 'POST', body: { username: 'okname', password: PW, role: 'sales', customerIds: [99999] } })).status).toBe(400);
  });
  it('generates a one-time temporary password that must be changed at first sign-in', async () => {
    const r = await call('admin', '/api/users', { method: 'POST', body: { username: 'newbie', role: 'planner' } });
    expect(r.status).toBe(201); const temp = r.data.temporaryPassword; expect(temp).toMatch(/^[\w]{12}$/);
    const l = await login('newbie', temp); expect(l.status).toBe(200); expect(l.data.user.mustChange).toBe(true);
    tokens.newbie = l.data.token;
    expect((await call('newbie', '/api/orders')).status).toBe(403); // blocked until the password is changed
    expect((await call('newbie', '/api/auth/me')).status).toBe(200);
    expect((await call('newbie', '/api/auth/password', { method: 'POST', body: { currentPassword: 'wrong-one1', newPassword: 'Another-Pass9' } })).status).toBe(400);
    expect((await call('newbie', '/api/auth/password', { method: 'POST', body: { currentPassword: temp, newPassword: 'weak' } })).status).toBe(400);
    const ch = await call('newbie', '/api/auth/password', { method: 'POST', body: { currentPassword: temp, newPassword: 'Another-Pass9' } });
    expect(ch.status).toBe(200); tokens.newbie = ch.data.token;
    expect((await call('newbie', '/api/orders')).status).toBe(200);
    expect((await login('newbie', temp)).status).toBe(401);
    expect((await login('newbie', 'Another-Pass9')).status).toBe(200);
  });
  it('changing a role or disabling an account ends its sessions at once', async () => {
    const u = await makeUser('temp1', 'viewer');
    expect((await call('temp1', '/api/orders')).status).toBe(200);
    expect((await call('admin', `/api/users/${u.id}`, { method: 'PUT', body: { role: 'planner' } })).status).toBe(200);
    expect((await call('temp1', '/api/orders')).status).toBe(401); // old token is void
    tokens.temp1 = (await login('temp1', PW)).data.token;
    expect((await call('temp1', '/api/products', { method: 'POST', body: { partNo: 'NEW-P' } })).status).toBe(200); // new role in force
    await call('admin', `/api/users/${u.id}`, { method: 'PUT', body: { active: false } });
    expect((await call('temp1', '/api/orders')).status).toBe(401);
    const denied = await login('temp1', PW); expect(denied.status).toBe(403); expect(denied.data.error).toMatch(/disabled/);
    expect((await login('temp1', 'wrong-pass1')).status).toBe(401); // wrong password still reveals nothing about the account
    await call('admin', `/api/users/${u.id}`, { method: 'PUT', body: { active: true } });
    expect((await login('temp1', PW)).status).toBe(200);
  });
  it('reset-password signs the person out and forces a new password', async () => {
    const u = await makeUser('temp2', 'viewer');
    const r = await call('admin', `/api/users/${u.id}/reset-password`, { method: 'POST', body: {} });
    expect(r.status).toBe(200); expect(r.data.temporaryPassword).toBeTruthy();
    expect((await call('temp2', '/api/orders')).status).toBe(401);
    expect((await login('temp2', PW)).status).toBe(401);
    expect((await login('temp2', r.data.temporaryPassword)).data.user.mustChange).toBe(true);
  });
  it('keeps at least one administrator and protects the signed-in account', async () => {
    const me = (await call('admin', '/api/users')).data.find((x) => x.username === 'admin');
    expect((await call('admin', `/api/users/${me.id}`, { method: 'PUT', body: { role: 'viewer' } })).status).toBe(400);
    expect((await call('admin', `/api/users/${me.id}`, { method: 'PUT', body: { active: false } })).status).toBe(400);
    expect((await call('admin', `/api/users/${me.id}`, { method: 'DELETE' })).status).toBe(400);
    const second = await makeUser('admin2', 'admin');
    expect((await call('admin2', `/api/users/${me.id}`, { method: 'PUT', body: { active: false } })).status).toBe(200); // fine: admin2 remains
    expect((await call('admin2', `/api/users/${second.id}`, { method: 'PUT', body: { role: 'viewer' } })).status).toBe(400); // own role
    await call('admin2', `/api/users/${me.id}`, { method: 'PUT', body: { active: true } });
    tokens.admin = (await login('admin', 'pw-admin-1')).data.token; // its old session ended when it was disabled
  });
  it('restricts a user to chosen customers, and updates scope later', async () => {
    const u = await makeUser('scoped1', 'planner', { customerIds: [c1] });
    expect((await call('scoped1', '/api/orders')).data.map((o) => o.orderNo)).toEqual(['O1']);
    await call('admin', `/api/users/${u.id}`, { method: 'PUT', body: { customerIds: [] } });
    tokens.scoped1 = (await login('scoped1', PW)).data.token;
    expect((await call('scoped1', '/api/orders')).data.length).toBeGreaterThanOrEqual(2); // no assignments = company-wide again
  });
  it('lists users without ever exposing password data, and records every change in the audit log', async () => {
    const list = await call('admin', '/api/users'); const text = JSON.stringify(list.data);
    expect(text).not.toMatch(/password_hash|scrypt\$|\$2[aby]\$/);
    const rows = (await call('admin', '/api/audit-logs?limit=1000')).data;
    const actions = rows.filter((l) => l.entity === 'users').map((l) => l.action);
    for (const a of ['create', 'update', 'reset-password', 'change-password']) expect(actions).toContain(a);
    expect(JSON.stringify(rows)).not.toContain(PW);
  });
  it('deleting a user removes access and their scope', async () => {
    const u = await makeUser('gone', 'sales', { customerIds: [c1] });
    expect((await call('admin', `/api/users/${u.id}`, { method: 'DELETE' })).status).toBe(200);
    expect((await call('gone', '/api/orders')).status).toBe(401);
    expect((await login('gone', PW)).status).toBe(401);
  });
});
