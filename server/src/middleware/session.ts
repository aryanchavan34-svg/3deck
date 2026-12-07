import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export type SessionUser = { spotifyId: string; displayName: string; spotifyAccessToken: string };
declare global {
  namespace Express {
    interface Request { sessionUser?: SessionUser }
  }
}

export function requireSession(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.['3deck_session'];
  if (!token) return res.status(401).json({ error: 'Connect your Spotify account first.' });
  try {
    req.sessionUser = jwt.verify(token, env.SESSION_SECRET) as SessionUser;
    next();
  } catch {
    res.clearCookie('3deck_session');
    return res.status(401).json({ error: 'Your session expired. Please reconnect.' });
  }
}