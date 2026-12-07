import { useEffect, useMemo, useState } from 'react';
import { NavLink, Route, Routes } from 'react-router-dom';
import { Activity, Disc3, Headphones, Home, ListMusic, LogOut, Play, Search, Shuffle, SkipBack, SkipForward, Volume2, Zap } from 'lucide-react';
import Callback from './features/auth/Callback';
import { startSpotifyLogin } from './features/auth/pkce';
import { api } from './services/api';
import type { SpotifyProfile, Track } from './types';

type Playlist = { id: string; name: string; images?: { url: string }[]; tracks: { total: number } };

function Dashboard({ profile, tracks }: { profile: SpotifyProfile | null; tracks: Track[] }) {
  const featured = tracks[0];
  return <div className="page">
    <div className="greeting"><span className="eyebrow">YOUR PERSONAL SOUNDSPACE</span><h1>Good evening{profile?.display_name ? `, ${profile.display_name.split(' ')[0]}` : ''}.</h1><p>Pick up where the music takes you.</p></div>
    <section className="hero">
      <div className="hero-copy"><span className="pill"><Zap size={13}/> YOUR SOUND, CONNECTED</span><h2>Find your<br/><em>next frequency.</em></h2><p>One space for your Spotify library, daily rotation and listening flow.</p><button className="primary" onClick={() => featured && window.open(`https://open.spotify.com/track/${featured.id}`, '_blank', 'noopener,noreferrer')}><Play size={16} fill="currentColor"/> Explore your music</button></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="record"><div className="record-label"><Disc3 size={44}/></div></div><div className="art-tag">3D / DECK <span>VOL. 01</span></div></div>
    </section>
    <div className="section-heading"><div><span className="eyebrow">IN THE ROTATION</span><h2>Recently played</h2></div><span className="muted">{tracks.length} tracks</span></div>
    <TrackList tracks={tracks.slice(0, 5)} />
  </div>;
}

function TrackList({ tracks }: { tracks: Track[] }) {
  if (!tracks.length) return <div className="empty">Connect Spotify to see your recent tracks here.</div>;
  return <div className="track-list">{tracks.map((track, index) => <div className="track-row" key={track.id}>
    <span className="track-index">{String(index + 1).padStart(2, '0')}</span>
    <img src={track.album.images?.[0]?.url ?? 'https://placehold.co/52x52/20232d/8d92a5?text=♪'} alt="" />
    <div className="track-info"><strong>{track.name}</strong><span>{track.artists.map(a => a.name).join(', ')}</span></div>
    <span className="track-album">{track.album.name}</span><span className="track-time">{Math.floor(track.duration_ms / 60000)}:{String(Math.floor(track.duration_ms / 1000) % 60).padStart(2, '0')}</span>
  </div>)}</div>;
}

function Library({ playlists, onReorder }: { playlists: Playlist[]; onReorder: (items: Playlist[]) => void }) {
  const [dragged, setDragged] = useState<string | null>(null);
  const move = (target: string) => {
    if (!dragged || dragged === target) return;
    const next = [...playlists];
    const from = next.findIndex(p => p.id === dragged);
    const to = next.findIndex(p => p.id === target);
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onReorder(next);
    setDragged(null);
  };
  return <div className="page"><div className="section-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h1>Library</h1></div><span className="muted">Drag to arrange</span></div>
    {playlists.length ? <div className="playlist-grid">{playlists.map((p, i) => <article className="playlist-card" key={p.id} draggable onDragStart={() => setDragged(p.id)} onDragOver={e => e.preventDefault()} onDrop={() => move(p.id)} onDragEnd={() => setDragged(null)}>
      <div className="playlist-cover">{p.images?.[0]?.url ? <img src={p.images[0].url} alt="" /> : <Disc3 size={48}/>}<span>{String(i + 1).padStart(2, '0')}</span></div><h3>{p.name}</h3><p>{p.tracks.total} tracks · Spotify playlist</p>
    </article>)}</div> : <div className="empty">Your Spotify playlists will appear here after connecting.</div>}
  </div>;
}

