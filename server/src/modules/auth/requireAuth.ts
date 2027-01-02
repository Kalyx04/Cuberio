import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from './token.js';

declare global {
  namespace Express { interface Request { userId?: string } }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const value = req.get('authorization');
  const match = value?.match(/^Bearer ([A-Za-z0-9._-]+)$/);
  const claims = match ? verifyToken(match[1]) : null;
  if (!claims) return res.status(401).json({ error: 'Authentication required' });
  req.userId = claims.sub;
  return next();
}
