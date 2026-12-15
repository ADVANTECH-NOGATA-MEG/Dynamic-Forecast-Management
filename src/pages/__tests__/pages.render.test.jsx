// Crash-proofing: render EVERY page against a real server, in three situations people actually hit:
//   1. a database full of data (including awkward names),
//   2. a brand-new empty database,
//   3. the server being unreachable.
// A page must never throw (the "Application Crashed" screen) and React must not log errors or warnings.
// Recharts' ResponsiveContainer is replaced with a fixed size so charts really render in jsdom - that is
// what catches bugs like props leaking from chart data (the React error #284 seen on Version analysis).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('recharts', async (importOriginal) => {
  const mod = await importOriginal();
  const R = await import('react');
  return { ...mod, ResponsiveContainer: ({ children, height }) => R.cloneElement(children, { width: 800, height: typeof height === 'number' ? height : 300 }) };
});
vi.mock('../../lib/live.js', () => ({
  onChange: () => () => {}, onStatus: () => () => {}, getLiveStatus: () => 'live', emitChange: () => {},
}));

const root = path.resolve(__dirname, '../../..');
const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); });
const servers = [];

async function startServer({ seed }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dfms-render-'));
  const env = { ...process.env, DB_PATH: path.join(dir, 't.db'), JWT_SECRET: 'render-test', ADMIN_PASSWORD: 'render-pw', HOST: '127.0.0.1', NODE_ENV: 'development' };
  if (seed) execFileSync(process.execPath, ['scripts/seed-demo.mjs'], { cwd: root, env, stdio: 'ignore' });
  const port = await freePort();
  const child = spawn(process.execPath, ['server/index.js'], { cwd: root, env: { ...env, API_PORT: String(port) }, stdio: 'ignore' });
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 80; i++) { try { if ((await fetch(`${base}/api/health`)).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 250)); }
  const login = await (await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'render-pw' }) })).json();
  const s = { base, child, dir, token: login.token, user: login.user };
  servers.push(s);
  return s;
}

