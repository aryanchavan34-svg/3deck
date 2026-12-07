import { Router } from 'express';
import { requireSession } from '../middleware/session.js';
import { spotifyFetch } from '../services/spotify.js';

const router = Router();
router.use(requireSession);

router.get('/me', async (req, res, next) => {
  try { res.json({ profile: await spotifyFetch(req, '/me') }); } catch (e) { next(e); }
});
router.get('/playlists', async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 50);
    res.json(await spotifyFetch(req, `/me/playlists?limit=${limit}`));
  } catch (e) { next(e); }
});
router.get('/recently-played', async (req, res, next) => {
  try { res.json(await spotifyFetch(req, '/me/player/recently-played?limit=20')); } catch (e) { next(e); }
});

export default router;