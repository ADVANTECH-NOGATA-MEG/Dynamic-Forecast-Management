import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production'
  ? null
  : crypto.randomBytes(32).toString('hex'));

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is required when NODE_ENV=production');
}
if (process.env.NODE_ENV !== 'production' && !process.env.JWT_SECRET) {
  console.warn('[auth] JWT_SECRET is not set; tokens will be invalid after restart');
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
