// Role-based access control. One table decides what every role may read or write, and one middleware
// (`guard`) applies it to every /api request before anything is served - including cached responses.
//
//   resource  : what a URL belongs to (customers, orders, forecast, ...)
//   action    : r (GET/HEAD) or w (everything else)
//   scope     : a user can be restricted to some customers. Scoped users may only use the "scopeable"
//               resources, and every answer is filtered to their customers.
import { db } from './db.js';
import { decodeToken } from './auth.js';

export const ROLES = ['admin', 'manager', 'planner', 'sales', 'viewer'];
export const RESOURCES = ['users', 'system', 'audit', 'customers', 'products', 'forecast', 'orders', 'boms', 'supply', 'versions', 'offset', 'analytics', 'crm', 'exceptions', 'core'];
// resources whose data can be limited to a customer list (and that a customer-restricted user may use)
export const SCOPEABLE = new Set(['customers', 'products', 'forecast', 'orders', 'offset', 'crm', 'core']);

const ALL_RW = Object.fromEntries(RESOURCES.map((r) => [r, 'rw']));
const READ_ALL = Object.fromEntries(RESOURCES.map((r) => [r, 'r']));
export const PERMISSIONS = {
  // everything, including account management, backup/restore and system status
  admin: ALL_RW,
  // runs the business data; cannot manage accounts or the system
  manager: { ...ALL_RW, users: '', system: '' },
  // maintains planning data; customers are read-only
  planner: { ...READ_ALL, users: '', system: '', audit: '', customers: 'r', products: 'rw', forecast: 'rw', orders: 'rw', boms: 'rw', supply: 'rw', versions: 'rw', exceptions: 'rw', core: 'r' },
  // account owners: forecast and CRM for their own customers (always customer-restricted)
  sales: { users: '', system: '', audit: '', customers: 'r', products: 'r', forecast: 'rw', orders: 'r', boms: '', supply: '', versions: '', offset: 'r', analytics: '', crm: 'rw', exceptions: '', core: 'r' },
  // read-only
  viewer: { ...READ_ALL, users: '', system: '', audit: '' },
};
export const ALWAYS_SCOPED = new Set(['sales']);

// Order matters: first match wins. Paths are relative to /api.
const RULES = [
  [/^\/(health|auth\/login)$/, null], // public
  [/^\/(auth\/(me|password)|events|roles)(\/|$)/, 'self'], // any signed-in user
  [/^\/users(\/|$)/, 'users'],
  [/^\/(backup|restore|system|data-sources)(\/|$)/, 'system'],
  [/^\/audit-logs/, 'audit'],
  [/^\/import-exceptions/, 'exceptions'],
  [/^\/customers\/\d+\/360/, 'crm'],
  [/^\/customers(\/|$)/, 'customers'],
  [/^\/products(\/|$)/, 'products'],
  [/^\/forecast(\/|$)/, 'forecast'],
  [/^\/orders(\/|$)/, 'orders'],
  [/^\/boms(\/|$)/, 'boms'],
  [/^\/(inventory|lead-times)(\/|$)/, 'supply'],
  [/^\/(versions|waterfall|compare)(\/|$)/, 'versions'],
  [/^\/offset\/by-part/, 'analytics'],
  [/^\/offset(\/|$)/, 'offset'],
  [/^\/(insights|mrp|assistant|pipeline|dashboard|analytics)(\/|$)/, 'analytics'],
  [/^\/(activities|opportunities)(\/|$)/, 'crm'],
  [/^\/(bootstrap|process-map|overview)$/, 'core'],
];

export function classify(path) {
  for (const [re, res] of RULES) if (re.test(path)) return { resource: res, known: true };
  return { resource: undefined, known: false };
}

export const permissionsFor = (role) => PERMISSIONS[role] || PERMISSIONS.viewer;
export const can = (role, resource, action) => (permissionsFor(role)[resource] || '').includes(action === 'w' ? 'w' : 'r');

let stmt = null; // prepared lazily: the tables exist only after initDb()
const statements = () => stmt || (stmt = {
  user: db.prepare('SELECT id, username, role, active, token_version as tv, must_change_password as mustChange, display_name as displayName FROM users WHERE id=?'),
  scope: db.prepare('SELECT customer_id as id FROM user_customers WHERE user_id=?'),
});

const httpError = (status, message) => Object.assign(new Error(message), { status });

// Current record of a signed-in user (role changes and disabling take effect on the very next request).
export function loadAccount(id) {
  const u = statements().user.get(id);
  if (!u) return null;
  const ids = statements().scope.all(id).map((r) => r.id);
  const scoped = ALWAYS_SCOPED.has(u.role) || ids.length > 0;
  return { ...u, active: !!u.active, mustChange: !!u.mustChange, scope: scoped ? new Set(ids) : null };
}

export const scopeKey = (account) => (account.scope ? `s:${[...account.scope].sort((a, b) => a - b).join(',')}` : 'all');

// Express middleware for /api: authenticate, authorize, attach req.user / req.scope.
export function guard(req, _res, next) {
  const { resource, known } = classify(req.path);
  if (resource === null) return next(); // public
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next(httpError(401, 'Unauthorized'));
  let claims;
  try { claims = decodeToken(header.slice(7)); } catch { return next(httpError(401, 'Invalid token')); }
  const account = loadAccount(claims.sub);
  if (!account || !account.active || account.tv !== (claims.tv ?? 0)) return next(httpError(401, 'Session expired'));
  req.user = { sub: account.id, username: account.username, role: account.role, mustChange: account.mustChange };
  req.scope = account.scope; req.scopeKey = scopeKey(account);
  if (resource === 'self') return next();
  if (!known) return next(); // unknown route: the router answers 404
  // a user who must change the password can do nothing else first
  if (account.mustChange) return next(httpError(403, 'Password change required'));
  const action = req.method === 'GET' || req.method === 'HEAD' ? 'r' : 'w';
  if (!can(account.role, resource, action)) return next(httpError(403, `Your role (${account.role}) cannot ${action === 'r' ? 'view' : 'change'} ${resource}`));
  if (account.scope && !SCOPEABLE.has(resource)) return next(httpError(403, 'Not available for customer-restricted accounts'));
  return next();
}

export const inScope = (req, customerId) => !req.scope || req.scope.has(Number(customerId));
export function requireInScope(req, customerId) {
  if (!inScope(req, customerId)) throw httpError(403, 'This customer is outside your assigned customers');
}
export const scopeRows = (req, rows, key = 'customerId') => (req.scope ? rows.filter((r) => req.scope.has(r[key])) : rows);
