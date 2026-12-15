// Server-Sent Events broker: every successful write under /api notifies connected clients so
// charts and comparisons can recompute immediately (no manual refresh).
const clients = new Set();
let seq = 0;

export const broadcast = (event) => {
  const payload = `id: ${++seq}\nevent: change\ndata: ${JSON.stringify({ ...event, seq, at: new Date().toISOString() })}\n\n`;
  for (const res of clients) {
    try { res.write(payload); } catch { clients.delete(res); }
  }
};

export const clientCount = () => clients.size;

// Express middleware: broadcast after any successful non-GET /api request (except auth).
export function changeNotifier(req, res, next) {
  if (req.method !== 'GET' && req.path.startsWith('/api/') && !req.path.startsWith('/api/auth/')) {
    res.on('finish', () => {
      if (res.statusCode < 400) broadcast({ method: req.method, path: req.path.replace(/\/\d+(?=\/|$)/g, '/:id') });
    });
  }
  next();
}

const MAX_CLIENTS = Number(process.env.SSE_MAX_CLIENTS || 500);

export function sseHandler(req, res) {
  if (clients.size >= MAX_CLIENTS) return res.status(503).set('Retry-After', '10').json({ error: 'Too many live connections' });
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  res.write(`retry: 3000\nevent: hello\ndata: ${JSON.stringify({ clients: clients.size + 1 })}\n\n`);
  clients.add(res);
  const beat = setInterval(() => { try { res.write(': ping\n\n'); } catch { clients.delete(res); } }, 25_000);
  beat.unref?.();
  const drop = () => { clearInterval(beat); clients.delete(res); };
  req.on('close', drop); res.on('error', drop);
}
