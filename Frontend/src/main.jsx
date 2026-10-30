import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Home,
  Library,
  ListMusic,
  Menu,
  Pause,
  Play,
  Plus,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { authApi, musicApi } from './api';
import './styles.css';

const covers = {
  pulse: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=700&q=85',
  neon: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=700&q=85',
  ocean: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=700&q=85',
  bloom: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=700&q=85',
  midnight: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=700&q=85',
  studio: 'https://images.unsplash.com/photo-1598387993281-cecf8b71a8f8?auto=format&fit=crop&w=700&q=85',
};

const tracks = [
  { id: 1, title: 'The Night We Met', artist: 'Lord Huron', album: 'Strange Trails', cover: covers.midnight, category: 'Made for you', duration: '3:28' },
  { id: 2, title: 'Midnight City', artist: 'M83', album: 'Hurry Up, We’re Dreaming', cover: covers.neon, category: 'Made for you', duration: '4:03' },
  { id: 3, title: 'Sunset Lover', artist: 'Petit Biscuit', album: 'Presence', cover: covers.ocean, category: 'Chill', duration: '3:58' },
  { id: 4, title: 'Electric Feel', artist: 'MGMT', album: 'Oracular Spectacular', cover: covers.pulse, category: 'Chill', duration: '3:49' },
  { id: 5, title: 'Dreams', artist: 'Fleetwood Mac', album: 'Rumours', cover: covers.bloom, category: 'Classics', duration: '4:17' },
  { id: 6, title: 'Space Song', artist: 'Beach House', album: 'Depression Cherry', cover: covers.studio, category: 'Classics', duration: '5:20' },
];

function normalizeTrack(music) {
  const artist = typeof music.artist === 'object' ? music.artist?.username : music.artist;
  return {
    id: music._id || music.id,
    title: music.title,
    artist: artist || 'Unknown artist',
    album: 'Single',
    cover: music.cover || covers.pulse,
    uri: music.uri,
    duration: music.duration || '—',
  };
}

const playlists = [
  { title: 'Daily Mix 1', subtitle: 'A little bit of everything', cover: covers.pulse },
  { title: 'Late Night Drive', subtitle: 'Neon lights and open roads', cover: covers.neon },
  { title: 'Soft Focus', subtitle: 'Music to help you slow down', cover: covers.ocean },
  { title: 'Weekend Energy', subtitle: 'Your good mood soundtrack', cover: covers.bloom },
];

function IconButton({ label, children, className = '', onClick }) {
  return <button aria-label={label} className={`icon-button ${className}`} onClick={onClick}>{children}</button>;
}

function Sidebar({ activeView, setActiveView, onCreatePlaylist }) {
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">S</span><span>sonora</span></div>
      <nav className="primary-nav" aria-label="Primary navigation">
        <button className={activeView === 'home' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('home')}><Home size={20} /> Home</button>
        <button className={activeView === 'search' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('search')}><Search size={20} /> Search</button>
        <button className={activeView === 'library' ? 'nav-item active' : 'nav-item'} onClick={() => setActiveView('library')}><Library size={20} /> Your Library</button>
      </nav>
      <div className="library-heading"><span>YOUR COLLECTION</span><IconButton label="Create playlist" onClick={onCreatePlaylist}><Plus size={19} /></IconButton></div>
      <div className="playlist-links">
        {['Liked Songs', 'Daily Mix 1', 'Late Night Drive', 'Soft Focus'].map((name) => <button key={name} onClick={() => setActiveView('library')} className="playlist-link">{name}</button>)}
      </div>
      <div className="sidebar-bottom"><span className="install-dot">↓</span><span>Install app</span></div>
    </aside>
  );
}

function Header({ query, setQuery, onSignIn, user, onSignOut, onUpload }) {
  return (
    <header className="topbar">
      <div className="history-buttons"><IconButton label="Go back"><ChevronLeft size={20} /></IconButton><IconButton label="Go forward"><ChevronRight size={20} /></IconButton></div>
      <label className="search-box"><Search size={19} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="What do you want to play?" /><kbd>⌘ K</kbd></label>
      <div className="account-actions">{user?.role === 'artist' && <button className="upgrade-button" onClick={onUpload}>Upload music</button>}{user ? <button className="profile-button" onClick={onSignOut}><span>{user.username?.[0]?.toUpperCase() || 'U'}</span><ChevronDown size={16} /></button> : <button className="upgrade-button" onClick={onSignIn}>Sign in</button>}</div>
    </header>
  );
}

