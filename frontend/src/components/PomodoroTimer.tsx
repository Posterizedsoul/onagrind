import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { usePomodoro, PomodoroMode, PomodoroSettings } from '../contexts/PomodoroContext';
import { useSettings } from '../contexts/SettingsContext';
import PomodoroDisplay from './PomodoroDisplay';
import ShareTimerModal from './ShareTimerModal';

interface PomodoroTimerProps {
  onClose: () => void;
}

const MODE_CONFIG: Record<PomodoroMode, { label: string; emoji: string }> = {
  work: { label: 'Focus', emoji: '🎯' },
  break: { label: 'Break', emoji: '☕' },
  longBreak: { label: 'Recharge', emoji: '🌿' },
};

export default function PomodoroTimer({ onClose }: PomodoroTimerProps) {
  const { theme } = useTheme();
  const {
    mode,
    timeLeft,
    totalTime,
    isRunning,
    completedPomodoros,
    settings: pomodoroSettings,
    toggleTimer,
    resetTimer,
    skipTimer,
    switchMode,
    updateSettings,
  } = usePomodoro();
  const { settings: globalSettings } = useSettings();

  const [tempSettings, setTempSettings] = useState(pomodoroSettings);
  const [showSettings, setShowSettings] = useState(true); // Auto-expand
  const [showShareModal, setShowShareModal] = useState(false);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;



  const [fieldText, setFieldText] = useState<Record<keyof PomodoroSettings, string>>(() => ({
    workDuration: pomodoroSettings.workDuration.toString(),
    breakDuration: pomodoroSettings.breakDuration.toString(),
    longBreakDuration: pomodoroSettings.longBreakDuration.toString(),
    sessionsUntilLongBreak: pomodoroSettings.sessionsUntilLongBreak.toString(),
  }));

  useEffect(() => {
    setTempSettings(pomodoroSettings);
    setFieldText({
      workDuration: pomodoroSettings.workDuration.toString(),
      breakDuration: pomodoroSettings.breakDuration.toString(),
      longBreakDuration: pomodoroSettings.longBreakDuration.toString(),
      sessionsUntilLongBreak: pomodoroSettings.sessionsUntilLongBreak.toString(),
    });
  }, [pomodoroSettings]);



  const handleStart = () => {
    if (!isRunning) {
      toggleTimer();
      onClose();
    } else {
      toggleTimer();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === ' ') { e.preventDefault(); handleStart(); }
      else if (e.key === 'r' || e.key === 'R') resetTimer();
      else if (e.key === 's' || e.key === 'S') skipTimer();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, resetTimer, skipTimer, isRunning, toggleTimer]);

  const handleSettingChange = (key: keyof PomodoroSettings, value: number, min: number, max: number) => {
    const clamped = Math.min(max, Math.max(min, value));
    const newSettings = { ...tempSettings, [key]: clamped };
    setTempSettings(newSettings);
    updateSettings({ [key]: clamped });
  };

  const handleFieldTextChange = (key: keyof PomodoroSettings, raw: string, min: number, max: number) => {
    const digits = raw.replace(/[^0-9]/g, '');
    setFieldText(prev => ({ ...prev, [key]: digits }));
    if (digits === '') return;
    const parsed = Number.parseInt(digits, 10);
    if (Number.isNaN(parsed)) return;
    handleSettingChange(key, parsed, min, max);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(12px)',
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md px-4"
        style={{
          animation: prefersReducedMotion ? 'none' : 'modalIn 0.3s ease',
        }}
      >
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            backgroundColor: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            boxShadow: `0 25px 80px -20px rgba(0, 0, 0, 0.5), 0 0 0 1px ${theme.colors.border}20`,
          }}
        >
          {/* Header with share and close buttons */}
          <div className="relative px-4 pt-4 pb-3">
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <button
                onClick={() => setShowShareModal(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: `${theme.colors.border}30`,
                  color: theme.colors.textMuted,
                }}
                title="Share Timer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </button>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
                style={{
                  backgroundColor: `${theme.colors.border}30`,
                  color: theme.colors.textMuted,
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            {/* Mode Tabs */}
            <div className="flex justify-center">
              <div
                className="flex gap-1 p-1 rounded-xl"
                style={{ backgroundColor: `${theme.colors.border}30` }}
              >
                {(['work', 'break', 'longBreak'] as const).map((m) => {
                  const isActive = mode === m;
                  const config = MODE_CONFIG[m];
                  return (
                    <button
                      key={m}
                      onClick={() => switchMode(m)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all duration-300"
                      style={{
                        backgroundColor: isActive ? theme.colors.accent : 'transparent',
                        color: isActive ? theme.colors.background : theme.colors.textMuted,
                        transform: isActive ? 'scale(1)' : 'scale(0.98)',
                      }}
                    >
                      <span>{config.emoji}</span>
                      <span>{config.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Timer Display */}
          <div className="flex flex-col items-center px-4 py-4">
            {/* Time */}
            {/* Time & Visuals */}
            <div className="mb-4 w-full flex justify-center">
              <PomodoroDisplay timeLeft={timeLeft * 1000} totalTime={totalTime * 1000} settings={globalSettings} />
            </div>

            {/* Session dots */}
            <div className="flex items-center gap-1.5 mt-3">
              {Array.from({ length: pomodoroSettings.sessionsUntilLongBreak }, (_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor:
                      i < (completedPomodoros % pomodoroSettings.sessionsUntilLongBreak)
                        ? theme.colors.accent
                        : `${theme.colors.border}60`,
                    transform: i < (completedPomodoros % pomodoroSettings.sessionsUntilLongBreak) ? 'scale(1.2)' : 'scale(1)',
                  }}
                />
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 mt-5">
              <button
                onClick={resetTimer}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: `${theme.colors.border}30`,
                  color: theme.colors.textMuted,
                }}
                title="Reset (R)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>

              <button
                onClick={handleStart}
                className="w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: theme.colors.accent,
                  color: theme.colors.background,
                  boxShadow: `0 8px 32px ${theme.colors.accent}40`,
                }}
                title={isRunning ? 'Pause (Space)' : 'Start (Space)'}
              >
                {isRunning ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 4l15 8-15 8V4z" />
                  </svg>
                )}
              </button>

              <button
                onClick={skipTimer}
                className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                style={{
                  backgroundColor: `${theme.colors.border}30`,
                  color: theme.colors.textMuted,
                }}
                title="Skip (S)"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 4 15 12 5 20 5 4" fill="currentColor" fillOpacity="0.3" />
                  <line x1="19" x2="19" y1="5" y2="19" />
                </svg>
              </button>
            </div>

            {/* Session count */}
            <div
              className="mt-3 text-xs"
              style={{ color: theme.colors.textMuted }}
            >
              {completedPomodoros} {completedPomodoros === 1 ? 'session' : 'sessions'} completed
            </div>
          </div>

          {/* Settings Section - Compact */}
          <div
            className="px-4 pb-4"
            style={{ borderTop: `1px solid ${theme.colors.border}30` }}
          >
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="w-full flex items-center justify-between py-2 transition-all duration-200"
              style={{ color: theme.colors.textMuted }}
            >
              <span className="text-xs font-medium">Duration Settings</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                style={{
                  transform: showSettings ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s ease',
                }}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Settings Panel - Compact */}
            <div
              className="overflow-hidden transition-all duration-400 ease-out"
              style={{
                maxHeight: showSettings ? '280px' : '0px',
                opacity: showSettings ? 1 : 0,
              }}
            >
              <div className="space-y-1.5 pb-2">
                {[
                  { key: 'workDuration' as const, label: 'Focus', emoji: '🎯', min: 1, max: 1440 },
                  { key: 'breakDuration' as const, label: 'Break', emoji: '☕', min: 1, max: 1440 },
                  { key: 'longBreakDuration' as const, label: 'Long Break', emoji: '🌿', min: 1, max: 1440 },
                  { key: 'sessionsUntilLongBreak' as const, label: 'Sessions', emoji: '🔄', min: 1, max: 20 },
                ].map(({ key, label, emoji, min, max }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between py-2 px-3 rounded-lg"
                    style={{ backgroundColor: `${theme.colors.border}15` }}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{emoji}</span>
                      <span
                        className="text-xs"
                        style={{ color: theme.colors.text }}
                      >
                        {label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          const next = tempSettings[key] - (key === 'sessionsUntilLongBreak' ? 1 : 5);
                          handleSettingChange(key, next, min, max);
                          setFieldText(prev => ({ ...prev, [key]: String(Math.min(max, Math.max(min, next))) }));
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                        style={{
                          backgroundColor: `${theme.colors.border}40`,
                          color: theme.colors.text,
                        }}
                      >
                        <span className="text-xs font-medium">−</span>
                      </button>
                      <div className="flex items-center gap-0.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={fieldText[key]}
                          onChange={(e) => handleFieldTextChange(key, e.target.value, min, max)}
                          onBlur={() => {
                            if (fieldText[key] === '') {
                              setFieldText(prev => ({ ...prev, [key]: String(tempSettings[key]) }));
                            }
                          }}
                          className="w-10 text-center font-medium text-xs bg-transparent outline-none tabular-nums"
                          style={{ color: theme.colors.text, fontFeatureSettings: '"tnum"' }}
                        />
                        {key !== 'sessionsUntilLongBreak' && (
                          <span
                            className="text-[10px]"
                            style={{ color: theme.colors.textMuted }}
                          >
                            min
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          const next = tempSettings[key] + (key === 'sessionsUntilLongBreak' ? 1 : 5);
                          handleSettingChange(key, next, min, max);
                          setFieldText(prev => ({ ...prev, [key]: String(Math.min(max, Math.max(min, next))) }));
                        }}
                        className="w-6 h-6 rounded-md flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
                        style={{
                          backgroundColor: `${theme.colors.border}40`,
                          color: theme.colors.text,
                        }}
                      >
                        <span className="text-xs font-medium">+</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Font Color Section */}
          <div className="px-4 pb-4" style={{ borderTop: `1px solid ${theme.colors.border}30` }}>
            <div className="py-2">
              <span className="text-xs font-medium" style={{ color: theme.colors.textMuted }}>Timer Font Color</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[
                { value: 'default', label: 'Theme', color: theme.colors.text },
                { value: '#ffffff', label: 'White', color: '#ffffff' },
                { value: theme.colors.primary, label: 'Primary', color: theme.colors.primary },
                { value: theme.colors.accent, label: 'Accent', color: theme.colors.accent },
                { value: '#ef4444', label: 'Red', color: '#ef4444' },
                { value: '#10b981', label: 'Green', color: '#10b981' },
              ].map((opt, i) => (
                <button
                  key={`${opt.value}-${i}`}
                  className="aspect-square rounded-md flex items-center justify-center transition-all focus-visible:ring-2"
                  style={{
                    backgroundColor: opt.color,
                    border: 'none', // No selection state for now since no state is stored
                    opacity: 0.85,
                  }}
                  title={opt.label}
                >
                </button>
              ))}
            </div>
          </div>

          {/* Keyboard hints */}
          <div
            className="px-6 pb-5 flex items-center justify-center gap-4 text-xs"
            style={{ color: theme.colors.textMuted, opacity: 0.5 }}
          >
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: `${theme.colors.border}30` }}>Space</kbd>
              <span>play</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: `${theme.colors.border}30` }}>R</kbd>
              <span>reset</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded" style={{ backgroundColor: `${theme.colors.border}30` }}>S</kbd>
              <span>skip</span>
            </span>
          </div>
        </div>

        <style>{`
          @keyframes modalIn {
            from { opacity: 0; transform: translate(-50%, -48%) scale(0.96); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        `}</style>
      </div>

      {/* Share Timer Modal */}
      {showShareModal && (
        <ShareTimerModal onClose={() => setShowShareModal(false)} />
      )}
    </>
  );
}
