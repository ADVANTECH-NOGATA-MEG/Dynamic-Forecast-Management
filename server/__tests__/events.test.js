// @vitest-environment node
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let server; let base; let token; let tmpDir;
const auth = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });

beforeAll(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-ev-'));
  process.env.DB_PATH = path.join(tmpDir, 'e.db');
  process.env.ADMIN_PASSWORD = 'pw-ev'; process.env.JWT_SECRET = 's-ev';
  const { createApp } = await import('../app.js');
  server = await new Promise((r) => { const s = createApp().listen(0, '127.0.0.1', () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  token = (await (await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'pw-ev' }) })).json()).token;
}, 60000);

afterAll(async () => {
  server.closeAllConnections?.();
  await new Promise((r) => server.close(r));
  (await import('../db.js')).db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

async function readEvents(reader, until, ms = 8000) {
  const dec = new TextDecoder(); let buf = '';
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    const { value } = await Promise.race([reader.read(), new Promise((r) => setTimeout(() => r({}), 500))]);
    if (value) buf += dec.decode(value);
    if (until(buf)) return buf;
  }
  return buf;
}

describe('live change events', () => {
  it('requires auth', async () => { expect((await fetch(`${base}/api/events`)).status).toBe(401); });

  it('streams a change event after a write, but not for reads or failed writes', async () => {
    const ctrl = new AbortController();
    const res = await fetch(`${base}/api/events`, { headers: auth(), signal: ctrl.signal });
    expect(res.headers.get('content-type')).toMatch(/text\/event-stream/);
    const reader = res.body.getReader();
    await readEvents(reader, (b) => b.includes('event: hello'));

    await fetch(`${base}/api/customers`, { method: 'POST', headers: auth(), body: JSON.stringify({}) }); // 400 -> no event
    await fetch(`${base}/api/bootstrap`, { headers: auth() }); // GET -> no event
    await fetch(`${base}/api/customers`, { method: 'POST', headers: auth(), body: JSON.stringify({ name: 'Live Co' }) }); // 200
    const got = await readEvents(reader, (b) => b.includes('event: change'));
    expect(got).toContain('event: change');
    expect((got.match(/event: change/g) || []).length).toBe(1);
    expect(got).toContain('"path":"/api/customers"');
    ctrl.abort();
  });

  it('normalises numeric ids in the event path', async () => {
    const ctrl = new AbortController();
    const res = await fetch(`${base}/api/events`, { headers: auth(), signal: ctrl.signal });
    const reader = res.body.getReader();
    await readEvents(reader, (b) => b.includes('event: hello'));
    await fetch(`${base}/api/customers/1/status`, { method: 'PUT', headers: auth(), body: JSON.stringify({ isDeleted: false }) });
    expect(await readEvents(reader, (b) => b.includes('event: change'))).toContain('/api/customers/:id/status');
    ctrl.abort();
  });
});

describe('password upgrade', () => {
  const H = { 'Content-Type': 'application/json' };
  it('logs in legacy bcrypt users and upgrades them to scrypt', async () => {
    const bcrypt = (await import('bcryptjs')).default; const { db } = await import('../db.js');
    db.prepare("INSERT OR REPLACE INTO users (username, password_hash, role) VALUES ('legacy', ?, 'user')").run(bcrypt.hashSync('old-pw', 4));
    const bad = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: H, body: JSON.stringify({ username: 'legacy', password: 'nope' }) });
    expect(bad.status).toBe(401);
    const ok = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: H, body: JSON.stringify({ username: 'legacy', password: 'old-pw' }) });
    expect(ok.status).toBe(200);
    for (let i = 0; i < 40 && !db.prepare("SELECT password_hash FROM users WHERE username='legacy'").get().password_hash.startsWith('scrypt$'); i++) await new Promise((r) => setTimeout(r, 50));
    expect(db.prepare("SELECT password_hash FROM users WHERE username='legacy'").get().password_hash.startsWith('scrypt$')).toBe(true);
    const again = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: H, body: JSON.stringify({ username: 'legacy', password: 'old-pw' }) });
    expect(again.status).toBe(200);
    expect((await fetch(`${base}/api/auth/login`, { method: 'POST', headers: H, body: JSON.stringify({ username: 'legacy', password: 'wrong' }) })).status).toBe(401);
  });
});