function TrackCard({ track, onPlay, playing }) {
  return (
    <article className="track-card">
      <div className="cover-wrap"><img src={track.cover} alt="" /><button className={`card-play ${playing ? 'is-playing' : ''}`} onClick={() => onPlay(track)} aria-label={`Play ${track.title}`}>{playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button></div>
      <h3>{track.title}</h3><p>{track.artist}</p>
    </article>
  );
}

function PlaylistCard({ playlist, onPlay }) {
  return <button className="playlist-card" onClick={() => onPlay({ ...playlist, title: playlist.title, artist: playlist.subtitle, cover: playlist.cover })}><img src={playlist.cover} alt="" /><span><strong>{playlist.title}</strong><small>{playlist.subtitle}</small></span><span className="round-play"><Play size={16} fill="currentColor" /></span></button>;
}

function HomeContent({ filteredTracks, onPlay, currentTrack, onCreatePlaylist }) {
  return <main className="content">
    <section className="hero">
      <div className="hero-glow" />
      <div className="hero-copy"><span className="eyebrow">YOUR MUSIC, YOUR MOMENT</span><h1>Find your<br /><em>sound.</em></h1><p>Discover new favorites and revisit the songs that make your world move.</p><button className="primary-button" onClick={() => onPlay(filteredTracks[0])}><Play size={17} fill="currentColor" /> Start listening</button></div>
      <img className="hero-art" src={covers.pulse} alt="" />
      <div className="hero-note"><span className="pulse-dot" /> Curated for you</div>
    </section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">HANDPICKED FOR YOU</span><h2>Good evening</h2></div><button className="text-button">See all</button></div><div className="quick-grid">{playlists.map((playlist) => <PlaylistCard key={playlist.title} playlist={playlist} onPlay={onPlay} />)}</div></section>
    <section className="section-block"><div className="section-heading"><div><span className="eyebrow">JUST FOR YOU</span><h2>Made for your mood</h2></div><button className="text-button">See all</button></div><div className="track-grid">{filteredTracks.slice(0, 4).map((track) => <TrackCard key={track.id} track={track} onPlay={onPlay} playing={currentTrack?.id === track.id} />)}</div></section>
    <section className="section-block lower-section"><div className="section-heading"><div><span className="eyebrow">EXPLORE THE SOUND</span><h2>Popular right now</h2></div><button className="text-button" onClick={onCreatePlaylist}>Create playlist</button></div><div className="track-grid">{tracks.slice(2, 6).map((track) => <TrackCard key={track.id} track={track} onPlay={onPlay} playing={currentTrack?.id === track.id} />)}</div></section>
  </main>;
}

function SearchContent({ tracks: visibleTracks, onPlay, currentTrack }) {
  return <main className="content"><section className="section-block search-results"><span className="eyebrow">BROWSE ALL</span><h1>Search results</h1><div className="track-grid">{visibleTracks.length ? visibleTracks.map((track) => <TrackCard key={track.id} track={track} onPlay={onPlay} playing={currentTrack?.id === track.id} />) : <div className="empty-state"><Search size={32} /><h2>No results yet</h2><p>Try searching for a song or artist.</p></div>}</div></section></main>;
}

function Player({ track, isPlaying, setIsPlaying }) {
  const audioRef = useRef(null);
  useEffect(() => {
    if (!audioRef.current || !track?.uri) return;
    audioRef.current.src = track.uri;
    if (isPlaying) audioRef.current.play().catch(() => setIsPlaying(false));
  }, [track, isPlaying, setIsPlaying]);
  return <footer className="player"><audio ref={audioRef} onEnded={() => setIsPlaying(false)} /><div className="now-playing">{track ? <><img src={track.cover} alt="" /><div><strong>{track.title}</strong><small>{track.artist}</small></div><IconButton label="Add to liked songs">♡</IconButton></> : <div className="player-placeholder">Choose a song to start listening</div>}</div><div className="player-controls"><div className="control-row"><IconButton label="Shuffle">⌘</IconButton><IconButton label="Previous"><SkipBack size={17} fill="currentColor" /></IconButton><button className="main-play" onClick={() => setIsPlaying(!isPlaying)} aria-label={isPlaying ? 'Pause' : 'Play'}>{isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button><IconButton label="Next"><SkipForward size={17} fill="currentColor" /></IconButton><IconButton label="Repeat">↻</IconButton></div><div className="progress-row"><span>0:00</span><div className="progress"><span style={{ width: isPlaying ? '32%' : '0%' }} /></div><span>{track?.duration || '0:00'}</span></div></div><div className="volume-control"><ListMusic size={17} /><Volume2 size={18} /><div className="volume-line"><span /></div></div></footer>;
}

function AuthModal({ onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = mode === 'login' ? await authApi.login({ username: form.username || undefined, email: form.email || undefined, password: form.password }) : await authApi.register(form);
      onAuthenticated(result.user); onClose();
    } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  };
  return <div className="modal-backdrop" onClick={onClose}><form className="auth-modal" onSubmit={submit} onClick={(event) => event.stopPropagation()}><IconButton label="Close" className="close-button" onClick={onClose}><X size={20} /></IconButton><span className="brand-mark large">S</span><h2>{mode === 'login' ? 'Welcome back' : 'Join sonora'}</h2><p>{mode === 'login' ? 'Sign in to keep your music in sync everywhere.' : 'Create your account and start listening.'}</p>{mode === 'register' && <input required placeholder="Username" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />}{mode === 'login' && <input placeholder="Email or username" value={form.email || form.username} onChange={(event) => setForm({ ...form, email: event.target.value, username: event.target.value })} />}{mode === 'register' && <input required type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />}<input required placeholder="Password" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />{mode === 'register' && <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="user">Listener</option><option value="artist">Artist</option></select>}{error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button><small>{mode === 'login' ? 'New here? ' : 'Already have an account? '}<button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Join Sonora' : 'Sign in'}</button></small></form></div>;
}

function UploadModal({ onClose, onUploaded }) {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); if (!file) return setError('Choose an audio file first.');
    setBusy(true); setError('');
    try { const result = await musicApi.upload(title, file); onUploaded(normalizeTrack(result.music)); onClose(); } catch (requestError) { setError(requestError.message); } finally { setBusy(false); }
  };
  return <div className="modal-backdrop" onClick={onClose}><form className="auth-modal" onSubmit={submit} onClick={(event) => event.stopPropagation()}><IconButton label="Close" className="close-button" onClick={onClose}><X size={20} /></IconButton><span className="brand-mark large">↑</span><h2>Upload music</h2><p>Share a new track with your listeners.</p><input required placeholder="Track title" value={title} onChange={(event) => setTitle(event.target.value)} /><input required type="file" accept="audio/*" onChange={(event) => setFile(event.target.files[0])} />{error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={busy}>{busy ? 'Uploading…' : 'Upload track'}</button></form></div>;
}

function App() {
  const [activeView, setActiveView] = useState('home');
  const [query, setQuery] = useState('');
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [user, setUser] = useState(null);
  const [serverTracks, setServerTracks] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  useEffect(() => { musicApi.getAll().then((result) => setServerTracks(result.musics.map(normalizeTrack))).catch(() => setLoadError('Sign in to load music from the server.')); }, []);
  const catalog = serverTracks.length ? serverTracks : tracks;
  const filteredTracks = useMemo(() => catalog.filter((track) => `${track.title} ${track.artist} ${track.album}`.toLowerCase().includes(query.toLowerCase())), [catalog, query]);
  const playTrack = (track) => { setCurrentTrack(track); setIsPlaying(true); };
  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    musicApi.getAll().then((result) => { setServerTracks(result.musics.map(normalizeTrack)); setLoadError(''); }).catch((requestError) => setLoadError(requestError.message));
  };
  const createPlaylist = () => window.alert('Playlist creation will be connected in a future step.');

  return <div className="app-shell">
    <button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Open menu"><Menu size={22} /></button>
    <div className={mobileNav ? 'sidebar mobile-open' : 'sidebar-mobile-wrap'}><Sidebar activeView={activeView} setActiveView={(view) => { setActiveView(view); setMobileNav(false); }} onCreatePlaylist={createPlaylist} /></div>
    <div className="main-column"><Header query={query} setQuery={(value) => { setQuery(value); if (value) setActiveView('search'); }} user={user} onSignIn={() => setShowAuth(true)} onSignOut={() => setUser(null)} onUpload={() => setShowUpload(true)} />{loadError && !user && <div className="server-notice">{loadError}</div>}{activeView === 'search' ? <SearchContent tracks={filteredTracks} onPlay={playTrack} currentTrack={currentTrack} /> : <HomeContent filteredTracks={filteredTracks.length ? filteredTracks : catalog} onPlay={playTrack} currentTrack={currentTrack} onCreatePlaylist={createPlaylist} />}</div>
    <Player track={currentTrack} isPlaying={isPlaying} setIsPlaying={setIsPlaying} />
    {showAuth && <AuthModal onClose={() => setShowAuth(false)} onAuthenticated={handleAuthenticated} />}
    {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUploaded={(track) => { setServerTracks((items) => [track, ...items]); playTrack(track); }} />}
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
