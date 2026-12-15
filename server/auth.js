import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Development: persist a generated secret next to the local database so restarts keep users signed in.
function devSecret() {
  const file = path.resolve(process.env.JWT_SECRET_FILE || path.join(path.dirname(process.env.DB_PATH || path.join('data', 'app.db')), '.jwt-secret'));
  try { return fs.readFileSync(file, 'utf8').trim() || null; } catch { /* create below */ }
  const secret = crypto.randomBytes(32).toString('hex');
  try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, secret, { mode: 0o600 }); } catch { console.warn('[auth] could not persist JWT secret; tokens will be invalid after restart'); }
  return secret;
}

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? null : devSecret());

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is required when NODE_ENV=production');
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '12h' });
}

export function verifyToken(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export const hashPassword = (value) => bcrypt.hashSync(value, 10);
export const checkPassword = (plain, hash) => bcrypt.compareSync(plain, hash);
