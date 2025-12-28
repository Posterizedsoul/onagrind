import { useState, useEffect, useCallback, useRef } from 'react';
import { useSettings } from '../contexts/SettingsContext';

export type PomodoroPhase = 'work' | 'break' | 'longBreak';
export type PomodoroState = 'idle' | 'running' | 'paused' | 'completed';

interface UsePomodoroOptions {
  onPhaseComplete?: (phase: PomodoroPhase, sessionCount: number) => void;
  onSessionComplete?: (totalSessions: number) => void;
}

export function usePomodoro(options: UsePomodoroOptions = {}) {
  const { settings } = useSettings();
  
  const [state, setState] = useState<PomodoroState>('idle');
  const [phase, setPhase] = useState<PomodoroPhase>('work');
  const [timeRemaining, setTimeRemaining] = useState(settings.pomodoroWorkDuration * 60 * 1000);
  const [sessionCount, setSessionCount] = useState(0);
  
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Get duration for current phase
  const getPhaseDuration = useCallback((p: PomodoroPhase) => {
    switch (p) {
      case 'work':
        return settings.pomodoroWorkDuration * 60 * 1000;
      case 'break':
        return settings.pomodoroBreakDuration * 60 * 1000;
      case 'longBreak':
        return settings.pomodoroLongBreakDuration * 60 * 1000;
    }
  }, [settings]);

  // Total duration for current phase
  const totalDuration = getPhaseDuration(phase);
  
  // Progress as a value from 0 to 1
  const progress = 1 - (timeRemaining / totalDuration);

  // Update timer
  useEffect(() => {
    if (state !== 'running') return;

    const updateTimer = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, totalDuration - elapsed);
      
      setTimeRemaining(remaining);

      if (remaining <= 0) {
        // Phase complete
        setState('completed');
        options.onPhaseComplete?.(phase, sessionCount);
        
        // Auto-advance to next phase
        if (settings.pomodoroAutoStart) {
          setTimeout(() => advancePhase(), 1000);
        }
      } else {
        animationFrameRef.current = requestAnimationFrame(updateTimer);
      }
    };

    animationFrameRef.current = requestAnimationFrame(updateTimer);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [state, totalDuration, phase, sessionCount, settings.pomodoroAutoStart, options]);

  const start = useCallback(() => {
    if (state === 'paused') {
      // Resume from paused state
      startTimeRef.current = Date.now() - (totalDuration - pausedTimeRef.current);
    } else {
      // Fresh start
      startTimeRef.current = Date.now();
      setTimeRemaining(totalDuration);
    }
    setState('running');
  }, [state, totalDuration]);

  const pause = useCallback(() => {
    if (state === 'running') {
      pausedTimeRef.current = timeRemaining;
      setState('paused');
    }
  }, [state, timeRemaining]);

  const reset = useCallback(() => {
    setState('idle');
    setTimeRemaining(getPhaseDuration(phase));
    pausedTimeRef.current = 0;
  }, [phase, getPhaseDuration]);

  const advancePhase = useCallback(() => {
    let nextPhase: PomodoroPhase;
    let newSessionCount = sessionCount;

    if (phase === 'work') {
      newSessionCount = sessionCount + 1;
      setSessionCount(newSessionCount);
      
      // Check if it's time for a long break
      if (newSessionCount % settings.pomodoroSessionsBeforeLongBreak === 0) {
        nextPhase = 'longBreak';
      } else {
        nextPhase = 'break';
      }
    } else {
      nextPhase = 'work';
    }

    setPhase(nextPhase);
    setTimeRemaining(getPhaseDuration(nextPhase));
    setState('idle');
    pausedTimeRef.current = 0;

    if (settings.pomodoroAutoStart) {
      setTimeout(() => {
        startTimeRef.current = Date.now();
        setState('running');
      }, 500);
    }
  }, [phase, sessionCount, settings, getPhaseDuration]);

  const skip = useCallback(() => {
    advancePhase();
  }, [advancePhase]);

  const setCustomPhase = useCallback((newPhase: PomodoroPhase) => {
    setPhase(newPhase);
    setTimeRemaining(getPhaseDuration(newPhase));
    setState('idle');
    pausedTimeRef.current = 0;
  }, [getPhaseDuration]);

  const resetAll = useCallback(() => {
    setState('idle');
    setPhase('work');
    setSessionCount(0);
    setTimeRemaining(settings.pomodoroWorkDuration * 60 * 1000);
    pausedTimeRef.current = 0;
  }, [settings.pomodoroWorkDuration]);

  return {
    // State
    state,
    phase,
    timeRemaining,
    sessionCount,
    progress,
    totalDuration,
    
    // Actions
    start,
    pause,
    reset,
    skip,
    setPhase: setCustomPhase,
    resetAll,
    
    // Computed
    isRunning: state === 'running',
    isPaused: state === 'paused',
    isIdle: state === 'idle',
    isCompleted: state === 'completed',
  };
}
