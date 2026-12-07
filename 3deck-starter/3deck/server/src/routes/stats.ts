import { Router } from 'express';
import { requireSession } from '../middleware/session.js';

const router = Router();
router.use(requireSession);

// This endpoint intentionally reports only data recorded by 3DECK in a future persistence layer.
// Do not present a short Spotify recently-played sample as lifetime listening history.
router.get('/', (_req, res) => {
  res.json({ source: '3deck-events', totalPlays: 0, topTracks: [], message: 'Listening event persistence is not enabled yet.' });
});

export default router;