function Insights({ tracks }: { tracks: Track[] }) {
  const artists = useMemo(() => {
    const counts = new Map<string, number>();
    tracks.forEach(t => t.artists.forEach(a => counts.set(a.name, (counts.get(a.name) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [tracks]);
  return <div className="page"><span className="eyebrow">THE WAY YOU LISTEN</span><h1>Listening insights</h1><p className="muted intro">A snapshot of the recent tracks Spotify makes available to this app.</p>
    <div className="stats-grid"><div className="stat-card"><span>RECENT TRACKS</span><strong>{tracks.length}</strong><small>Available in this session</small></div><div className="stat-card"><span>UNIQUE TRACKS</span><strong>{new Set(tracks.map(t => t.id)).size}</strong><small>From recent playback</small></div><div className="stat-card"><span>ARTISTS</span><strong>{new Set(tracks.flatMap(t => t.artists.map(a => a.name))).size}</strong><small>Represented in this sample</small></div></div>
    <div className="panel"><h2>Top artists in this snapshot</h2>{artists.length ? artists.map(([name, count], i) => <div className="artist-bar" key={name}><span>{i + 1}</span><strong>{name}</strong><div><i style={{ width: `${count / artists[0][1] * 100}%` }}/></div><small>{count}</small></div>) : <p className="muted">Connect Spotify to build your snapshot.</p>}</div>
    <p className="footnote">This is not Spotify's all-time listening history. It reflects only the recently played items returned by the Spotify API.</p>
  </div>;
}

export default function App() {
  const [profile, setProfile] = useState<SpotifyProfile | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const me = await api<{ profile: SpotifyProfile }>('/spotify/me');
      setProfile(me.profile);
      const [recent, lists] = await Promise.all([
        api<{ items: { track: Track }[] }>('/spotify/recently-played'),
        api<{ items: Playlist[] }>('/spotify/playlists'),
      ]);
      setTracks(recent.items.map(item => item.track));
      setPlaylists(lists.items);
      setError('');
    } catch (err) {
      setProfile(null);
      setError(err instanceof Error ? err.message : 'Could not load Spotify data.');
    } finally { setLoading(false); }
  };

  useEffect(() => { void refresh(); }, []);

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => undefined);
    setProfile(null); setTracks([]); setPlaylists([]);
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="/"><span className="brand-mark"><Disc3 size={23}/></span><span>3DECK<small>LISTEN IN LAYERS</small></span></a>
      <div className="nav-label">MENU</div>
      <nav><NavLink to="/" end><Home size={17}/>Overview</NavLink><NavLink to="/library"><ListMusic size={17}/>Your library</NavLink><NavLink to="/insights"><Activity size={17}/>Insights</NavLink></nav>
      <div className="sidebar-bottom"><div className="connected"><span className={profile ? 'status-dot live' : 'status-dot'}/><span>{profile ? 'Spotify connected' : 'Not connected'}</span></div><div className="profile-mini"><div className="avatar">{profile?.display_name?.[0] ?? '3'}</div><div><strong>{profile?.display_name ?? 'Guest listener'}</strong><small>{profile ? 'Spotify account' : 'Connect to get started'}</small></div>{profile && <button className="icon-button" aria-label="Disconnect Spotify" onClick={logout}><LogOut size={16}/></button>}</div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="search"><Search size={16}/><span>Your sound, your space</span></div><div className="top-actions">{profile ? <span className="connected-label"><span className="status-dot live"/> Connected</span> : <button className="connect-button" onClick={() => startSpotifyLogin().catch(e => setError(e.message))}>Connect Spotify <span>↗</span></button>}</div></header>
      {error && <div className="notice" role="status">{error} <button onClick={() => setError('')}>Dismiss</button></div>}
      {loading && !profile ? <div className="loading-state"><div className="spinner"/><p>Warming up the decks…</p></div> : <Routes><Route path="/auth/callback" element={<Callback/>}/><Route path="/" element={<Dashboard profile={profile} tracks={tracks}/>}/><Route path="/library" element={<Library playlists={playlists} onReorder={setPlaylists}/>}/><Route path="/insights" element={<Insights tracks={tracks}/>}/></Routes>}
    </main>
    <footer className="player-bar"><div className="now-playing"><div className="mini-art"><Headphones size={19}/></div><div><strong>{tracks[0]?.name ?? 'Nothing playing yet'}</strong><small>{tracks[0]?.artists.map(a => a.name).join(', ') ?? 'Choose a track to begin'}</small></div></div><div className="player-controls"><div className="control-buttons"><button aria-label="Shuffle" className="plain-control"><Shuffle size={16}/></button><button aria-label="Previous" className="plain-control"><SkipBack size={17}/></button><button aria-label={playing ? 'Pause' : 'Play'} className="play-control" onClick={() => setPlaying(!playing)}><Play size={16} fill="currentColor"/></button><button aria-label="Next" className="plain-control"><SkipForward size={17}/></button></div><div className="progress"><span/><i/></div></div><div className="volume"><Volume2 size={17}/><div/></div></footer>
  </div>;
}