import { chromium } from 'playwright';

const BASE_URL = process.env.UI_BASE_URL || 'http://127.0.0.1:5190/#/login';
const MAX_MS = Number(process.env.MAX_RESPONSE_MS || 500);
const ROUNDS = Number(process.env.ROUNDS || 100);

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

const failures = [];
page.on('pageerror', (err) => failures.push({ type: 'pageerror', msg: String(err) }));
page.on('requestfailed', (req) => {
  const u = req.url();
  if (u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com')) return;
  failures.push({ type: 'requestfailed', msg: `${u} :: ${req.failure()?.errorText}` });
});

await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 20000 });
await page.fill('input[placeholder="Your username"]', 'admin');
await page.fill('input[type="password"]', 'admin');
await Promise.all([
  page.waitForURL(/#\/(dashboard|forecast|customers|products|orders|mrp|offset|waterfall|lifecycle|logs|users|exceptions)/, { timeout: 10000 }),
  page.click('button[type="submit"]')
]);

await page.waitForTimeout(1000);

const results = await page.evaluate(async ({ rounds, maxMs }) => {
  const rows = [];

  const ensureDashboard = () => {
    if (!location.hash.includes('/dashboard')) {
      location.hash = '#/dashboard';
    }
  };

  for (let i = 0; i < rounds; i++) {
    ensureDashboard();
    await new Promise((r) => setTimeout(r, 30));

    const buttons = Array.from(document.querySelectorAll('button')).filter((b) => {
      if (!(b instanceof HTMLButtonElement)) return false;
      if (b.disabled) return false;
      const rect = b.getBoundingClientRect();
      if (rect.width <= 6 || rect.height <= 6) return false;
      const text = (b.textContent || '').trim();
      if (!text) return false;
      return true;
    });

    if (buttons.length === 0) {
      rows.push({ i, ok: false, ms: null, reason: 'no-clickable-buttons' });
      continue;
    }

    const btn = buttons[i % buttons.length];
    const t0 = performance.now();
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));

    const ms = await new Promise((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve(performance.now() - t0));
      });
    });

    rows.push({ i, ok: ms <= maxMs, ms, label: (btn.textContent || '').trim().slice(0, 60) });
  }
  return rows;
}, { rounds: ROUNDS, maxMs: MAX_MS });

await browser.close();

const bad = results.filter((r) => !r.ok);
const numeric = results.filter(r => typeof r.ms === 'number');
const stats = {
  total: results.length,
  measured: numeric.length,
  failed: bad.length,
  maxMs: Math.max(...numeric.map(r => r.ms), 0),
  avgMs: numeric.reduce((a, b) => a + b.ms, 0) / Math.max(1, numeric.length),
  failures,
};

console.log(JSON.stringify({ stats, bad: bad.slice(0, 10) }, null, 2));

if (bad.length > 0 || failures.length > 0) process.exit(1);
