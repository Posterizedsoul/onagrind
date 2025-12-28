import { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useSettings } from '../contexts/SettingsContext';

interface SpotifyPlayerProps {
  onClose: () => void;
}

interface Playlist {
  id: string;
  name: string;
  emoji: string;
  isCustom?: boolean;
}

const DEFAULT_PLAYLISTS: Playlist[] = [
  { id: '0vvXsWCC9xrXsKd4FyS8kM', name: 'Lofi Beats', emoji: '☕' },
  { id: '37i9dQZF1DWWQRwui0ExPn', name: 'Lo-Fi Beats', emoji: '🎧' },
  { id: '37i9dQZF1DX8Uebhn9wzrS', name: 'Chill Lofi Study', emoji: '📚' },
  { id: '37i9dQZF1DXc8kgYqQLMfH', name: 'Peaceful Piano', emoji: '🎹' },
  { id: '37i9dQZF1DX4sWSpwq3LiO', name: 'Peaceful Guitar', emoji: '🎸' },
];

const loadCustomPlaylists = (): Playlist[] => {
  try {
    const saved = localStorage.getItem('spotify-custom-playlists');
    return saved ? JSON.parse(saved) : [];
  } catch { return []; }
};

const saveCustomPlaylists = (playlists: Playlist[]) => {
  localStorage.setItem('spotify-custom-playlists', JSON.stringify(playlists));
};

const extractPlaylistId = (input: string): string | null => {
  if (/^[a-zA-Z0-9]{22}$/.test(input)) return input;
  const match = input.match(/playlist\/([a-zA-Z0-9]{22})/);
  return match ? match[1] : null;
};

