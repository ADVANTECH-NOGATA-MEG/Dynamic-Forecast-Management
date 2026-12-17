// Account management: who may sign in, with which role, restricted to which customers.
import crypto from 'node:crypto';
import { db } from './db.js';
import { checkPasswordAsync, hashPassword, signToken } from './auth.js';
import { PERMISSIONS, RESOURCES, ROLES, SCOPEABLE, loadAccount } from './rbac.js';

const httpError = (status, message) => Object.assign(new Error(message), { status });
const int = (v) => Number.parseInt(v, 10);

export function checkPasswordPolicy(password) {
  const p = String(password || '');
  if (p.length < 8) throw httpError(400, 'Password must be at least 8 characters');
  if (p.length > 200) throw httpError(400, 'Password is too long');
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) throw httpError(400, 'Password must contain letters and numbers');
}
const tempPassword = () => `${crypto.randomBytes(4).toString('hex')}${crypto.randomInt(10, 99)}Aa`; // 12 chars, letters + digits

const SELECT = `SELECT u.id, u.username, u.display_name as displayName, u.email, u.role, u.active, u.must_change_password as mustChange,
  u.last_login_at as lastLoginAt, u.created_at as createdAt FROM users u`;

export function registerUserRoutes(app, { verifyToken, writeAudit }) {
  const scopeOf = (id) => db.prepare('SELECT customer_id as id FROM user_customers WHERE user_id=?').all(id).map((r) => r.id);
  const shape = (u) => ({ ...u, active: !!u.active, mustChange: !!u.mustChange, customerIds: scopeOf(u.id), restricted: u.role === 'sales' || scopeOf(u.id).length > 0 });
  const activeAdmins = () => db.prepare("SELECT COUNT(*) n FROM users WHERE role='admin' AND active=1").get().n;
  const cleanIds = (ids) => {
    const list = [...new Set((Array.isArray(ids) ? ids : []).map(int).filter(Number.isFinite))];
    const known = new Set(db.prepare('SELECT id FROM customers').all().map((c) => c.id));
    const bad = list.filter((id) => !known.has(id));
    if (bad.length) throw httpError(400, `unknown customer id: ${bad.join(', ')}`);
    return list;
  };
  const setScope = db.transaction((userId, ids) => {
    db.prepare('DELETE FROM user_customers WHERE user_id=?').run(userId);
    const ins = db.prepare('INSERT INTO user_customers (user_id, customer_id) VALUES (?, ?)');
    for (const id of ids) ins.run(userId, id);
  });
  const bump = (id) => db.prepare('UPDATE users SET token_version=token_version+1 WHERE id=?').run(id); // signs the person out everywhere
  const target = (req) => {
    const u = db.prepare(`${SELECT} WHERE u.id=?`).get(int(req.params.id));
    if (!u) throw httpError(404, 'user not found');
    return u;
  };
  const audit = (req, action, u, extra) => writeAudit(req.user.username, action, 'users', String(u.id), null, { username: u.username, ...extra });

  // ---- the signed-in user ----------------------------------------------------------------------------------
  app.get('/api/auth/me', verifyToken, (req, res) => {
    const a = loadAccount(req.user.sub);
    res.json({
      user: { id: a.id, username: a.username, displayName: a.displayName, role: a.role, mustChange: a.mustChange },
      permissions: PERMISSIONS[a.role] || PERMISSIONS.viewer,
      restricted: !!a.scope, customerIds: a.scope ? [...a.scope] : null, scopeable: [...SCOPEABLE],
    });
  });
  app.get('/api/roles', verifyToken, (_req, res) => res.json({ roles: ROLES, resources: RESOURCES, permissions: PERMISSIONS, scopeable: [...SCOPEABLE], alwaysRestricted: ['sales'] }));

  app.post('/api/auth/password', verifyToken, async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body || {};
      const row = db.prepare('SELECT * FROM users WHERE id=?').get(req.user.sub);
      if (!row || !(await checkPasswordAsync(String(currentPassword || ''), row.password_hash))) throw httpError(400, 'Current password is incorrect');
      checkPasswordPolicy(newPassword);
      if (newPassword === currentPassword) throw httpError(400, 'Choose a password different from the current one');
      db.prepare('UPDATE users SET password_hash=?, must_change_password=0, token_version=token_version+1 WHERE id=?').run(hashPassword(newPassword), row.id);
      writeAudit(row.username, 'change-password', 'users', String(row.id), null, null);
      const fresh = db.prepare('SELECT * FROM users WHERE id=?').get(row.id);
      res.json({ ok: true, token: signToken(fresh), user: { id: fresh.id, username: fresh.username, role: fresh.role } }); // old sessions end, this one continues
    } catch (e) { next(e); }
  });

  // ---- administration (admin only: see rbac.js "users") ---------------------------------------------------------
  app.get('/api/users', verifyToken, (_req, res) => res.json(db.prepare(`${SELECT} ORDER BY u.id`).all().map(shape)));

  app.post('/api/users', verifyToken, (req, res) => {
    const b = req.body || {};
    const username = String(b.username || '').trim();
    if (!/^[A-Za-z0-9._@-]{3,40}$/.test(username)) throw httpError(400, 'Username must be 3-40 characters: letters, numbers, . _ @ -');
    if (db.prepare('SELECT 1 FROM users WHERE lower(username)=lower(?)').get(username)) throw httpError(409, 'username already exists');
    if (!ROLES.includes(b.role)) throw httpError(400, `role must be one of ${ROLES.join(', ')}`);
    let password = b.password; let generated = false;
    if (!password) { password = tempPassword(); generated = true; } else checkPasswordPolicy(password);
    const ids = cleanIds(b.customerIds);
    const info = db.prepare('INSERT INTO users (username, password_hash, role, display_name, email, active, must_change_password) VALUES (?,?,?,?,?,1,?)')
      .run(username, hashPassword(password), b.role, String(b.displayName || '').trim().slice(0, 80) || null, String(b.email || '').trim().slice(0, 120) || null, b.mustChange === false && !generated ? 0 : 1);
    setScope(info.lastInsertRowid, ids);
    const u = db.prepare(`${SELECT} WHERE u.id=?`).get(info.lastInsertRowid);
    audit(req, 'create', u, { role: u.role, customerIds: ids });
    res.status(201).json({ ...shape(u), ...(generated ? { temporaryPassword: password } : {}) });
  });

  app.put('/api/users/:id', verifyToken, (req, res) => {
    const u = target(req); const b = req.body || {};
    const role = b.role === undefined ? u.role : b.role;
    const active = b.active === undefined ? !!u.active : !!b.active;
    if (!ROLES.includes(role)) throw httpError(400, `role must be one of ${ROLES.join(', ')}`);
    const losingAdmin = u.role === 'admin' && !!u.active && (role !== 'admin' || !active);
    if (losingAdmin && activeAdmins() <= 1) throw httpError(400, 'There must be at least one active administrator');
    if (u.id === req.user.sub && (role !== u.role || !active)) throw httpError(400, 'You cannot change your own role or disable your own account');
    const ids = b.customerIds === undefined ? null : cleanIds(b.customerIds);
    db.prepare('UPDATE users SET role=?, active=?, display_name=?, email=? WHERE id=?').run(role, active ? 1 : 0,
      b.displayName === undefined ? u.displayName : (String(b.displayName).trim().slice(0, 80) || null),
      b.email === undefined ? u.email : (String(b.email).trim().slice(0, 120) || null), u.id);
    if (ids) setScope(u.id, ids);
    if (role !== u.role || active !== !!u.active || ids) bump(u.id); // permissions changed: existing sessions must sign in again
    const fresh = db.prepare(`${SELECT} WHERE u.id=?`).get(u.id);
    audit(req, 'update', fresh, { role, active, customerIds: ids ?? undefined });
    res.json(shape(fresh));
  });

  app.post('/api/users/:id/reset-password', verifyToken, (req, res) => {
    const u = target(req);
    let password = req.body?.password; let generated = false;
    if (!password) { password = tempPassword(); generated = true; } else checkPasswordPolicy(password);
    db.prepare('UPDATE users SET password_hash=?, must_change_password=1, token_version=token_version+1 WHERE id=?').run(hashPassword(password), u.id);
    audit(req, 'reset-password', u, {});
    res.json({ ok: true, ...(generated ? { temporaryPassword: password } : {}) }); // shown once; the person must change it at the next sign-in
  });

  app.delete('/api/users/:id', verifyToken, (req, res) => {
    const u = target(req);
    if (u.id === req.user.sub) throw httpError(400, 'You cannot delete your own account');
    if (u.role === 'admin' && u.active && activeAdmins() <= 1) throw httpError(400, 'There must be at least one active administrator');
    db.prepare('DELETE FROM users WHERE id=?').run(u.id); // user_customers rows go with it (ON DELETE CASCADE)
    audit(req, 'delete', u, {});
    res.json({ ok: true });
  });
}
