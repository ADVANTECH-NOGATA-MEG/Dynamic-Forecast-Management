import zlib from 'node:zlib';
import { verifyToken } from './auth.js';

// Short-lived response cache for authenticated GET /api reads, plus gzip.
// Any write (non-GET) invalidates everything, so users always read their own changes; with many
// users reading the same pages only the first request after a change hits SQLite.
const TTL_MS = Number(process.env.API_CACHE_TTL_MS || 15_000);
const MAX_ENTRIES = 300;
const MAX_BODY = 8 * 1024 * 1024;
const SKIP = [/^\/events/, /^\/backup/, /^\/auth\//, /^\/health/];
const entries = new Map();
// Two invalidation domains. 'core' = forecast / orders / BOM / customers / products / versions (everything the heavy
// offset-style calculations read). 'aux' = activities, opportunities, lead times, stock. Aux-only writes leave
// core-only reads (offset, insights, bootstrap, waterfall, ...) cached.
let core = 0; let aux = 0;
const AUX_WRITE = /^\/(activities|lead-times|inventory)(\/|$)|^\/opportunities(?!\/\d+\/convert)/;
const CORE_ONLY_READ = /^\/(offset|insights|bootstrap|orders|waterfall|versions|compare)(\/|$)/;
export const cacheStats = { hits: 0, misses: 0 };

export function invalidateCache(kind = 'core') {
  if (kind === 'core') core += 1; else aux += 1;
  for (const [k, e] of entries) if (kind === 'core' || !e.coreOnly) entries.delete(k);
}

// Compute-once-per-data-version helper shared by all users: results are dropped on any write.
// Callers must treat returned values as read-only.
const memos = new Map(); let memoCore = -1; let memoAux = -1;
export function memo(key, fn, { coreOnly = true } = {}) {
  if (memoCore !== core || (!coreOnly && memoAux !== aux)) { memos.clear(); memoCore = core; memoAux = aux; } // simple and safe: any relevant bump drops all memos
  if (memos.has(key)) return memos.get(key);
  const value = fn(); memos.set(key, value); return value;
}

function send(res, entry, gzip) {
  res.set('Content-Type', 'application/json; charset=utf-8'); res.set('X-Cache', 'HIT'); res.set('Vary', 'Accept-Encoding');
  if (gzip && entry.gz) { res.set('Content-Encoding', 'gzip'); return res.end(entry.gz); }
  return res.end(entry.body);
}

export function apiCache(req, res, next) {
  if (req.method !== 'GET') {
    const kind = AUX_WRITE.test(req.path) ? 'aux' : 'core';
    invalidateCache(kind); // before the (synchronous) handler runs, so nobody can read a stale memo afterwards
    res.on('finish', () => invalidateCache(kind));
    return next();
  }
  if (SKIP.some((re) => re.test(req.path)) || !req.headers.authorization) return next(); // public or unauthenticated: let the route answer
  return verifyToken(req, res, () => {
    const gzip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const coreOnly = CORE_ONLY_READ.test(req.path);
    const key = `${req.scopeKey || ''}|${req.originalUrl}`; // restricted users must never get another user's cached answer
    const hit = entries.get(key);
    if (hit && hit.core === core && (hit.coreOnly || hit.aux === aux) && Date.now() - hit.at < TTL_MS) { cacheStats.hits += 1; return send(res, hit, gzip); }
    cacheStats.misses += 1;
    const vCore = core; const vAux = aux; const json = res.json.bind(res);
    res.json = (payload) => {
      if (res.statusCode !== 200) return json(payload);
      const body = Buffer.from(JSON.stringify(payload));
      const entry = { core: vCore, aux: vAux, coreOnly, at: Date.now(), body, gz: null };
      const store = () => { if (vCore === core && (coreOnly || vAux === aux) && body.length <= MAX_BODY) { if (entries.size >= MAX_ENTRIES) entries.clear(); entries.set(key, entry); } };
      res.set('Content-Type', 'application/json; charset=utf-8'); res.set('X-Cache', 'MISS'); res.set('Vary', 'Accept-Encoding');
      if (gzip && body.length > 1024) {
        return zlib.gzip(body, { level: 4 }, (err, gz) => {
          if (err || res.headersSent) { if (!res.headersSent) res.end(body); return; }
          entry.gz = gz; store(); res.set('Content-Encoding', 'gzip'); res.end(gz);
        });
      }
      store(); return res.end(body);
    };
    return next();
  });
}
