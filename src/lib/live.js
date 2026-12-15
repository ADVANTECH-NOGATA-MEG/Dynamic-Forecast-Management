// Live-update channel: one shared SSE connection (fetch stream so the Authorization header is used,
// never a token in the URL). Subscribers are told whenever data changed anywhere, so every chart and
// comparison can recompute right away. Falls back to polling + refetch on focus.
import { API_BASE_URL } from '../config/api.js';

const changeListeners = new Set();
const statusListeners = new Set();
let status = 'idle'; // idle | connecting | live | offline
let abort = null;
let pollTimer = null;
let retry = 0;

const setStatus = (s) => { if (s !== status) { status = s; statusListeners.forEach((fn) => fn(s)); } };
export const getLiveStatus = () => status;
export const emitChange = (info = { local: true }) => changeListeners.forEach((fn) => fn(info));

export function parseSse(buffer) {
  const events = []; const parts = buffer.split('\n\n'); const rest = parts.pop();
  for (const block of parts) {
    const ev = { event: 'message', data: '' };
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) ev.event = line.slice(6).trim();
      else if (line.startsWith('data:')) ev.data += line.slice(5).trim();
    }
    if (ev.data || ev.event !== 'message') events.push(ev);
  }
  return { events, rest };
}

async function connect() {
  const token = localStorage.getItem('df_token');
  if (!token) { setStatus('idle'); return; }
  abort = new AbortController();
  setStatus('connecting');
  try {
    const res = await fetch(`${API_BASE_URL}/api/events`, { headers: { Authorization: `Bearer ${token}` }, signal: abort.signal });
    if (res.status === 401) { window.dispatchEvent(new Event('df-auth-expired')); setStatus('idle'); return; }
    if (!res.ok || !res.body) throw new Error(`events ${res.status}`);
    const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const parsed = parseSse(buf); buf = parsed.rest;
      for (const ev of parsed.events) {
        if (ev.event === 'hello') { setStatus('live'); if (retry > 0) emitChange({ reconnected: true }); retry = 0; }
        else if (ev.event === 'change') emitChange(JSON.parse(ev.data));
      }
    }
  } catch (e) { if (e.name === 'AbortError') return; }
  if (!changeListeners.size) return;
  setStatus('offline');
  retry += 1;
  setTimeout(() => changeListeners.size && !abort?.signal.aborted && connect(), Math.min(1000 * 2 ** retry, 15000));
}

function start() {
  if (abort && !abort.signal.aborted) return;
  connect();
  pollTimer = setInterval(() => { if (document.visibilityState === 'visible' && status !== 'live') emitChange({ poll: true }); }, 30000);
  document.addEventListener('visibilitychange', onVisible);
}
const onVisible = () => { if (document.visibilityState === 'visible') emitChange({ focus: true }); };

function stop() {
  abort?.abort(); abort = null; clearInterval(pollTimer);
  document.removeEventListener('visibilitychange', onVisible);
  setStatus('idle'); retry = 0;
}

export function onChange(fn) {
  changeListeners.add(fn); start();
  return () => { changeListeners.delete(fn); if (!changeListeners.size) stop(); };
}
export function onStatus(fn) { statusListeners.add(fn); fn(status); return () => statusListeners.delete(fn); }
