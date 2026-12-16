import 'dotenv/config';
import { createApp } from './app.js';
import { db } from './db.js';
import { startIngestScheduler } from './ingest.js';
import { startBackupScheduler } from './backup.js';

process.env.UV_THREADPOOL_SIZE ||= '8'; // scrypt + gzip run on the libuv pool; the default of 4 is tight with many users
const app = createApp();
const port = Number(process.env.API_PORT || 8787);
const host = process.env.HOST || '0.0.0.0';
const server = app.listen(port, host, () => {
  console.log(`API and web app listening on http://${host}:${port}`);
  startIngestScheduler({ baseUrl: `http://127.0.0.1:${port}` });
  startBackupScheduler();
});

// Connection hygiene for many concurrent browsers (SSE streams stay open on purpose).
server.keepAliveTimeout = 65_000;
server.headersTimeout = 70_000;
server.requestTimeout = 120_000;
server.maxConnections = Number(process.env.MAX_CONNECTIONS || 2000);

// A bad request must never take the whole service down for everyone else.
process.on('uncaughtException', (err) => console.error('[fatal-guard] uncaughtException:', err));
process.on('unhandledRejection', (err) => console.error('[fatal-guard] unhandledRejection:', err));

let closing = false;
function shutdown(signal) {
  if (closing) return;
  closing = true;
  console.log(`[api] ${signal} received, shutting down`);
  server.close(() => { try { db.pragma('wal_checkpoint(TRUNCATE)'); db.close(); } catch { /* already closed */ } process.exit(0); });
  server.closeAllConnections?.();
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
