import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { ThemeName, FontFamily, ClockStyle, PomodoroClockStyle } from './SettingsContext';

interface ThemeColors {
  primary: string;
  accent: string;
  background: string;
  surface: string;
  surfaceHover: string;
  text: string;
  textMuted: string;
  border: string;
}

interface ThemePresets {
  fontFamily: FontFamily;
  clockStyle: ClockStyle;
  clockColor: string;
  pomodoroClockStyle: PomodoroClockStyle;
  pomodoroClockColor: string;
  pomodoroFontFamily: FontFamily;
}

interface Theme {
  name: ThemeName;
  label: string;
  emoji: string;
  colors: ThemeColors;
  isDark: boolean;
  presets: ThemePresets;
}

// Simplified, refined themes
const themes: Record<ThemeName, Theme> = {
  midnight: {
    name: 'midnight',
    label: 'Midnight',
    emoji: '🌑',
    isDark: true,
    colors: {
      primary: '#6366f1',
      accent: '#818cf8',
      background: '#09090b',
      surface: '#18181b',
      surfaceHover: '#27272a',
      text: '#fafafa',
      textMuted: '#71717a',
      border: '#27272a',
    },
    presets: { fontFamily: 'mono', clockStyle: 'standard', clockColor: 'default', pomodoroClockStyle: 'minimal', pomodoroClockColor: 'default', pomodoroFontFamily: 'mono' },
  },
  ocean: {
    name: 'ocean',
    label: 'Ocean',
    emoji: '🌊',
    isDark: true,
    colors: {
      primary: '#06b6d4',
      accent: '#22d3ee',
      background: '#0a0a0a',
      surface: '#171717',
      surfaceHover: '#262626',
      text: '#fafafa',
      textMuted: '#737373',
      border: '#262626',
    },
    presets: { fontFamily: 'inter', clockStyle: 'digital', clockColor: '#22d3ee', pomodoroClockStyle: 'ring', pomodoroClockColor: '#22d3ee', pomodoroFontFamily: 'inter' },
  },
  forest: {
    name: 'forest',
    label: 'Forest',
    emoji: '🌲',
    isDark: true,
    colors: {
      primary: '#10b981',
      accent: '#34d399',
      background: '#0a0a0a',
      surface: '#171717',
      surfaceHover: '#262626',
      text: '#fafafa',
      textMuted: '#737373',
      border: '#262626',
    },
    presets: { fontFamily: 'geist', clockStyle: 'standard', clockColor: '#10b981', pomodoroClockStyle: 'blocks', pomodoroClockColor: '#10b981', pomodoroFontFamily: 'geist' },
  },
  sunset: {
    name: 'sunset',
    label: 'Sunset',
    emoji: '🌅',
    isDark: true,
    colors: {
      primary: '#f59e0b',
      accent: '#fbbf24',
      background: '#0c0a09',
      surface: '#1c1917',
      surfaceHover: '#292524',
      text: '#fafaf9',
      textMuted: '#78716c',
      border: '#292524',
    },
    presets: { fontFamily: 'display', clockStyle: 'flip', clockColor: '#f59e0b', pomodoroClockStyle: 'progress', pomodoroClockColor: '#f59e0b', pomodoroFontFamily: 'display' },
  },
  lavender: {
    name: 'lavender',
    label: 'Lavender',
    emoji: '💜',
    isDark: true,
    colors: {
      primary: '#a78bfa',
      accent: '#c4b5fd',
      background: '#0a0a0a',
      surface: '#171717',
      surfaceHover: '#262626',
      text: '#fafafa',
      textMuted: '#737373',
      border: '#262626',
    },
    presets: { fontFamily: 'inter', clockStyle: 'standard', clockColor: '#8b5cf6', pomodoroClockStyle: 'ring', pomodoroClockColor: '#8b5cf6', pomodoroFontFamily: 'inter' },
  },
  rose: {
    name: 'rose',
    label: 'Rose',
    emoji: '🌸',
    isDark: true,
    colors: {
      primary: '#f43f5e',
      accent: '#fb7185',
      background: '#0c0a0a',
      surface: '#1c1414',
      surfaceHover: '#2a2020',
      text: '#fafaf9',
      textMuted: '#78716c',
      border: '#2a2020',
    },
    presets: { fontFamily: 'serif', clockStyle: 'standard', clockColor: '#ec4899', pomodoroClockStyle: 'minimal', pomodoroClockColor: '#ec4899', pomodoroFontFamily: 'serif' },
  },
  slate: {
    name: 'slate',
    label: 'Slate',
    emoji: '🪨',
    isDark: true,
    colors: {
      primary: '#94a3b8',
      accent: '#cbd5e1',
      background: '#0f172a',
      surface: '#1e293b',
      surfaceHover: '#334155',
      text: '#f8fafc',
      textMuted: '#94a3b8',
      border: '#334155',
    },
    presets: { fontFamily: 'ibm', clockStyle: 'digital', clockColor: 'default', pomodoroClockStyle: 'progress', pomodoroClockColor: '#94a3b8', pomodoroFontFamily: 'ibm' },
  },
  nord: {
    name: 'nord',
    label: 'Library',
    emoji: '📚',
    isDark: true,
    colors: {
      primary: '#d4a574',
      accent: '#e5c9a8',
      background: '#1a1612',
      surface: '#252019',
      surfaceHover: '#322b22',
      text: '#e8e0d5',
      textMuted: '#9c8b7a',
      border: '#3d352a',
    },
    presets: { fontFamily: 'serif', clockStyle: 'flip', clockColor: '#f59e0b', pomodoroClockStyle: 'minimal', pomodoroClockColor: '#f59e0b', pomodoroFontFamily: 'serif' },
  },
  light: {
    name: 'light',
    label: 'Light',
    emoji: '☀️',
    isDark: false,
    colors: {
      primary: '#6366f1',
      accent: '#818cf8',
      background: '#ffffff',
      surface: '#f4f4f5',
      surfaceHover: '#e4e4e7',
      text: '#18181b',
      textMuted: '#71717a',
      border: '#e4e4e7',
    },
    presets: { fontFamily: 'inter', clockStyle: 'standard', clockColor: 'default', pomodoroClockStyle: 'minimal', pomodoroClockColor: 'default', pomodoroFontFamily: 'inter' },
  },
  cream: {
    name: 'cream',
    label: 'Paper',
    emoji: '📄',
    isDark: false,
    colors: {
      primary: '#92400e',
      accent: '#b45309',
      background: '#fefdfb',
      surface: '#faf8f5',
      surfaceHover: '#f5f0e8',
      text: '#1c1917',
      textMuted: '#78716c',
      border: '#e7e5e4',
    },
    presets: { fontFamily: 'serif', clockStyle: 'standard', clockColor: '#f97316', pomodoroClockStyle: 'blocks', pomodoroClockColor: '#f97316', pomodoroFontFamily: 'serif' },
  },
  coffee: {
    name: 'coffee',
    label: 'Coffee',
    emoji: '☕',
    isDark: true,
    colors: {
      primary: '#d4a373',
      accent: '#faedcd',
      background: '#281c15',
      surface: '#3d2b21',
      surfaceHover: '#4e392c',
      text: '#FEFBF7',
      textMuted: '#D4BBA9',
      border: '#4e392c',
    },
    presets: { fontFamily: 'display', clockStyle: 'flip', clockColor: '#fbbf24', pomodoroClockStyle: 'ring', pomodoroClockColor: '#fbbf24', pomodoroFontFamily: 'display' },
  },
  cyberpunk: {
    name: 'cyberpunk',
    label: 'Cyberpunk',
    emoji: '⚡',
    isDark: true,
    colors: {
      primary: '#f472b6',
      accent: '#22d3ee',
      background: '#0a0a0a',
      surface: '#171717',
      surfaceHover: '#262626',
      text: '#e879f9',
      textMuted: '#c084fc',
      border: '#f472b6',
    },
    presets: { fontFamily: 'fira', clockStyle: 'digital', clockColor: '#22d3ee', pomodoroClockStyle: 'blocks', pomodoroClockColor: '#f472b6', pomodoroFontFamily: 'fira' },
  },
  luxury: {
    name: 'luxury',
    label: 'Luxury',
    emoji: '💎',
    isDark: true,
    colors: {
      primary: '#ffd700',
      accent: '#facc15',
      background: '#121212',
      surface: '#1c1c1c',
      surfaceHover: '#2a2a2a',
      text: '#ffffff',
      textMuted: '#d4d4d8',
      border: '#ffd700',
    },
    presets: { fontFamily: 'display', clockStyle: 'flip', clockColor: '#fbbf24', pomodoroClockStyle: 'ring', pomodoroClockColor: '#fbbf24', pomodoroFontFamily: 'display' },
  },
  dawn: {
    name: 'dawn',
    label: 'Dawn',
    emoji: '🌅',
    isDark: false,
    colors: {
      primary: '#f43f5e',
      accent: '#fb923c',
      background: '#fff7ed',
      surface: '#fff1f2',
      surfaceHover: '#ffe4e6',
      text: '#881337',
      textMuted: '#be123c',
      border: '#fecdd3',
    },
    presets: { fontFamily: 'inter', clockStyle: 'standard', clockColor: '#ef4444', pomodoroClockStyle: 'progress', pomodoroClockColor: '#f97316', pomodoroFontFamily: 'inter' },
  },
};

