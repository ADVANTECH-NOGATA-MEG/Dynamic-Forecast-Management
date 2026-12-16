import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(path.resolve(process.cwd(), 'data'), 'app.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
export const db = new Database(dbPath);

export function initDb() {
  db.pragma('journal_mode = WAL');
  db.pragma('synchronous = NORMAL');
  db.pragma('busy_timeout = 8000');
  db.pragma('cache_size = -65536');
  db.pragma('temp_store = MEMORY');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'planner',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY,
      code TEXT,
      name TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT 'Asia',
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      part_no TEXT UNIQUE NOT NULL,
      description TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS boms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      top_part_no TEXT NOT NULL,
      component_part_no TEXT NOT NULL,
      qty REAL NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_boms_top_component_unique
      ON boms(top_part_no, component_part_no);

    CREATE INDEX IF NOT EXISTS idx_boms_top_part_no
      ON boms(top_part_no);

    CREATE TABLE IF NOT EXISTS forecast_rows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      part_no TEXT NOT NULL,
      month_key TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 0,
      version_no INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(customer_id, part_no, month_key)
    );

    CREATE INDEX IF NOT EXISTS idx_forecast_customer ON forecast_rows(customer_id);
    CREATE INDEX IF NOT EXISTS idx_forecast_part ON forecast_rows(part_no);

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT NOT NULL,
      customer_id INTEGER NOT NULL,
      part_no TEXT NOT NULL,
      month_key TEXT NOT NULL,
      qty INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(order_no, part_no)
    );
    CREATE INDEX IF NOT EXISTS idx_orders_cell ON orders(customer_id, part_no, month_key);

    CREATE TABLE IF NOT EXISTS forecast_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      note TEXT,
      created_by TEXT,
      total_qty INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS forecast_version_rows (
      version_id INTEGER NOT NULL REFERENCES forecast_versions(id) ON DELETE CASCADE,
      customer_id INTEGER NOT NULL,
      part_no TEXT NOT NULL,
      month_key TEXT NOT NULL,
      qty INTEGER NOT NULL,
      PRIMARY KEY (version_id, customer_id, part_no, month_key)
    );

    CREATE TABLE IF NOT EXISTS inventory (
      part_no TEXT PRIMARY KEY,
      on_hand INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lead_times (
      part_no TEXT PRIMARY KEY,
      lt_days INTEGER NOT NULL DEFAULT 0,
      ship_days INTEGER NOT NULL DEFAULT 0,
      note TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      type TEXT NOT NULL DEFAULT 'Note',
      subject TEXT NOT NULL,
      notes TEXT,
      due_date TEXT,
      status TEXT NOT NULL DEFAULT 'Open',
      owner TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_activities_customer ON activities(customer_id, status);

    CREATE TABLE IF NOT EXISTS opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      part_no TEXT,
      month_key TEXT NOT NULL,
      qty INTEGER NOT NULL DEFAULT 0,
      stage TEXT NOT NULL DEFAULT 'Prospecting',
      probability INTEGER NOT NULL DEFAULT 10,
      owner TEXT,
      note TEXT,
      converted_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_opps_customer ON opportunities(customer_id, stage);

    CREATE TABLE IF NOT EXISTS import_exceptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      row_ref TEXT,
      customer_code TEXT,
      part_no TEXT,
      error TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_key TEXT,
      before_json TEXT,
      after_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const customerCols = db.prepare("PRAGMA table_info(customers)").all().map(c => c.name);
  if (!customerCols.includes('region')) {
    db.exec("ALTER TABLE customers ADD COLUMN region TEXT NOT NULL DEFAULT 'Asia'");
  }

  const orderCols = db.prepare('PRAGMA table_info(orders)').all().map((c) => c.name);
  if (!orderCols.includes('order_date')) db.exec('ALTER TABLE orders ADD COLUMN order_date TEXT');
  if (!orderCols.includes('requested_date')) db.exec('ALTER TABLE orders ADD COLUMN requested_date TEXT');
  const custCols = db.prepare('PRAGMA table_info(customers)').all().map((c) => c.name);
  if (!custCols.includes('meta')) db.exec('ALTER TABLE customers ADD COLUMN meta TEXT'); // extra source fields (JSON): sales entity, sales person, end customers, ...
  if (!orderCols.includes('meta')) db.exec('ALTER TABLE orders ADD COLUMN meta TEXT'); // extra source fields (JSON): end customer, sales, amounts, ...
  for (const [col, ddl] of [['plant', 'TEXT'], ['prod_line', 'TEXT'], ['district', 'TEXT'], ['amount_jpy', 'REAL']]) if (!orderCols.includes(col)) db.exec(`ALTER TABLE orders ADD COLUMN ${col} ${ddl}`);
  const prodCols = db.prepare('PRAGMA table_info(products)').all().map((c) => c.name);
  if (!prodCols.includes('prod_line')) db.exec('ALTER TABLE products ADD COLUMN prod_line TEXT');
  db.exec(`CREATE TABLE IF NOT EXISTS process_map (line TEXT PRIMARY KEY, process TEXT NOT NULL CHECK (process IN ('SMT','Assembly','Other')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))`);
  // rows imported before these became real columns keep the values in meta: copy them over once
  db.exec(`UPDATE orders SET plant=json_extract(meta,'$.Plant'), prod_line=json_extract(meta,'$."Product line"'), district=json_extract(meta,'$."Sales district"'), amount_jpy=json_extract(meta,'$."Amount JPY"') WHERE meta IS NOT NULL AND plant IS NULL AND prod_line IS NULL AND district IS NULL AND amount_jpy IS NULL`);
  db.exec('UPDATE products SET prod_line=(SELECT o.prod_line FROM orders o WHERE o.part_no=products.part_no AND o.prod_line IS NOT NULL LIMIT 1) WHERE prod_line IS NULL');

  const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  for (const [col, ddl] of [['display_name', 'TEXT'], ['email', 'TEXT'], ['active', 'INTEGER NOT NULL DEFAULT 1'], ['token_version', 'INTEGER NOT NULL DEFAULT 0'], ['must_change_password', 'INTEGER NOT NULL DEFAULT 0'], ['last_login_at', 'TEXT']]) {
    if (!userCols.includes(col)) db.exec(`ALTER TABLE users ADD COLUMN ${col} ${ddl}`);
  }
  db.exec(`CREATE TABLE IF NOT EXISTS user_customers (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    customer_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, customer_id)
  )`);

  db.exec('CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at)');
}
