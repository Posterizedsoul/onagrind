import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeName = 'midnight' | 'ocean' | 'forest' | 'sunset' | 'lavender' | 'rose' | 'slate' | 'light' | 'cream' | 'nord' | 'coffee' | 'cyberpunk' | 'luxury' | 'dawn';
export type FontFamily = 'mono' | 'inter' | 'serif' | 'display' | 'system' | 'geist' | 'jetbrains' | 'fira' | 'ibm' | 'source';
export type HeatmapPosition = 'right' | 'bottom';
export type ClockStyle = 'standard' | 'flip' | 'digital';
export type PomodoroClockStyle = 'minimal' | 'ring' | 'blocks' | 'progress' | 'flip' | 'digital' | 'zen';

export interface Settings {
  // Time display
  use24Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;
  showDayOfWeek: boolean;

  // Theme
  theme: ThemeName;

  // Font & Style
  fontFamily: FontFamily;
  clockStyle: ClockStyle;
  clockColor: string; // Hex code or 'default'

  // Pomodoro
  pomodoroWorkDuration: number;
  pomodoroBreakDuration: number;
  pomodoroLongBreakDuration: number;
  pomodoroSessionsBeforeLongBreak: number;
  pomodoroAutoStart: boolean;
  pomodoroClockColor: string; // Hex code or 'default'
  pomodoroClockStyle: PomodoroClockStyle;
  pomodoroFontFamily: FontFamily;

  // Display
  keepScreenAwake: boolean;
  reducedMotion: boolean;
  showAmbientGlow: boolean;

  // Accessibility
  highContrast: boolean;
  fontSize: 'small' | 'medium' | 'large' | 'xlarge';

  // Heatmap
  heatmapPosition: HeatmapPosition;
  spotifyPosition: 'top-right' | 'center-right' | 'bottom-right' | 'top-left' | 'center-left' | 'bottom-left';
  timerScale: number;
}

const defaultSettings: Settings = {
  use24Hour: false,
  showSeconds: false,
  showDate: true,
  showDayOfWeek: true,
  theme: 'midnight',
  fontFamily: 'mono',
  clockStyle: 'standard',
  clockColor: 'default', // Add this
  pomodoroWorkDuration: 25,
  pomodoroBreakDuration: 5,
  pomodoroLongBreakDuration: 15,
  pomodoroSessionsBeforeLongBreak: 4,
  pomodoroAutoStart: false,
  pomodoroClockColor: 'default',
  pomodoroClockStyle: 'minimal',
  pomodoroFontFamily: 'mono',
  keepScreenAwake: true,
  reducedMotion: false,
  showAmbientGlow: true,
  highContrast: false,
  fontSize: 'large',
  heatmapPosition: 'right',
  spotifyPosition: 'bottom-right',
  timerScale: 1,
};

interface SettingsContextValue {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const STORAGE_KEY = 'focus-clock-settings';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...defaultSettings, ...JSON.parse(stored) };
      }
    } catch {
      // Invalid stored data, use defaults
    }
    return defaultSettings;
  });

  // Check for system reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches && !settings.reducedMotion) {
      setSettings(prev => ({ ...prev, reducedMotion: true }));
    }
  }, []);

  // Persist settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage full or unavailable
    }
  }, [settings]);

  const updateSettings = (updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