export default function SpotifyPlayer({ onClose }: SpotifyPlayerProps) {
  const { theme } = useTheme();
  const { settings } = useSettings();
  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(loadCustomPlaylists);
  const [currentPlaylist, setCurrentPlaylist] = useState<Playlist>(() => {
    const saved = localStorage.getItem('spotify-current-playlist');
    if (saved) {
      try { return JSON.parse(saved); } catch { return DEFAULT_PLAYLISTS[0]; }
    }
    return DEFAULT_PLAYLISTS[0];
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const embedUrl = `https://open.spotify.com/embed/playlist/${currentPlaylist.id}?utm_source=generator&theme=0`;

  useEffect(() => {
    localStorage.setItem('spotify-current-playlist', JSON.stringify(currentPlaylist));
  }, [currentPlaylist]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showAddForm) setShowAddForm(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAddForm, onClose]);

  useEffect(() => {
    if (showAddForm && inputRef.current) inputRef.current.focus();
  }, [showAddForm]);

  const handleAdd = () => {
    const id = extractPlaylistId(newUrl);
    if (!id) { setError('Invalid Spotify URL'); return; }
    const playlist: Playlist = { id, name: newName.trim() || 'Custom', emoji: '🎵', isCustom: true };
    const updated = [...customPlaylists, playlist];
    setCustomPlaylists(updated);
    saveCustomPlaylists(updated);
    setCurrentPlaylist(playlist);
    setNewUrl(''); setNewName(''); setError(''); setShowAddForm(false);
  };

  const handleRemove = (id: string) => {
    const updated = customPlaylists.filter(p => p.id !== id);
    setCustomPlaylists(updated);
    saveCustomPlaylists(updated);
    if (currentPlaylist.id === id) setCurrentPlaylist(DEFAULT_PLAYLISTS[0]);
  };

  const allPlaylists = [...DEFAULT_PLAYLISTS, ...customPlaylists];

  // Position calculation
  const [posVert, posHoriz] = settings.spotifyPosition.split('-');

  const getPositionClasses = () => {
    const classes = ['fixed', 'z-50', 'rounded-2xl', 'overflow-hidden', 'shadow-2xl', 'flex', 'flex-col'];

    // Vertical
    if (posVert === 'top') classes.push('top-4');
    else if (posVert === 'bottom') classes.push('bottom-4');
    else if (posVert === 'center') classes.push('top-1/2');

    // Horizontal
    if (posHoriz === 'left') classes.push('left-4');
    else classes.push('right-4');

    // Transform logic is better handled in style for center alignment
    return classes.join(' ');
  };

  const getTransformOrigin = () => {
    if (posVert === 'center') return 'center center';
    return `${posVert} ${posHoriz}`;
  };

  return (
    <div
      className={getPositionClasses()}
      style={{
        transform: posVert === 'center' ? 'translateY(-50%)' : 'none',
        backgroundColor: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
        width: 320,
        // height removed to wrap content
        maxHeight: 'calc(100vh - 120px)',
        animation: prefersReducedMotion ? 'none' : 'slideUpScale 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        transformOrigin: getTransformOrigin(),
      }}
    >
      {/* Header */}
      <div className="px-4 py-3 flex items-center justify-between flex-shrink-0" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="#1DB954">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span className="text-sm font-medium" style={{ color: theme.colors.text }}>Music</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          style={{ color: theme.colors.textMuted }}
          title="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>
      </div>

      {/* Playlist selector - Grid Layout */}
      <div className="px-4 py-3 flex-shrink-0 flex flex-col gap-2 scrollbar-hide" style={{ borderBottom: `1px solid ${theme.colors.border}`, maxHeight: '180px', overflowY: 'auto' }}>
        <div className="flex items-center justify-between">
          <div className="text-[10px] font-medium uppercase tracking-wider opacity-50">Playlists</div>
          <div className="text-[10px] opacity-40">{allPlaylists.length} lists</div>
        </div>
        <div className="grid grid-cols-2 gap-2 pb-1 pr-1 scrollbar-hide">
          {allPlaylists.map((p) => (
            <button
              key={p.id}
              onClick={() => setCurrentPlaylist(p)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 border group text-left relative overflow-hidden"
              style={{
                backgroundColor: currentPlaylist.id === p.id ? `${theme.colors.primary}15` : `${theme.colors.surfaceHover}`,
                borderColor: currentPlaylist.id === p.id ? theme.colors.primary : 'transparent',
                color: currentPlaylist.id === p.id ? theme.colors.primary : theme.colors.textMuted,
              }}
            >
              <span className="text-base relative z-10">{p.emoji}</span>
              <span className="truncate relative z-10">{p.name}</span>
              {currentPlaylist.id === p.id && (
                <div className="absolute inset-0 opacity-10" style={{ backgroundColor: theme.colors.primary }} />
              )}
              {p.isCustom && (
                <div
                  onClick={(e) => { e.stopPropagation(); handleRemove(p.id); }}
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity z-20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </div>
              )}
            </button>
          ))}
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed transition-all hover:border-solid hover:bg-white/5 group"
            style={{
              borderColor: theme.colors.border,
              color: theme.colors.textMuted
            }}
            title="Add Playlist"
          >
            <div className="w-4 h-4 rounded-full border border-current flex items-center justify-center group-hover:scale-110 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </div>
            <span className="text-xs">Add New</span>
          </button>
        </div>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="px-4 py-3 space-y-2 flex-shrink-0" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Spotify playlist URL"
            value={newUrl}
            onChange={(e) => { setNewUrl(e.target.value); setError(''); }}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: `${theme.colors.border}60`,
              color: theme.colors.text,
            }}
          />
          <input
            type="text"
            placeholder="Name (optional)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="w-full px-3 py-2 rounded-lg text-sm outline-none transition-colors focus:ring-2"
            style={{
              backgroundColor: `${theme.colors.border}60`,
              color: theme.colors.text,
            }}
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 rounded-lg text-sm transition-colors hover:opacity-80"
              style={{ backgroundColor: `${theme.colors.border}60`, color: theme.colors.textMuted }}
            >Cancel</button>
            <button
              onClick={handleAdd}
              className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors hover:opacity-90"
              style={{ backgroundColor: theme.colors.primary, color: '#fff' }}
            >Add</button>
          </div>
        </div>
      )}

      {/* Spotify embed - full height, never remounted */}
      <div className="flex-1 min-h-0" style={{ height: 380 }}>
        <iframe
          key={currentPlaylist.id}
          src={embedUrl}
          width="100%"
          height="100%"
          frameBorder="0"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          title="Spotify"
          style={{ border: 'none', borderRadius: '0 0 16px 16px' }}
        />
      </div>

      <style>{`
        @keyframes slideUpScale {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
