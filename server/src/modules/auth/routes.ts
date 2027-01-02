import { promisify } from 'node:util';
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { User } from './User.js';
import { signToken } from './token.js';
import { requireAuth } from './requireAuth.js';

const scrypt = promisify(scryptCallback);
const credentials = z.object({ email: z.string().trim().email().max(254), password: z.string().min(12).max(128) });
async function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const derived = await scrypt(password, salt, 64) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}
async function matchesPassword(password: string, encoded: string) {
  const [salt, storedHex] = encoded.split(':');
  if (!salt || !storedHex || !/^[a-f0-9]{128}$/i.test(storedHex)) return false;
  const actual = await scrypt(password, salt, 64) as Buffer;
  const expected = Buffer.from(storedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const authRouter = Router();
const attempts = new Map<string, { count: number; resetsAt: number }>();
function limitAuthAttempts(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) {
  const now = Date.now();
  if (attempts.size > 1000) {
    for (const [address, window] of attempts) if (window.resetsAt <= now) attempts.delete(address);
  }
  const key = req.ip ?? req.socket.remoteAddress ?? 'unknown';
  const current = attempts.get(key);
  if (!current || current.resetsAt <= now) {
    attempts.set(key, { count: 1, resetsAt: now + 15 * 60 * 1000 });
    return next();
  }
  if (current.count >= 10) {
    res.setHeader('Retry-After', Math.ceil((current.resetsAt - now) / 1000));
    return res.status(429).json({ error: 'Too many sign-in attempts. Please try again later.' });
  }
  current.count += 1;
  return next();
}

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('email').lean();
    if (!user) return res.status(401).json({ error: 'Authentication required' });
    return res.json({ user: { id: String(user._id), email: user.email } });
  } catch (error) { return next(error); }
});
authRouter.post('/register', limitAuthAttempts, async (req, res, next) => {
  try {
    const parsed = credentials.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and a password with at least 12 characters.' });
    const email = parsed.data.email.toLowerCase();
    if (await User.exists({ email })) return res.status(409).json({ error: 'Could not create an account with those details.' });
    const user = await User.create({ email, passwordHash: await hashPassword(parsed.data.password) });
    const auth = signToken(String(user._id));
    return res.status(201).json({ ...auth, user: { id: String(user._id), email: user.email } });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return res.status(409).json({ error: 'Could not create an account with those details.' });
    return next(error);
  }
});

authRouter.post('/login', limitAuthAttempts, async (req, res, next) => {
  try {
    const parsed = credentials.safeParse(req.body);
    if (!parsed.success) return res.status(401).json({ error: 'Email or password is incorrect.' });
    const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select('+passwordHash');
    const valid = user ? await matchesPassword(parsed.data.password, user.passwordHash) : false;
    if (!valid || !user) return res.status(401).json({ error: 'Email or password is incorrect.' });
    return res.json({ ...signToken(String(user._id)), user: { id: String(user._id), email: user.email } });
  } catch (error) { return next(error); }
});
