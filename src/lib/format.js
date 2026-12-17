export const jpy = (n) => (n == null ? '-' : `¥${Math.round(n).toLocaleString()}`);
export const jpyShort = (n) => { const a = Math.abs(n); return a >= 1e9 ? `¥${(n / 1e9).toFixed(1)}B` : a >= 1e6 ? `¥${(n / 1e6).toFixed(1)}M` : a >= 1e3 ? `¥${(n / 1e3).toFixed(0)}K` : `¥${Math.round(n)}`; };
