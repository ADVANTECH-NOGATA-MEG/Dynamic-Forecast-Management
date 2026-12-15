// Server-Sent Events broker: every successful write under /api notifies connected clients so
// charts and comparisons can recompute immediately (no manual refresh).
const clients = new Set();
let seq = 0;

export const broadcast = (event) => {
  const payload = `id: ${++seq}\nevent: change\ndata: ${JSON.stringify({ ...event, seq, at: new Date().toISOString() })}\n\n`;
  for (const res of clients) res.write(payload);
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

export function sseHandler(req, res) {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  res.flushHeaders();
  res.write(`retry: 3000\nevent: hello\ndata: ${JSON.stringify({ clients: clients.size + 1 })}\n\n`);
  clients.add(res);
  const beat = setInterval(() => res.write(': ping\n\n'), 25_000);
  req.on('close', () => { clearInterval(beat); clients.delete(res); });
}
