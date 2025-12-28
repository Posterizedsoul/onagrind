import { useMemo, useEffect } from 'react';
import { usePomodoro, PomodoroMode } from '../contexts/PomodoroContext';
import { useTheme } from '../contexts/ThemeContext';
import { useTimeSync } from '../contexts/TimeSyncContext';
import { useSettings } from '../contexts/SettingsContext';
import PomodoroDisplay from './PomodoroDisplay';

const MODE_CONFIG: Record<PomodoroMode, { label: string; emoji: string }> = {
  work: { label: 'Focus', emoji: '🎯' },
  break: { label: 'Break', emoji: '☕' },
  longBreak: { label: 'Recharge', emoji: '🌿' },
};

export default function PomodoroMain({ isZenMode }: { isZenMode?: boolean }) {
  const { theme } = useTheme();
  const { currentTime } = useTimeSync();
  const { settings: appSettings } = useSettings();
  const {
    mode,
    timeLeft,
    totalTime,
    isRunning,
    completedPomodoros,
    settings,
    toggleTimer,
    resetTimer,
    skipTimer,
  } = usePomodoro();

  const modeConfig = MODE_CONFIG[mode];

  // Update document title with timer
  useEffect(() => {
    const totalSeconds = timeLeft;
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const timeString = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    // Only update if timer is active or has values, otherwise default
    if (timeLeft > 0) {
      document.title = `${timeString} - Focus Clock`;
    } else {
      document.title = 'Focus Clock';
    }

    return () => {
      document.title = 'Focus Clock';
    };
  }, [timeLeft]);



  // Current time
  const formattedTime = useMemo(() => {
    let hours = currentTime.getHours();
    const mins = currentTime.getMinutes();
    let period = '';
    if (!appSettings.use24Hour) {
      period = hours >= 12 ? ' pm' : ' am';
      hours = hours % 12 || 12;
    }
    return `${hours}:${mins.toString().padStart(2, '0')}${period}`;
  }, [currentTime, appSettings.use24Hour]);

  return (
    <div className="relative w-full min-h-[70vh] sm:min-h-[75vh] flex flex-col items-center justify-center gap-6 sm:gap-10 px-4 sm:px-6">
      {/* Main timer display */}
      <div className="relative flex flex-col items-center group">
        {/* Mode badge - Hidden in Zen */}
        {/* Mode badge - Moved to bottom with dots */}

        {/* Timer display - Style-dependent */}
        {/* Timer display - Style-dependent */}
        <div
          className="flex flex-col items-center justify-center transition-all duration-300"
          style={{
            width: `calc(300px * ${appSettings.timerScale})`,
            height: `calc(300px * ${appSettings.timerScale})`,
            maxWidth: '100vw',
            marginTop: appSettings.pomodoroClockStyle === 'zen' ? '-3rem' : '0',
            marginBottom: appSettings.pomodoroClockStyle === 'zen' ? '-3rem' : '0',
          }}
        >
          <PomodoroDisplay
            timeLeft={timeLeft * 1000}
            totalTime={totalTime * 1000}
            settings={appSettings}
            currentSession={completedPomodoros}
          />

        </div>

        {/* Controls - Scales with timerScale */}
        {!isZenMode && (
          <div
            className="transition-transform duration-300 origin-center"
            style={{ transform: `scale(${Math.min(appSettings.timerScale, 1.2)})` }}
          >
            <div className="flex items-center gap-4 mt-8 opacity-40 hover:opacity-100 transition-opacity duration-500 z-20">
              <button
                onClick={resetTimer}
                className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: `${theme.colors.surface}`,
                  border: `1px solid ${theme.colors.border}`,
                  color: theme.colors.textMuted,
                }}
                title="Reset"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>

              <button
                onClick={toggleTimer}
                className="w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-xl"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: '#ffffff',
                  boxShadow: `0 8px 32px -4px ${theme.colors.primary}60`,
                }}
                title={isRunning ? 'Pause' : 'Start'}
              >
                {isRunning ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor" stroke="none" className="ml-1">
                    <path d="M5 3l14 9-14 9V3z" />
                  </svg>
                )}
              </button>

              <button
                onClick={skipTimer}
                className="w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: `${theme.colors.surface}`,
                  border: `1px solid ${theme.colors.border}`,
                  color: theme.colors.textMuted,
                }}
                title="Skip"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 4 15 12 5 20 5 4" />
                  <line x1="19" y1="5" x2="19" y2="19" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Session dots & Badge - Hidden in Zen only if specifically requested */}
        {!isZenMode && (
          <div
            className="transition-transform duration-300 origin-center"
            style={{ transform: `scale(${Math.min(appSettings.timerScale, 1.2)})` }}
          >
            <div className="flex items-center gap-4 mt-6">
              {/* Mode Badge - Moved from top */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg">
                <span className="text-sm">{modeConfig.emoji}</span>
                <span
                  className="text-xs font-medium tracking-wide"
                  style={{ color: theme.colors.accent }}
                >
                  {modeConfig.label}
                </span>
              </div>

              {/* Separator / Spacer if needed, or just gap */}
              <div className="w-px h-4 bg-white/10" />

              {/* Dots */}
              <div className="flex items-center gap-2">
                {Array.from({ length: settings.sessionsUntilLongBreak }, (_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor:
                        i < (completedPomodoros % settings.sessionsUntilLongBreak)
                          ? theme.colors.accent
                          : `${theme.colors.border}60`,
                      transform: i < (completedPomodoros % settings.sessionsUntilLongBreak) ? 'scale(1.2)' : 'scale(1)',
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}



        {/* Footer info - Hidden in Zen */}
        {!isZenMode && (
          <div
            className="flex items-center gap-6 text-sm"
            style={{ color: theme.colors.textMuted }}
          >
            <span>{completedPomodoros} {completedPomodoros === 1 ? 'session' : 'sessions'}</span>
            <span style={{ opacity: 0.4 }}>•</span>
            <span>{formattedTime}</span>
          </div>
        )}
      </div>

      {/* Focused tasks - Side Panel (Mid Right) */}

    </div >
  );
}
