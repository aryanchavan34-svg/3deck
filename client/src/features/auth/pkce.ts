const randomString = (length: number) => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~'[byte % 66]).join('');
};

const base64Url = (buffer: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function createPkcePair() {
  const verifier = randomString(64);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return { verifier, challenge: base64Url(digest) };
}

export async function startSpotifyLogin() {
  const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined;
  const redirectUri = import.meta.env.VITE_SPOTIFY_REDIRECT_URI as string | undefined;
  if (!clientId || !redirectUri) throw new Error('Spotify client ID or redirect URI is not configured.');

  const { verifier, challenge } = await createPkcePair();
  const state = randomString(32);
  sessionStorage.setItem('3deck_pkce_verifier', verifier);
  sessionStorage.setItem('3deck_oauth_state', state);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    state,
    scope: 'user-read-private user-read-email user-read-recently-played playlist-read-private playlist-read-collaborative user-modify-playback-state user-read-playback-state',
  });
  window.location.assign(`https://accounts.spotify.com/authorize?${params.toString()}`);
}

export async function completeSpotifyLogin(code: string, state: string) {
  const expectedState = sessionStorage.getItem('3deck_oauth_state');
  const verifier = sessionStorage.getItem('3deck_pkce_verifier');
  sessionStorage.removeItem('3deck_oauth_state');
  sessionStorage.removeItem('3deck_pkce_verifier');
  if (!expectedState || !verifier || state !== expectedState) {
    throw new Error('OAuth state verification failed. Please try connecting again.');
  }

  const body = new URLSearchParams({
    client_id: import.meta.env.VITE_SPOTIFY_CLIENT_ID as string,
    grant_type: 'authorization_code',
    code,
    redirect_uri: import.meta.env.VITE_SPOTIFY_REDIRECT_URI as string,
    code_verifier: verifier,
  });
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!response.ok) throw new Error('Spotify token exchange failed.');
  const token = (await response.json()) as { access_token: string };
  await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/auth/session`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken: token.access_token }),
  }).then(async (result) => {
    if (!result.ok) throw new Error('Could not create your 3DECK session.');
  });
}