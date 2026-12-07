import { useEffect, useState } from 'react';
import { completeSpotifyLogin } from './pkce';

export default function Callback() {
  const [message, setMessage] = useState('Connecting your Spotify account…');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    if (!code || !state) {
      setMessage(params.get('error') ?? 'Spotify authorization was cancelled.');
      return;
    }
    completeSpotifyLogin(code, state)
      .then(() => window.location.replace('/'))
      .catch((error: unknown) => setMessage(error instanceof Error ? error.message : 'Sign-in failed.'));
  }, [navigate]);

  return <main className="callback"><div className="spinner" /><p>{message}</p></main>;
}