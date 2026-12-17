// Remove all business data (customers, products, forecast, orders, BOMs, versions, stock, lead times, CRM, exceptions)
// but keep user accounts, the audit log and data-source settings. A full copy of the database is written first.
// Usage: DB_PATH=data/demo.db node scripts/clear-data.mjs --yes     (stop the server first)
import fs from 'node:fs';
import path from 'node:path';
import { db } from '../server/db.js';

if (!process.argv.includes('--yes')) { console.error('Refusing to run without --yes'); process.exit(1); }
const dbPath = path.resolve(process.env.DB_PATH || path.join('data', 'app.db'));
const dir = path.join(path.dirname(dbPath), 'backups'); fs.mkdirSync(dir, { recursive: true });
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '_').slice(0, 15).replace(/^(\d{4})(\d{2})(\d{2})_/, '$1-$2-$3_');
const copy = path.join(dir, `dfms-${stamp}-before-clear.db`);
fs.writeFileSync(copy, db.serialize());
const tables = ['activities', 'opportunities', 'lead_times', 'inventory', 'forecast_version_rows', 'forecast_versions', 'orders', 'forecast_rows', 'boms', 'products', 'customers', 'import_exceptions', 'user_customers'];
const have = new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((t) => t.name));
const counts = {};
db.transaction(() => { for (const t of tables) if (have.has(t)) { counts[t] = db.prepare(`DELETE FROM ${t}`).run().changes; } })();
db.prepare('INSERT INTO audit_logs (actor, action, entity, entity_key, before_json, after_json) VALUES (?,?,?,?,?,?)').run('system', 'clear', 'business-data', null, JSON.stringify(counts), null);
db.exec('VACUUM');
console.log(JSON.stringify({ backup: copy, removed: counts }));
