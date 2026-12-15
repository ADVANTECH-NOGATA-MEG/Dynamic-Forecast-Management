import { useEffect, useState } from 'react';

// The "baseline" is a pinned forecast version (or none). Everything that compares against it
// (dashboard delta, waterfall) updates live because it is compared with the live forecast.
const KEY = 'df_baseline';
const EVT = 'df-baseline-changed';
export const getBaseline = () => localStorage.getItem(KEY) || '';
export function setBaseline(id) {
  if (id) localStorage.setItem(KEY, String(id)); else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}
export function useBaseline() {
  const [b, setB] = useState(getBaseline());
  useEffect(() => { const f = () => setB(getBaseline()); window.addEventListener(EVT, f); window.addEventListener('storage', f); return () => { window.removeEventListener(EVT, f); window.removeEventListener('storage', f); }; }, []);
  return [b, setBaseline];
}
