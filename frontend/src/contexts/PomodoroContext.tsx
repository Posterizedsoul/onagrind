import { createContext, useContext, useState, useEffect, useCallback, useMemo, ReactNode } from 'react';
import { useFocusData } from './FocusDataContext';
import { useSettings } from './SettingsContext';

export type PomodoroMode = 'work' | 'break' | 'longBreak';

export interface PomodoroSettings {
  workDuration: number;
  breakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
}

interface PomodoroContextType {
  mode: PomodoroMode;
  timeLeft: number;
  totalTime: number;
  isRunning: boolean;
  completedPomodoros: number;
  isActive: boolean;
  settings: PomodoroSettings;
  toggleTimer: () => void;
  resetTimer: () => void;
  skipTimer: () => void;
  switchMode: (mode: PomodoroMode) => void;
  updateSettings: (settings: Partial<PomodoroSettings>) => void;
  formatTime: (seconds: number) => string;
  activate: () => void;
  deactivate: () => void;
}

const PomodoroContext = createContext<PomodoroContextType | null>(null);

export function PomodoroProvider({ children }: { children: ReactNode }) {
  const { logSession } = useFocusData();
  const { settings: globalSettings, updateSettings: updateGlobalSettings } = useSettings();

  // Map global settings to PomodoroSettings format
  // Map global settings to PomodoroSettings format
  const settings: PomodoroSettings = useMemo(() => ({
    workDuration: globalSettings.pomodoroWorkDuration,
    breakDuration: globalSettings.pomodoroBreakDuration,
    longBreakDuration: globalSettings.pomodoroLongBreakDuration,
    sessionsUntilLongBreak: globalSettings.pomodoroSessionsBeforeLongBreak,
  }), [globalSettings]);

  const [mode, setMode] = useState<PomodoroMode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false); // Track if a session has begun
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [initialDuration, setInitialDuration] = useState(settings.workDuration * 60); // Track initial duration for ring

  const getDuration = useCallback((m: PomodoroMode) => {
    switch (m) {
      case 'work': return settings.workDuration;
      case 'break': return settings.breakDuration;
      case 'longBreak': return settings.longBreakDuration;
    }
  }, [settings]); // settings depends on globalSettings, so this updates correctly

  // Sync timeLeft when settings change (only if not running)
  useEffect(() => {
    if (!isRunning) {
      const newDuration = getDuration(mode) * 60;
      setTimeLeft(newDuration);
      setInitialDuration(newDuration);
    }
  }, [settings.workDuration, settings.breakDuration, settings.longBreakDuration, mode, getDuration]);

  const totalTime = initialDuration;
  const isActive = hasStarted;

  // Sound and Timer Logic
  const playSound = useCallback(() => {
    // Intentionally silent
  }, []);

  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);
    playSound();

    if (mode === 'work') {
      const durationSeconds = settings.workDuration * 60;
      logSession(settings.workDuration, false, durationSeconds);
      setCompletedPomodoros(prev => prev + 1);
      const newSessionCount = sessionCount + 1;
      setSessionCount(newSessionCount);

      if (newSessionCount >= settings.sessionsUntilLongBreak) {
        setMode('longBreak');
        setSessionCount(0); // Reset for next cycle
      } else {
        setMode('break');
      }
    } else {
      setMode('work');
    }
  }, [mode, settings, sessionCount, logSession, playSound]);

  // Timer Interval
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval!);
  }, [isRunning, timeLeft, handleTimerComplete]);

  // Actions
  const toggleTimer = useCallback(() => {
    setIsRunning(prev => {
      if (!prev) setHasStarted(true);
      return !prev;
    });
  }, []);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    const duration = getDuration(mode) * 60;
    setTimeLeft(duration);
    setInitialDuration(duration);
  }, [mode, getDuration]);

  const skipTimer = useCallback(() => {
    setIsRunning(false);
    if (mode === 'work') {
      // Log partial
      const elapsedSeconds = initialDuration - timeLeft;
      const elapsedMinutes = Math.floor(elapsedSeconds / 60);
      if (elapsedSeconds > 0) {
        logSession(elapsedMinutes, false, elapsedSeconds);
      }
      setCompletedPomodoros(prev => prev + 1);
      const newSessionCount = sessionCount + 1;
      setSessionCount(newSessionCount);

      if (newSessionCount >= settings.sessionsUntilLongBreak) {
        setMode('longBreak');
        setSessionCount(0);
      } else {
        setMode('break');
      }
    } else {
      setMode('work');
    }
  }, [mode, settings, sessionCount, initialDuration, timeLeft, logSession]);

  const switchMode = useCallback((newMode: PomodoroMode) => {
    setIsRunning(false);
    setMode(newMode);
    // Duration update handled by useEffect on mode change or explicit here?
    // Doing it explicitly ensures immediate feedback
    // However, the useEffect above depends on [mode], so it will trigger.
    // But setting it here prevents flickers.
    // Actually, getDuration depends on settings.
  }, []);

  const updateSettings = useCallback((newSettings: Partial<PomodoroSettings>) => {
    // Map PomodoroSettings to global Settings
    const globalUpdates: Partial<typeof globalSettings> = {};
    if (newSettings.workDuration !== undefined) globalUpdates.pomodoroWorkDuration = newSettings.workDuration;
    if (newSettings.breakDuration !== undefined) globalUpdates.pomodoroBreakDuration = newSettings.breakDuration;
    if (newSettings.longBreakDuration !== undefined) globalUpdates.pomodoroLongBreakDuration = newSettings.longBreakDuration;
    if (newSettings.sessionsUntilLongBreak !== undefined) globalUpdates.pomodoroSessionsBeforeLongBreak = newSettings.sessionsUntilLongBreak;

    updateGlobalSettings(globalUpdates);
  }, [updateGlobalSettings]);

  const deactivate = useCallback(() => {
    setIsRunning(false);
    setHasStarted(false);
    setMode('work');
  }, []);

  const activate = useCallback(() => {
    setHasStarted(true);
  }, []);

  const formatTime = useCallback((seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, []);

  return (
    <PomodoroContext.Provider value={{
      mode,
      timeLeft,
      totalTime,
      isRunning,
      completedPomodoros,
      isActive,
      settings,
      toggleTimer,
      resetTimer,
      skipTimer,
      switchMode,
      updateSettings,
      formatTime,
      activate,
      deactivate,
    }}>
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoro() {
  const context = useContext(PomodoroContext);
  if (!context) {
    throw new Error('usePomodoro must be used within PomodoroProvider');
  }
  return context;
}
