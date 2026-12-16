// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server; let base; let tmpDir; let token;
const call = async (url, { method = 'GET', body } = {}) => {
  const res = await fetch(base + url, { method, headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
  return { status: res.status, data: res.headers.get('content-type')?.includes('json') ? await res.json() : await res.arrayBuffer() };
};

beforeAll(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-bk-'));
  process.env.DB_PATH = path.join(tmpDir, 'b.db'); process.env.BACKUP_DIR = path.join(tmpDir, 'bk');
  process.env.ADMIN_PASSWORD = 'pw-admin-1'; process.env.JWT_SECRET = 'secret-bk'; process.env.AUTO_BACKUP = '0'; process.env.AUTO_INGEST = '0';
  const { createApp } = await import('../app.js');
  server = await new Promise((r) => { const s = createApp().listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  token = (await (await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'pw-admin-1' }) })).json()).token;
}, 60000);
afterAll(async () => { await new Promise((r) => server.close(r)); server.closeAllConnections?.(); try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ } });

describe('retention policy', () => {
  it('keeps recent copies, weekly copies, and monthly copies for at least five years', async () => {
    const { selectKeep } = await import('../backup.js');
    const now = new Date('2026-12-16T12:00:00Z');
    const names = [];
    for (let d = 0; d < 6 * 365; d += 1) { const t = new Date(now.getTime() - d * 86_400_000); names.push(`dfms-${t.toISOString().slice(0, 10)}_020000.db`); }
    const keep = selectKeep(names, now);
    expect(keep.size).toBeLessThan(names.length / 5); // pruned hard
    expect(keep.has(names[0])).toBe(true);
    for (let d = 0; d < 14; d += 1) expect(keep.has(names[d])).toBe(true);
    const months = new Set([...keep].map((n) => n.slice(5, 12)));
    for (let m = 0; m < 60; m += 1) { const t = new Date(Date.UTC(2026, 11 - m, 1)); expect(months.has(`${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}`), `month ${t.toISOString().slice(0, 7)}`).toBe(true); }
    expect(selectKeep(['dfms-2020-01-01_020000-manual.db', 'dfms-2020-01-02_020000-pre-restore.db'], now).size).toBe(2); // manual / pre-restore copies are never auto-pruned
  });
});

describe('backups API', () => {
  it('writes a restorable, complete database copy and lists it', async () => {
    const r = await call('/api/backups', { method: 'POST' });
    expect(r.status).toBe(201);
    const list = (await call('/api/backups')).data;
    expect(list.retentionYears).toBeGreaterThanOrEqual(5);
    expect(list.backups.map((b) => b.name)).toContain(r.data.name);
    const file = path.join(process.env.BACKUP_DIR, r.data.name);
    const Database = (await import('better-sqlite3')).default;
    const copy = new Database(file, { readonly: true });
    expect(copy.prepare('SELECT COUNT(*) n FROM users').get().n).toBeGreaterThan(0);
    expect(copy.prepare("SELECT name FROM sqlite_master WHERE name='forecast_rows'").get()).toBeTruthy();
    copy.close();
    expect((await call(`/api/backups/${r.data.name}`)).status).toBe(200);
    expect((await call('/api/backups/..%2F..%2Fb.db')).status).toBe(404);
  });
  it('refuses to delete recent forecast versions unless the retention override is given', async () => {
    const c = (await call('/api/customers', { method: 'POST', body: { code: 'R', name: 'Ret' } })).data.id;
    await call('/api/products', { method: 'POST', body: { partNo: 'RP' } });
    await call('/api/forecast/cell', { method: 'PUT', body: { customerId: c, partNo: 'RP', monthKey: '2026-05', qty: 5 } });
    const v = (await call('/api/versions', { method: 'POST', body: { name: 'keep me' } })).data.id;
    expect((await call(`/api/versions/${v}`, { method: 'DELETE' })).status).toBe(409);
    expect((await call(`/api/customers/${c}`, { method: 'DELETE' })).status).toBe(409);
    expect((await call(`/api/versions/${v}?override=retention`, { method: 'DELETE' })).status).toBe(200);
  });
  it('takes a safety copy before a restore', async () => {
    const dump = (await call('/api/backup')).data;
    const before = (await call('/api/backups')).data.backups.length;
    expect((await call('/api/restore', { method: 'POST', body: dump })).status).toBe(200);
    const after = (await call('/api/backups')).data.backups;
    expect(after.length).toBe(before + 1); expect(after.some((b) => b.kind === 'pre-restore')).toBe(true);
  });
});