interface ThemeContextValue {
  theme: Theme;
  themeName: ThemeName;
  setTheme: (name: ThemeName) => void;
  themes: typeof themes;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    try {
      const stored = localStorage.getItem('focus-clock-theme');
      if (stored && stored in themes) {
        return stored as ThemeName;
      }
    } catch {
      // Ignore
    }
    return 'midnight';
  });

  const theme = themes[themeName] || themes.midnight;

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;

    // Set data attribute for CSS
    root.setAttribute('data-theme', themeName);

    // Toggle dark class for Tailwind
    if (theme.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme.colors.background);
    }

    // Update CSS custom properties
    root.style.setProperty('--color-primary', theme.colors.primary);
    root.style.setProperty('--color-accent', theme.colors.accent);
    root.style.setProperty('--color-background', theme.colors.background);
    root.style.setProperty('--color-surface', theme.colors.surface);
    root.style.setProperty('--color-surface-hover', theme.colors.surfaceHover);
    root.style.setProperty('--color-text', theme.colors.text);
    root.style.setProperty('--color-text-muted', theme.colors.textMuted);
    root.style.setProperty('--color-border', theme.colors.border);

    // Apply background color directly to body
    document.body.style.backgroundColor = theme.colors.background;
    document.body.style.color = theme.colors.text;

    // Persist
    try {
      localStorage.setItem('focus-clock-theme', themeName);
    } catch {
      // Ignore
    }
  }, [themeName, theme]);

  const setTheme = (name: ThemeName) => {
    if (name in themes) {
      setThemeName(name);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeName,
        setTheme,
        themes,
        isDark: theme.isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
