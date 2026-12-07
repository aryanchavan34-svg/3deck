import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env, isProduction } from '../config/env.js';
import { requireSession } from '../middleware/session.js';

const router = Router();
const sessionSchema = z.object({ accessToken: z.string().min(20).max(4096) });

router.post('/session', async (req, res) => {
  const parsed = sessionSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid session payload.' });
  try {
    const spotifyResponse = await fetch('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${parsed.data.accessToken}` },
    });
    if (!spotifyResponse.ok) return res.status(401).json({ error: 'Spotify token could not be verified.' });
    const profile = await spotifyResponse.json() as { id: string; display_name: string };
    const token = jwt.sign({
      spotifyId: profile.id,
      displayName: profile.display_name,
      spotifyAccessToken: parsed.data.accessToken,
    }, env.SESSION_SECRET, { expiresIn: '1h', issuer: '3deck' });
    res.cookie('3deck_session', token, {
      httpOnly: true, secure: isProduction || env.COOKIE_SECURE === 'true',
      sameSite: 'lax', path: '/', maxAge: 60 * 60 * 1000,
    });
    return res.json({ profile: { id: profile.id, display_name: profile.display_name } });
  } catch {
    return res.status(502).json({ error: 'Could not verify Spotify account.' });
  }
});

router.get('/me', requireSession, (req, res) => {
  const user = req.sessionUser!;
  res.json({ profile: { id: user.spotifyId, display_name: user.displayName } });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('3deck_session', { httpOnly: true, sameSite: 'lax', path: '/' });
  res.status(204).end();
});

export default router;