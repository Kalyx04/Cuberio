import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config.js';

type Claims = { sub: string; iat: number; exp: number };
const encode = (value: object | string) => Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');
const signature = (input: string) => createHmac('sha256', env.JWT_SECRET).update(input).digest('base64url');

export function signToken(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ sub: userId, iat: now, exp: now + env.JWT_EXPIRES_IN });
  const input = `${header}.${payload}`;
  return { token: `${input}.${signature(input)}`, expiresAt: new Date((now + env.JWT_EXPIRES_IN) * 1000).toISOString() };
}

export function verifyToken(token: string): Claims | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const input = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(signature(input));
  const actual = Buffer.from(parts[2]);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString()) as { alg?: string };
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString()) as Claims;
    if (header.alg !== 'HS256' || !claims.sub || !Number.isInteger(claims.exp) || claims.exp <= Math.floor(Date.now() / 1000)) return null;
    return claims;
  } catch { return null; }
}
