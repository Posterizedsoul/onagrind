
interface ControlBarProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isWakeLockActive: boolean;
  onToggleWakeLock: () => void;
  isPomodoroMode: boolean;
  onTogglePomodoroMode: () => void;
  onOpenSettings: () => void;
  showSpotify: boolean;
  onToggleSpotify: () => void;
  showTodo: boolean;
  onToggleTodo: () => void;
  showHeatmap: boolean;
  onToggleHeatmap: () => void;
  isZenMode: boolean;
  onToggleZenMode: () => void;
}

export default function ControlBar({
  isFullscreen,
  onToggleFullscreen,
  isWakeLockActive,
  onToggleWakeLock,
  isPomodoroMode,
  onTogglePomodoroMode,
  onOpenSettings,
  showSpotify,
  onToggleSpotify,
  showTodo,
  onToggleTodo,
  showHeatmap,
  onToggleHeatmap,
  isZenMode,
  onToggleZenMode,
}: ControlBarProps) {
  return (
    <div
      className={`fixed left-0 right-0 z-50 flex justify-center transition-all duration-300 ${isZenMode
        ? 'bottom-0 h-24 hover:h-auto group/zen items-end pb-6'
        : 'bottom-0 h-auto items-end pb-6 pointer-events-none'
        }`}
      role="toolbar"
      aria-label="Controls"
    >
      <div
        className={`pointer-events-auto flex items-center justify-center gap-1 px-4 py-2 rounded-2xl backdrop-blur-xl shadow-2xl transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${isZenMode
          ? 'translate-y-[200%] opacity-0 group-hover/zen:translate-y-0 group-hover/zen:opacity-100 delay-100'
          : 'translate-y-0 opacity-100 overflow-visible'
          }`}
        style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <IconButton
          onClick={onTogglePomodoroMode}
          active={isPomodoroMode}
          label={isPomodoroMode ? 'Switch to Clock' : 'Switch to Pomodoro'}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>}
        />
        <IconButton
          onClick={onToggleTodo}
          active={showTodo}
          label="Tasks"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="6" height="6" rx="1" /><path d="m3 17 2 2 4-4" /><path d="M13 6h8" /><path d="M13 12h8" /><path d="M13 18h8" /></svg>}
        />
        <IconButton
          onClick={onToggleHeatmap}
          active={showHeatmap}
          label="Focus Stats"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>}
        />
        <IconButton
          onClick={onToggleZenMode}
          active={isZenMode}
          label={isZenMode ? "Exit Zen Mode" : "Zen Mode"}
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>}
        />
        <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--color-border)', opacity: 0.5 }} />
        <IconButton
          onClick={onToggleSpotify}
          active={showSpotify}
          label="Music"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>}
        />
        <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--color-border)', opacity: 0.5 }} />
        <IconButton
          onClick={onToggleWakeLock}
          active={isWakeLockActive}
          label={isWakeLockActive ? 'Sleep' : 'Stay Awake'}
          icon={isWakeLockActive
            ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
          }
        />
        <IconButton
          onClick={onToggleFullscreen}
          active={isFullscreen}
          label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          icon={isFullscreen
            ? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" /></svg>
            : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" /></svg>
          }
        />
        <div className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--color-border)', opacity: 0.5 }} />
        <IconButton
          onClick={onOpenSettings}
          label="Settings"
          icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>}
        />
      </div>
    </div>
  );
}

function IconButton({ onClick, active, label, icon }: { onClick: () => void; active?: boolean; label: string; icon: React.ReactNode }) {
  // CSS-only tooltip is sufficient and performant
  return (
    <div className="relative flex flex-col items-center">
      <button
        onClick={onClick}
        className="peer p-1.5 sm:p-2 rounded-full transition-all hover:bg-white/5 flex-shrink-0 relative"
        style={{
          color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
          backgroundColor: active ? 'var(--color-surface-hover)' : 'transparent',
          transform: active ? 'scale(1.05)' : 'scale(1)',
        }}
        aria-label={label}
      >
        {icon}
      </button>

      {/* Tooltip - positioned above - Moved after button for peer-hover to work */}
      <div
        className="absolute bottom-full mb-3 px-2 py-1 bg-black/80 text-white text-[10px] font-medium rounded opacity-0 peer-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[100] backdrop-blur-sm shadow-xl"
        style={{ transform: 'translateX(-0%)' }}
      >
        {label}
        {/* Arrow */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-black/80" />
      </div>
    </div>
  );
}
