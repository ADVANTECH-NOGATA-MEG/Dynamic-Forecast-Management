import { useEffect, useState } from 'react';
import { apiFetch } from '../config/api.js';

export const fmt = (n) => (n == null ? '-' : Number(n).toLocaleString());
export const pct = (n) => (n == null ? '-' : `${Math.round(n * 100)}%`);

// Loads customers/products/etc. once for filters.
export function useLookups() {
  const [data, setData] = useState({ customers: [], products: [] });
  useEffect(() => { apiFetch('/api/bootstrap').then((d) => setData({ customers: d.customers, products: d.products })).catch(() => {}); }, []);
  const customerName = (id) => data.customers.find((c) => c.id === Number(id))?.name || id;
  return { ...data, customerName };
}

// Pass a falsy `path` to skip the request.
export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  useEffect(() => {
    if (!path) { setState({ data: null, error: '', loading: false }); return undefined; }
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    apiFetch(path).then((data) => live && setState({ data, error: '', loading: false })).catch((e) => live && setState({ data: null, error: e.message, loading: false }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);
  return state;
}

export const qs = (o) => { const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)); const s = p.toString(); return s ? `?${s}` : ''; };