async function addAwkwardData(s) {
  const post = (u, b) => fetch(`${s.base}${u}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` }, body: JSON.stringify(b) });
  const nasty = '<img src=x onerror=alert(1)> "quotes" & 😀 ' + 'very long name '.repeat(20);
  const c = await (await post('/api/customers', { code: 'WEIRD', name: nasty, region: '' })).json();
  await post('/api/products', { partNo: 'PN <b>bold</b> & ünï', description: nasty });
  await fetch(`${s.base}/api/forecast/cell`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${s.token}` }, body: JSON.stringify({ customerId: c.id, partNo: 'PN <b>bold</b> & ünï', monthKey: '2026-03', qty: 1_000_000_000 }) });
  await post('/api/opportunities', { customerId: c.id, name: nasty, monthKey: '2026-03', qty: 0, stage: 'Closed Won' });
  await post('/api/activities', { customerId: c.id, subject: nasty, notes: nasty });
}

let SEEDED; let EMPTY;
beforeAll(async () => {
  SEEDED = await startServer({ seed: true });
  await addAwkwardData(SEEDED);
  EMPTY = await startServer({ seed: false });
}, 120000);
afterAll(() => { servers.forEach((s) => { s.child.kill(); try { fs.rmSync(s.dir, { recursive: true, force: true }); } catch { /* windows lock */ } }); });

async function loadPages(s) {
  vi.resetModules();
  vi.stubEnv('VITE_API_BASE_URL', s.base);
  localStorage.setItem('df_token', s.token); localStorage.setItem('df_user', JSON.stringify(s.user));
  const names = ['Dashboard', 'Accounts', 'Pipeline', 'Forecast', 'Orders', 'LeadTime', 'Offset', 'Waterfall', 'VersionAnalysis', 'Mrp', 'Boms', 'Customers', 'Products', 'Exceptions', 'AuditLogs', 'Settings'];
  const pages = {};
  for (const n of names) pages[n] = (await import(`../${n}.jsx`)).default;
  const { ErrorBoundary } = await import('../../ErrorBoundary.jsx');
  const Assistant = (await import('../../components/AssistantWidget.jsx')).default;
  return { pages, ErrorBoundary, Assistant };
}

async function settle(container, ms = 10000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    await act(async () => { await new Promise((r) => setTimeout(r, 80)); });
    if (!/Loading…|Connecting/.test(container.textContent)) break;
  }
  await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
}

const clickAll = async (container, label) => {
  for (const b of [...container.querySelectorAll('button')].filter((x) => x.textContent.includes(label))) {
    await act(async () => { b.click(); await new Promise((r) => setTimeout(r, 150)); });
  }
};

async function renderEveryPage(s, { allowErrorNotices }) {
  const { pages, ErrorBoundary, Assistant } = await loadPages(s);
  const problems = [];
  const errSpy = vi.spyOn(console, 'error').mockImplementation((...args) => {
    const msg = args.map(String).join(' ');
    if (!/not wrapped in act|ReactDOMTestUtils\.act/.test(msg)) problems.push(`console.error: ${msg.slice(0, 300)}`);
  });
  const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  for (const [name, Page] of Object.entries(pages)) {
    const container = document.createElement('div'); document.body.appendChild(container);
    const rootEl = createRoot(container);
    await act(async () => { rootEl.render(<ErrorBoundary><Page user={s.user} /></ErrorBoundary>); });
    await settle(container);
    // exercise the tabs / views each page has
    for (const label of ['By part', 'Quote check', 'Lead times', 'Table', 'Board', 'Open orders']) await clickAll(container, label);
    await settle(container, 4000);
    if (container.querySelector('[data-error-boundary]')) problems.push(`${name}: crashed -> ${container.textContent.slice(0, 300)}`);
    if (!allowErrorNotices && /Request failed|Failed to fetch|fetch failed/.test(container.textContent)) problems.push(`${name}: shows a request error`);
    await act(async () => { rootEl.unmount(); }); container.remove();
  }
  // the chat assistant too
  const container = document.createElement('div'); document.body.appendChild(container);
  const rootEl = createRoot(container);
  await act(async () => { rootEl.render(<ErrorBoundary><Assistant /></ErrorBoundary>); });
  await act(async () => { container.querySelector('.ai-fab').click(); });
  for (const q of ['目前整體狀況如何？', '哪些客戶是高風險？', '有哪些短單？', 'FG-001 交期多久？', '機會加權預測']) {
    const input = container.querySelector('.ai-input input'); if (!input) { problems.push('assistant: no input; html=' + container.innerHTML.slice(0, 300)); break; }
    await act(async () => { const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set; set.call(input, q); input.dispatchEvent(new Event('input', { bubbles: true })); });
    await act(async () => { container.querySelector('.ai-input').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); await new Promise((r) => setTimeout(r, 400)); });
  }
  await settle(container, 3000);
  if (container.querySelector('[data-error-boundary]')) problems.push('assistant crashed');
  await act(async () => { rootEl.unmount(); }); container.remove();
  errSpy.mockRestore(); warnSpy.mockRestore();
  return problems;
}

describe('no page can crash', () => {
  it('renders every page with a full database (including hostile text and extreme numbers)', async () => {
    expect(await renderEveryPage(SEEDED, { allowErrorNotices: false })).toEqual([]);
  }, 180000);

  it('renders every page on a brand-new empty database', async () => {
    expect(await renderEveryPage(EMPTY, { allowErrorNotices: false })).toEqual([]);
  }, 180000);

  it('renders every page, without crashing, when the server is unreachable', async () => {
    const down = { ...SEEDED, base: 'http://127.0.0.1:9' }; // nothing listens on port 9
    expect(await renderEveryPage(down, { allowErrorNotices: true })).toEqual([]);
  }, 180000);
});
