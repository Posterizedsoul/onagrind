import { useState, useEffect, useCallback } from 'react';
import Clock from './components/Clock';
import Settings from './components/Settings';
import PomodoroTimer from './components/PomodoroTimer';
import ControlBar from './components/ControlBar';
import SpotifyPlayer from './components/SpotifyPlayer';
import TodoPanel from './components/TodoPanel';
import FocusHeatmap from './components/FocusHeatmap';
import PomodoroMain from './components/PomodoroMain';
import PinnedHeatmap from './components/PinnedHeatmap';
import { useFullscreen } from './hooks/useFullscreen';
import { useWakeLock } from './hooks/useWakeLock';
import { usePomodoro } from './contexts/PomodoroContext';
import { useSettings } from './contexts/SettingsContext';
import { useTodos } from './contexts/TodoContext';
import { useTheme } from './contexts/ThemeContext';
import { createPortal } from 'react-dom';
import { getTimerFromUrl, clearTimerFromUrl } from './utils/shareTimer';

type ActiveWidget = 'none' | 'pomodoro' | 'todo' | 'heatmap';
type ViewMode = 'clock' | 'pomodoro';

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false); // Separate state for Spotify
  const [isZenMode, setIsZenMode] = useState(false);
  const [activeWidget, setActiveWidget] = useState<ActiveWidget>('none');
  const [viewMode, setViewMode] = useState<ViewMode>('clock');
  const [heatmapPinned, setHeatmapPinned] = useState(() => {
    try {
      return localStorage.getItem('heatmap-pinned') === 'true';
    } catch {
      return false;
    }
  });
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const { isWakeLockActive, requestWakeLock, releaseWakeLock } = useWakeLock();
  const { activate: activatePomodoro, isRunning, updateSettings: updatePomodoroSettings } = usePomodoro();
  const { settings } = useSettings();
  const { focusedTodos, toggleTodo } = useTodos();
  const { theme } = useTheme();

  // Handle shared timer URL on mount
  useEffect(() => {
    const sharedTimer = getTimerFromUrl();
    if (sharedTimer) {
      // Apply shared settings to Pomodoro
      updatePomodoroSettings(sharedTimer);
      // Switch to Pomodoro view
      setViewMode('pomodoro');
      // Clear the URL parameter
      clearTimerFromUrl();
    }
  }, [updatePomodoroSettings]);

  // Persist pinned state
  useEffect(() => {
    localStorage.setItem('heatmap-pinned', String(heatmapPinned));
  }, [heatmapPinned]);

  // Toggle widget - ensures only one modal is open at a time
  const toggleWidget = useCallback((widget: ActiveWidget) => {
    setActiveWidget(prev => {
      if (prev === widget) {
        return 'none';
      }
      return widget;
    });
  }, []);

  // Handle Spotify toggle with confirmation when closing
  const handleSpotifyToggle = useCallback(() => {
    if (showSpotify) {
      // Spotify is open, ask for confirmation before closing
      if (window.confirm('Close music player? This will stop playback.')) {
        setShowSpotify(false);
      }
    } else {
      setShowSpotify(true);
    }
  }, [showSpotify]);

  // Close Spotify handler
  const closeSpotify = useCallback(() => {
    setShowSpotify(false);
  }, []);

  // Close widget handler
  const closeWidget = useCallback(() => {
    setActiveWidget('none');
  }, []);

  // Global keyboard shortcut: Cmd/Ctrl+K to open todo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        toggleWidget('todo');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleWidget]);

  return (
    <div
      className="fullscreen-container flex flex-col items-center justify-center relative select-none font-system h-screen overflow-hidden"
      style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
    >
      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col items-center justify-center transition-all duration-500`}
        style={{
          transform: isZenMode ? 'scale(1.3)' : 'scale(1)',
        }}
      >
        <div style={{ display: viewMode === 'clock' ? 'contents' : 'none' }}>
          <Clock />
        </div>
        <div style={{ display: viewMode === 'pomodoro' ? 'contents' : 'none' }}>
          <PomodoroMain isZenMode={isZenMode} />
        </div>
      </main>

      <ControlBar
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        isWakeLockActive={isWakeLockActive}
        onToggleWakeLock={isWakeLockActive ? releaseWakeLock : requestWakeLock}
        isPomodoroMode={viewMode === 'pomodoro'}
        onTogglePomodoroMode={() => {
          if (viewMode === 'pomodoro') {
            setViewMode('clock');
          } else {
            setViewMode('pomodoro');
            activatePomodoro();
          }
        }}
        onOpenSettings={() => setShowSettings(prev => !prev)}
        showSpotify={showSpotify}
        onToggleSpotify={handleSpotifyToggle}
        showTodo={activeWidget === 'todo'}
        onToggleTodo={() => toggleWidget('todo')}
        showHeatmap={activeWidget === 'heatmap'}
        onToggleHeatmap={() => toggleWidget('heatmap')}
        isZenMode={isZenMode}
        onToggleZenMode={() => setIsZenMode(!isZenMode)}
      />

      {/* Widgets - Hidden in Zen Mode (Spotify kept mounted but invisible) */}
      {!isZenMode && showSettings && (
        <Settings
          onClose={() => setShowSettings(false)}
          viewMode={viewMode}
          layoutPosition={
            showSpotify
              ? settings.spotifyPosition.includes('left') ? 'right' : 'left'
              : 'right'
          }
        />
      )}

      {/* Pass isZenMode to PomodoroMain to hide controls */}
      {!isZenMode && activeWidget === 'pomodoro' && <PomodoroTimer onClose={() => setActiveWidget('none')} />}

      {/* Spotify - Mounted always (once opened? or always) to keep music playing.
          Hidden if:
          1. !showSpotify (Minimized)
          2. isZenMode (Zen Mode)
      */}
      <div className={(!isZenMode && showSpotify) ? '' : 'hidden'}>
        <SpotifyPlayer onClose={closeSpotify} />
      </div>

      {!isZenMode && activeWidget === 'todo' && <TodoPanel onClose={closeWidget} />}
      {!isZenMode && activeWidget === 'heatmap' && (
        <FocusHeatmap
          onClose={closeWidget}
          onPin={() => {
            setHeatmapPinned(true);
            setActiveWidget('none');
          }}
        />
      )}
      {!isZenMode && heatmapPinned && activeWidget !== 'heatmap' && (
        <PinnedHeatmap onUnpin={() => setHeatmapPinned(false)} />
      )}

      {/* Focused Tasks Sidebar - Visible in Pomodoro Mode (including Zen) */}
      {viewMode === 'pomodoro' && focusedTodos.length > 0 && createPortal(
        <div
          className="fixed z-[9999] transition-all duration-500 py-4 pointer-events-auto 
                     flex flex-col gap-3 min-w-[280px] max-w-sm
                     left-1/2 -translate-x-1/2 bottom-28
                     lg:left-auto lg:translate-x-0 lg:right-[18%] lg:top-[42%] lg:bottom-auto lg:-translate-y-1/2"
          style={{
            opacity: isRunning ? 0.6 : 1
          }}
        >
          <div className="text-xs font-medium uppercase tracking-widest mb-1 opacity-60 text-left pl-2" style={{ color: theme.colors.textMuted }}>
            Focusing On
          </div>
          <div
            className="flex flex-col gap-3 max-h-[50vh] overflow-y-auto scrollbar-hide py-2 pr-2"
            style={{
              maskImage: focusedTodos.length > 8 ? 'linear-gradient(to bottom, black 85%, transparent 100%)' : undefined,
              WebkitMaskImage: focusedTodos.length > 8 ? 'linear-gradient(to bottom, black 85%, transparent 100%)' : undefined,
            }}
          >
            {focusedTodos.map(todo => (
              <div
                key={todo.id}
                className="group flex items-center gap-3 px-2 py-1 transition-all duration-200"
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 group-hover:scale-110"
                  style={{
                    borderColor: `${theme.colors.accent}`,
                    backgroundColor: 'transparent',
                  }}
                >
                  <div className="w-2 h-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: theme.colors.accent }} />
                </button>
                <span
                  className="text-sm font-medium leading-tight text-left w-full"
                  style={{ color: theme.colors.text }}
                >
                  {todo.text}
                </span>
              </div>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
