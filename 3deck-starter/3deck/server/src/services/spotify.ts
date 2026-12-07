import type { Request } from 'express';

const SPOTIFY_API = 'https://api.spotify.com/v1';

export async function spotifyFetch<T>(req: Request, path: string): Promise<T> {
  const token = req.sessionUser?.spotifyAccessToken;
  if (!token) throw new Error('Spotify session is missing.');
  const response = await fetch(`${SPOTIFY_API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    if (response.status === 401) throw new Error('Spotify session expired. Reconnect Spotify.');
    if (response.status === 429) throw new Error('Spotify rate limit reached. Try again shortly.');
    throw new Error(`Spotify API returned ${response.status}.`);
  }
  return response.json() as Promise<T>;
}