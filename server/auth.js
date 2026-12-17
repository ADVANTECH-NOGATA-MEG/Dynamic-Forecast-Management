import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { promisify } from 'node:util';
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
  return jwt.sign({ sub: user.id, username: user.username, role: user.role, tv: user.token_version || 0 }, JWT_SECRET, { expiresIn: '12h' });
}

export const decodeToken = (token) => jwt.verify(token, JWT_SECRET);

export function verifyToken(req, res, next) {
  if (req.user) return next(); // already authenticated (and authorized) by the /api guard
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

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };
const isScrypt = (hash) => typeof hash === 'string' && hash.startsWith('scrypt$');
const opts = { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p };

// sync: only used at startup (admin bootstrap) and in tests
export const hashPassword = (value) => {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(value, salt, SCRYPT.keylen, opts);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
};

export const checkPassword = (plain, hash) => {
  if (!isScrypt(hash)) return bcrypt.compareSync(plain, hash); // legacy hashes keep working
  const [, salt, key] = hash.split('$');
  const got = crypto.scryptSync(plain, Buffer.from(salt, 'hex'), SCRYPT.keylen, opts);
  return crypto.timingSafeEqual(got, Buffer.from(key, 'hex'));
};

export const needsRehash = (hash) => !isScrypt(hash);
export async function rehash(plain) {
  const salt = crypto.randomBytes(16);
  const key = await scryptAsync(plain, salt, SCRYPT.keylen, opts);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

// scrypt runs on libuv's thread pool, so a burst of logins does not block other requests.
// Legacy bcrypt hashes are verified with the yielding async compare, behind a small concurrency limit.
const MAX_HASHING = 6;
let hashing = 0;
const waiting = [];
const slot = () => new Promise((resolve) => {
  const go = () => { hashing += 1; resolve(); };
  if (hashing < MAX_HASHING) go(); else waiting.push(go);
});
const release = () => { hashing -= 1; waiting.shift()?.(); };
export async function checkPasswordAsync(plain, hash) {
  await slot();
  try {
    if (isScrypt(hash)) {
      const [, salt, key] = hash.split('$');
      const got = await scryptAsync(plain, Buffer.from(salt, 'hex'), SCRYPT.keylen, opts);
      return crypto.timingSafeEqual(got, Buffer.from(key, 'hex'));
    }
    return await new Promise((resolve, reject) => bcrypt.compare(plain, hash, (err, ok) => (err ? reject(err) : resolve(ok))));
  } finally { release(); }
}
