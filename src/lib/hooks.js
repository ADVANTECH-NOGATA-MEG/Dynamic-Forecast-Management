import { useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';
import { getLiveStatus, onChange, onStatus } from './live.js';

export const fmt = (n) => (n == null ? '-' : Number(n).toLocaleString());
export const pct = (n) => (n == null ? '-' : `${Math.round(n * 100)}%`);

// Loads customers/products/etc. once for filters.
export function useLookups() {
  const [data, setData] = useState({ customers: [], products: [] });
  useEffect(() => { apiFetch('/api/bootstrap').then((d) => setData({ customers: d.customers, products: d.products })).catch(() => {}); }, []);
  const customerName = (id) => data.customers.find((c) => c.id === Number(id))?.name || id;
  return { ...data, customerName };
}

// Pass a falsy `path` to skip the request. Data refetches silently (no flicker) whenever anything
// changes on the server, so charts and comparisons stay live. Pass { live: false } to opt out.
export function useApi(path, deps = [], { live = true } = {}) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [bump, setBump] = useState(0);
  useEffect(() => {
    if (!live || !path) return undefined;
    let timer;
    const off = onChange(() => { clearTimeout(timer); timer = setTimeout(() => setBump((n) => n + 1), 250 + Math.random() * 1500); }); // jitter spreads the refetch burst when many users are online
    return () => { clearTimeout(timer); off(); };
  }, [live, path]);
  useEffect(() => {
    if (!path) { setState({ data: null, error: '', loading: false }); return undefined; }
    let alive = true;
    setState((s) => ({ ...s, loading: s.data == null }));
    apiFetch(path).then((data) => alive && setState({ data, error: '', loading: false })).catch((e) => alive && setState((s) => ({ data: s.data, error: e.message, loading: false })));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, bump, ...deps]);
  return state;
}

export function useLiveStatus() {
  const [s, setS] = useState(getLiveStatus());
  useEffect(() => { const off1 = onStatus(setS); const off2 = onChange(() => {}); return () => { off1(); off2(); }; }, []);
  return s;
}

export const qs = (o) => { const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)); const s = p.toString(); return s ? `?${s}` : ''; };
