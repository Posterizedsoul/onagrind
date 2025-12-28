import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

export interface FocusSession {
  date: string; // YYYY-MM-DD in local timezone
  minutes: number; // For backwards compatibility
  seconds?: number; // New: precise time tracking
  isBreak: boolean;
  timestamp: number;
}

export interface DailyFocusData {
  date: string;
  minutes: number;
  seconds: number; // Total seconds for precise display
}

interface FocusDataContextType {
  sessions: FocusSession[];
  dailyData: DailyFocusData[];
  includeBreaks: boolean;
  showStreak: boolean;
  setIncludeBreaks: (value: boolean) => void;
  setShowStreak: (value: boolean) => void;
  logSession: (minutes: number, isBreak: boolean, seconds?: number) => void;
  getWeeklyMinutes: () => number;
  getWeeklySeconds: () => number;
  getStreak: () => number;
  getBestDay: () => { date: string; minutes: number; seconds: number } | null;
  getTotalSeconds: () => number;
  exportData: () => string;
  importData: (json: string) => boolean;
  clearHistory: () => void;
}

const FocusDataContext = createContext<FocusDataContextType | null>(null);

const STORAGE_KEY = 'focus-sessions';
const SETTINGS_KEY = 'focus-settings';

// Get local date string in YYYY-MM-DD format
function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Load sessions from localStorage
function loadSessions(): FocusSession[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// Load settings from localStorage
function loadSettings(): { includeBreaks: boolean; showStreak: boolean } {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    return saved ? JSON.parse(saved) : { includeBreaks: false, showStreak: false };
  } catch {
    return { includeBreaks: false, showStreak: false };
  }
}

export function FocusDataProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<FocusSession[]>(loadSessions);
  const [includeBreaks, setIncludeBreaksState] = useState(() => loadSettings().includeBreaks);
  const [showStreak, setShowStreakState] = useState(() => loadSettings().showStreak);

  // Persist sessions
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  // Persist settings
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ includeBreaks, showStreak }));
  }, [includeBreaks, showStreak]);

  // Aggregate sessions by day
  const dailyData: DailyFocusData[] = (() => {
    const filtered = includeBreaks ? sessions : sessions.filter(s => !s.isBreak);
    const byDate = new Map<string, { minutes: number; seconds: number }>();
    
    for (const session of filtered) {
      const current = byDate.get(session.date) || { minutes: 0, seconds: 0 };
      // If session has seconds, use that; otherwise convert minutes to seconds
      const sessionSeconds = session.seconds ?? (session.minutes * 60);
      byDate.set(session.date, {
        minutes: current.minutes + session.minutes,
        seconds: current.seconds + sessionSeconds,
      });
    }
    
    return Array.from(byDate.entries())
      .map(([date, data]) => ({ date, minutes: data.minutes, seconds: data.seconds }))
      .sort((a, b) => a.date.localeCompare(b.date));
  })();

  // Log a new focus session
  const logSession = useCallback((minutes: number, isBreak: boolean, seconds?: number) => {
    const newSession: FocusSession = {
      date: getLocalDateString(),
      minutes,
      seconds: seconds ?? (minutes * 60), // Store seconds precisely
      isBreak,
      timestamp: Date.now(),
    };
    setSessions(prev => [...prev, newSession]);
  }, []);

  // Get total minutes this week (Mon-Sun)
  const getWeeklyMinutes = useCallback(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);
    
    const filtered = includeBreaks ? sessions : sessions.filter(s => !s.isBreak);
    return filtered
      .filter(s => new Date(s.date) >= monday)
      .reduce((sum, s) => sum + s.minutes, 0);
  }, [sessions, includeBreaks]);

  // Get total seconds this week (Mon-Sun)
  const getWeeklySeconds = useCallback(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);
    
    const filtered = includeBreaks ? sessions : sessions.filter(s => !s.isBreak);
    return filtered
      .filter(s => new Date(s.date) >= monday)
      .reduce((sum, s) => sum + (s.seconds ?? s.minutes * 60), 0);
  }, [sessions, includeBreaks]);

  // Get current streak (consecutive days with focus sessions)
  const getStreak = useCallback(() => {
    if (dailyData.length === 0) return 0;
    
    const today = getLocalDateString();
    const yesterday = getLocalDateString(new Date(Date.now() - 86400000));
    
    // Find if we have a session today or yesterday to start counting
    const hasToday = dailyData.some(d => d.date === today);
    const hasYesterday = dailyData.some(d => d.date === yesterday);
    
    if (!hasToday && !hasYesterday) return 0;
    
    let streak = 0;
    let checkDate = new Date();
    
    // If no session today, start from yesterday
    if (!hasToday) {
      checkDate = new Date(Date.now() - 86400000);
    }
    
    while (true) {
      const dateStr = getLocalDateString(checkDate);
      if (dailyData.some(d => d.date === dateStr)) {
        streak++;
        checkDate = new Date(checkDate.getTime() - 86400000);
      } else {
        break;
      }
    }
    
    return streak;
  }, [dailyData]);

  // Get best day (most focus minutes)
  const getBestDay = useCallback(() => {
    if (dailyData.length === 0) return null;
    return dailyData.reduce((best, day) => 
      day.seconds > best.seconds ? day : best
    , dailyData[0]);
  }, [dailyData]);

  // Get total seconds across all time
  const getTotalSeconds = useCallback(() => {
    const filtered = includeBreaks ? sessions : sessions.filter(s => !s.isBreak);
    return filtered.reduce((sum, s) => sum + (s.seconds ?? s.minutes * 60), 0);
  }, [sessions, includeBreaks]);

  // Export data as JSON
  const exportData = useCallback(() => {
    return JSON.stringify({
      sessions,
      exportedAt: new Date().toISOString(),
      version: 1,
    }, null, 2);
  }, [sessions]);

  // Import data from JSON
  const importData = useCallback((json: string) => {
    try {
      const data = JSON.parse(json);
      if (data.sessions && Array.isArray(data.sessions)) {
        setSessions(data.sessions);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  // Clear all history
  const clearHistory = useCallback(() => {
    setSessions([]);
  }, []);

  const setIncludeBreaks = useCallback((value: boolean) => {
    setIncludeBreaksState(value);
  }, []);

  const setShowStreak = useCallback((value: boolean) => {
    setShowStreakState(value);
  }, []);

  return (
    <FocusDataContext.Provider value={{
      sessions,
      dailyData,
      includeBreaks,
      showStreak,
      setIncludeBreaks,
      setShowStreak,
      logSession,
      getWeeklyMinutes,
      getWeeklySeconds,
      getStreak,
      getBestDay,
      getTotalSeconds,
      exportData,
      importData,
      clearHistory,
    }}>
      {children}
    </FocusDataContext.Provider>
  );
}

export function useFocusData() {
  const context = useContext(FocusDataContext);
  if (!context) {
    throw new Error('useFocusData must be used within a FocusDataProvider');
  }
  return context;
}
