import { useEffect, useRef } from 'react';
import { useSettings, Settings as SettingsType } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';

interface SettingsProps {
  onClose: () => void;
  viewMode: 'clock' | 'pomodoro';
  customSettings?: SettingsType;
  onCustomUpdate?: (settings: Partial<SettingsType>) => void;
  readOnly?: boolean;
  layoutPosition?: 'right' | 'bottom' | 'left';
}

export default function Settings({
  onClose,
  viewMode,
  customSettings,
  onCustomUpdate,
  readOnly = false,
  layoutPosition = 'right'
}: SettingsProps) {
  const { settings: globalSettings, updateSettings: updateGlobalSettings } = useSettings();
  const { themes, themeName, setTheme, theme } = useTheme();
  const panelRef = useRef<HTMLDivElement>(null);

  // Use custom settings if provided, otherwise global
  const settings = customSettings || globalSettings;

  // Use custom update if provided, otherwise global
  const updateSettings = (updates: Partial<SettingsType>) => {
    if (readOnly) return;
    if (onCustomUpdate) {
      onCustomUpdate(updates);
    } else {
      updateGlobalSettings(updates);
    }
  };

  // Keyboard: Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Focus trap
  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Separate themes
  const darkThemes = Object.values(themes).filter(t => t.isDark);
  const lightThemes = Object.values(themes).filter(t => !t.isDark);

  return (
    <>
      {/* Backdrop - subtle, click to close */}
      <div
        className="fixed inset-0 z-40"
        style={{
          backgroundColor: 'rgba(0,0,0,0.3)',
          transition: prefersReducedMotion ? 'none' : 'opacity 0.2s ease',
        }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Side Sheet */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        tabIndex={-1}
        className={`fixed z-50 overflow-y-auto outline-none shadow-2xl scrollbar-hide ${layoutPosition === 'bottom'
          ? 'bottom-0 left-0 right-0 w-full max-w-2xl mx-auto h-[85vh] rounded-t-3xl border-t border-x'
          : layoutPosition === 'left'
            ? 'top-0 left-0 bottom-0 w-full max-w-[85vw] sm:max-w-xs border-r'
            : 'top-0 right-0 bottom-0 w-full max-w-[85vw] sm:max-w-xs border-l'
          }`}
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          animation: prefersReducedMotion
            ? 'none'
            : layoutPosition === 'bottom'
              ? 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              : layoutPosition === 'left'
                ? 'slideInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                : 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 py-4 flex items-center justify-between" style={{ backgroundColor: theme.colors.surface }}>
          <h2 className="text-sm font-medium uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
            Settings
          </h2>
          <button
            onClick={onClose}
            className="p-2 -mr-2 rounded-lg transition-colors hover:bg-white/5 focus-visible:ring-2"
            style={{ color: theme.colors.textMuted }}
            aria-label="Close settings (Escape)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="px-5 pb-8 space-y-8">
          {/* Theme */}
          <Section label="Theme">
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-wider mb-2 opacity-70" style={{ color: theme.colors.text }}>Dark</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {darkThemes.map((t) => {
                    const handleThemeClick = () => {
                      setTheme(t.name);
                      updateSettings({
                        theme: t.name,
                        fontFamily: t.presets.fontFamily,
                        clockStyle: t.presets.clockStyle,
                        clockColor: t.presets.clockColor,
                        pomodoroClockStyle: t.presets.pomodoroClockStyle,
                        pomodoroClockColor: t.presets.pomodoroClockColor,
                        pomodoroFontFamily: t.presets.pomodoroFontFamily,
                      });
                    };
                    return (
                      <button
                        key={t.name}
                        onClick={handleThemeClick}
                        className="aspect-square rounded-lg flex items-center justify-center text-base transition-all focus-visible:ring-2 relative"
                        style={{
                          backgroundColor: t.colors.background,
                          border: themeName === t.name ? `2px solid ${t.colors.primary}` : `1px solid ${t.colors.border}`,
                          transform: themeName === t.name ? 'scale(1.05)' : 'scale(1)',
                        }}
                        title={t.label}
                        aria-pressed={themeName === t.name}
                      >
                        {t.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-medium uppercase tracking-wider mb-2 opacity-70" style={{ color: theme.colors.text }}>Light</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {lightThemes.map((t) => {
                    const handleThemeClick = () => {
                      setTheme(t.name);
                      updateSettings({
                        theme: t.name,
                        fontFamily: t.presets.fontFamily,
                        clockStyle: t.presets.clockStyle,
                        clockColor: t.presets.clockColor,
                        pomodoroClockStyle: t.presets.pomodoroClockStyle,
                        pomodoroClockColor: t.presets.pomodoroClockColor,
                        pomodoroFontFamily: t.presets.pomodoroFontFamily,
                      });
                    };
                    return (
                      <button
                        key={t.name}
                        onClick={handleThemeClick}
                        className="aspect-square rounded-lg flex items-center justify-center text-base transition-all focus-visible:ring-2 relative"
                        style={{
                          backgroundColor: t.colors.background,
                          border: themeName === t.name ? `2px solid ${t.colors.primary}` : `1px solid ${t.colors.border}`,
                          transform: themeName === t.name ? 'scale(1.05)' : 'scale(1)',
                        }}
                        title={t.label}
                        aria-pressed={themeName === t.name}
                      >
                        {t.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Section>

          {/* Spotify Position */}
          <Section label="Spotify Position">
            <div className="flex gap-4 p-4 rounded-xl" style={{ backgroundColor: `${theme.colors.border}10` }}>
              {/* Left Side */}
              <div className="flex-1 space-y-2">
                <div className="text-[10px] font-medium uppercase tracking-wider opacity-50 text-center">Left</div>
                <div className="grid gap-1">
                  {[
                    { value: 'top-left', label: 'Top', icon: '↖️' },
                    { value: 'center-left', label: 'Center', icon: '⬅️' },
                    { value: 'bottom-left', label: 'Bottom', icon: '↙️' }
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => updateSettings({ spotifyPosition: opt.value as any })}
                      className="px-3 py-2 rounded-lg text-xs font-medium transition-all focus-visible:ring-2 flex items-center justify-start gap-2 border"
                      style={{
                        backgroundColor: settings.spotifyPosition === opt.value ? theme.colors.primary : theme.colors.surface,
                        borderColor: settings.spotifyPosition === opt.value ? theme.colors.primary : 'transparent',
                        color: settings.spotifyPosition === opt.value
                          ? (theme.isDark && ['cyberpunk', 'luxury', 'coffee'].includes(theme.name) ? theme.colors.surface : '#fff')
                          : theme.colors.textMuted,
                        transform: settings.spotifyPosition === opt.value ? 'scale(1.02)' : 'scale(1)',
                        boxShadow: settings.spotifyPosition === opt.value ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      <span>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Side */}
              <div className="flex-1 space-y-2">
                <div className="text-[10px] font-medium uppercase tracking-wider opacity-50 text-center">Right</div>
                <div className="grid gap-1">
                  {[
                    { value: 'top-right', label: 'Top', icon: '↗️' },
                    { value: 'center-right', label: 'Center', icon: '➡️' },
                    { value: 'bottom-right', label: 'Bottom', icon: '↘️' }
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => updateSettings({ spotifyPosition: opt.value as any })}
                      className="px-3 py-2 rounded-lg text-xs font-medium transition-all focus-visible:ring-2 flex items-center justify-end gap-2 border"
                      style={{
                        backgroundColor: settings.spotifyPosition === opt.value ? theme.colors.primary : theme.colors.surface,
                        borderColor: settings.spotifyPosition === opt.value ? theme.colors.primary : 'transparent',
                        color: settings.spotifyPosition === opt.value
                          ? (theme.isDark && ['cyberpunk', 'luxury', 'coffee'].includes(theme.name) ? theme.colors.surface : '#fff')
                          : theme.colors.textMuted,
                        flexDirection: 'row-reverse',
                        transform: settings.spotifyPosition === opt.value ? 'scale(1.02)' : 'scale(1)',
                        boxShadow: settings.spotifyPosition === opt.value ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
                      }}
                    >
                      <span>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* Clock-specific settings - only in clock mode */}
          {viewMode === 'clock' && (
            <>
              {/* Time Format */}
              <Section label="Time Format">
                <SegmentedControl
                  options={[
                    { value: false, label: '12h' },
                    { value: true, label: '24h' },
                  ]}
                  value={settings.use24Hour}
                  onChange={(v) => updateSettings({ use24Hour: v })}
                  theme={theme}
                />
              </Section>

              {/* Clock Style */}
              <Section label="Clock Style">
                <SegmentedControl
                  options={[
                    { value: 'standard', label: 'Standard' },
                    { value: 'flip', label: 'Flip' },
                    { value: 'digital', label: 'Digital' },
                  ]}
                  value={settings.clockStyle}
                  onChange={(v) => updateSettings({ clockStyle: v as typeof settings.clockStyle })}
                  theme={theme}
                />
              </Section>

              {/* Display */}
              <Section label="Display">
                <div className="space-y-3">
                  <Toggle label="Show seconds" checked={settings.showSeconds} onChange={(v) => updateSettings({ showSeconds: v })} theme={theme} />
                  <Toggle label="Show date" checked={settings.showDate} onChange={(v) => updateSettings({ showDate: v })} theme={theme} />
                  <Toggle label="Show day of week" checked={settings.showDayOfWeek} onChange={(v) => updateSettings({ showDayOfWeek: v })} theme={theme} />
                </div>
              </Section>

              {/* Clock Font */}
              <Section label="Clock Font">
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { value: 'mono', label: 'Mono' },
                    { value: 'inter', label: 'Sans' },
                    { value: 'serif', label: 'Serif' },
                    { value: 'display', label: 'Display' },
                    { value: 'geist', label: 'Geist' },
                    { value: 'fira', label: 'Fira' },
                    { value: 'ibm', label: 'IBM Plex' },
                    { value: 'source', label: 'Source' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateSettings({ fontFamily: opt.value as typeof settings.fontFamily })}
                      className="px-3 py-2 rounded-lg text-sm font-medium transition-all focus-visible:ring-2"
                      style={{
                        backgroundColor: settings.fontFamily === opt.value ? theme.colors.primary : theme.colors.surfaceHover,
                        color: settings.fontFamily === opt.value
                          ? (theme.isDark && ['cyberpunk', 'luxury', 'coffee'].includes(theme.name) ? theme.colors.surface : '#fff')
                          : theme.colors.text,
                        border: settings.fontFamily === opt.value ? 'none' : `1px solid ${theme.colors.border}`,
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Clock Color */}
              <Section label="Clock Color">
                <div className="grid grid-cols-5 gap-1.5">
                  {[
                    { value: 'default', label: 'Theme', color: theme.colors.text },
                    { value: '#ffffff', label: 'White', color: '#ffffff' },
                    { value: theme.colors.primary, label: 'Primary', color: theme.colors.primary },
                    { value: theme.colors.accent, label: 'Accent', color: theme.colors.accent },
                    { value: '#ef4444', label: 'Red', color: '#ef4444' },
                    { value: '#10b981', label: 'Green', color: '#10b981' },
                    { value: '#3b82f6', label: 'Blue', color: '#3b82f6' },
                    { value: '#f59e0b', label: 'Amber', color: '#f59e0b' },
                    { value: '#a855f7', label: 'Purple', color: '#a855f7' },
                    { value: '#ec4899', label: 'Pink', color: '#ec4899' },
                  ].map((opt, i) => (
                    <button
                      key={`${opt.value}-${i}`}
                      onClick={() => updateSettings({ clockColor: opt.value })}
                      className="aspect-square rounded-full flex items-center justify-center transition-all focus-visible:ring-2"
                      style={{
                        backgroundColor: opt.color,
                        border: settings.clockColor === opt.value ? `2px solid ${theme.colors.surface}` : 'none',
                        boxShadow: settings.clockColor === opt.value ? `0 0 0 2px ${theme.colors.text}` : 'none',
                        transform: settings.clockColor === opt.value ? 'scale(1.1)' : 'scale(1)',
                      }}
                      title={opt.label}
                      aria-pressed={settings.clockColor === opt.value}
                    >
                      {settings.clockColor === opt.value && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={((opt.value === '#ffffff' || opt.value === theme.colors.accent || opt.value === theme.colors.primary) && !theme.isDark) ? '#000' : '#fff'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Clock Size */}
              <Section label="Clock Size">
                <Slider
                  min={0}
                  max={3}
                  value={['small', 'medium', 'large', 'xlarge'].indexOf(settings.fontSize)}
                  onChange={(v) => updateSettings({ fontSize: (['small', 'medium', 'large', 'xlarge'] as const)[v] })}
                  labels={['S', 'M', 'L', 'XL']}
                  theme={theme}
                />
              </Section>
            </>
          )}

          {/* Accessibility - shared */}
          <Section label="Accessibility">
            <Toggle
              label="Reduce motion"
              checked={settings.reducedMotion || false}
              onChange={(v) => updateSettings({ reducedMotion: v })}
              theme={theme}
            />
          </Section>

          {/* Pomodoro Settings - Show only in Pomodoro mode */}
          {viewMode === 'pomodoro' && (
            <Section label="Pomodoro Timer">
              {/* Timer Scale Slider */}
              <div className="mb-6 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium" style={{ color: theme.colors.textMuted }}>Timer Size</label>
                  <span className="text-xs font-mono">{(settings.timerScale * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.05"
                  value={settings.timerScale}
                  onChange={(e) => updateSettings({ timerScale: parseFloat(e.target.value) })}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer"
                  style={{
                    backgroundColor: `${theme.colors.border}`,
                    backgroundImage: `linear-gradient(${theme.colors.primary}, ${theme.colors.primary})`,
                    backgroundSize: `${((settings.timerScale - 0.5) / 1.5) * 100}% 100%`,
                    backgroundRepeat: 'no-repeat',
                    accentColor: theme.colors.primary
                  }}
                />
              </div>

              <div className="space-y-1.5">
                {[
                  { key: 'pomodoroWorkDuration' as const, label: 'Focus', emoji: '🎯', min: 1, max: 1440, step: 5 },
                  { key: 'pomodoroBreakDuration' as const, label: 'Break', emoji: '☕', min: 1, max: 60, step: 1 },
                  { key: 'pomodoroLongBreakDuration' as const, label: 'Long Break', emoji: '🌿', min: 5, max: 120, step: 5 },
                  { key: 'pomodoroSessionsBeforeLongBreak' as const, label: 'Sessions', emoji: '🔄', min: 2, max: 20, step: 1 },
                ].map(({ key, label, emoji, min, max, step }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between py-2 px-3 rounded-lg"
                    style={{ backgroundColor: `${theme.colors.border}15` }}
                  >
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="text-xs">{emoji}</span>
                      <span className="text-xs" style={{ color: theme.colors.text }}>{label}</span>
                    </div>
                    <div className="flex items-center gap-1.5 w-24">
                      <input
                        type="number"
                        min={min}
                        max={max}
                        step={step}
                        value={settings[key]}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!isNaN(val)) {
                            updateSettings({ [key]: Math.min(max, Math.max(min, val)) })
                          }
                        }}
                        className="w-full bg-transparent text-right text-xs font-medium tabular-nums focus:outline-none p-1 rounded transition-colors"
                        style={{
                          color: theme.colors.text,
                          borderBottom: `1px solid ${theme.colors.border}`,
                        }}
                      />
                      {key !== 'pomodoroSessionsBeforeLongBreak' && (
                        <span className="text-[10px] w-5 text-right flex-shrink-0" style={{ color: theme.colors.textMuted }}>min</span>
                      )}
                      {key === 'pomodoroSessionsBeforeLongBreak' && (
                        <span className="text-[10px] w-5 text-right flex-shrink-0" style={{ color: theme.colors.textMuted }}>x</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Timer Color */}
              <div className="mt-4">
                <div className="text-xs font-medium mb-2" style={{ color: theme.colors.textMuted }}>Timer Color</div>
                <div className="grid grid-cols-6 gap-1.5">
                  {[
                    { id: 'default', value: 'default', label: 'Theme', color: theme.colors.text },
                    { id: 'white', value: '#ffffff', label: 'White', color: '#ffffff' },
                    { id: 'red', value: '#ef4444', label: 'Red', color: '#ef4444' },
                    { id: 'green', value: '#10b981', label: 'Green', color: '#10b981' },
                    { id: 'blue', value: '#3b82f6', label: 'Blue', color: '#3b82f6' },
                    { id: 'amber', value: '#f59e0b', label: 'Amber', color: '#f59e0b' },
                    { id: 'purple', value: '#8b5cf6', label: 'Purple', color: '#8b5cf6' },
                    { id: 'pink', value: '#ec4899', label: 'Pink', color: '#ec4899' },
                    { id: 'teal', value: '#14b8a6', label: 'Teal', color: '#14b8a6' },
                    { id: 'orange', value: '#f97316', label: 'Orange', color: '#f97316' },
                    { id: 'cyan', value: '#22d3ee', label: 'Cyan', color: '#22d3ee' },
                    { id: 'gold', value: '#fbbf24', label: 'Gold', color: '#fbbf24' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => updateSettings({ pomodoroClockColor: opt.value })}
                      className="aspect-square rounded-md flex items-center justify-center transition-all hover:scale-105"
                      style={{
                        backgroundColor: opt.color,
                        border: settings.pomodoroClockColor === opt.value ? `2px solid ${theme.colors.text}` : '2px solid transparent',
                        opacity: settings.pomodoroClockColor === opt.value ? 1 : 0.7,
                      }}
                      title={opt.label}
                    >
                      {settings.pomodoroClockColor === opt.value && (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={opt.value === '#ffffff' ? '#000' : '#fff'} strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Timer Style */}
              <div className="mt-4">
                <div className="text-xs font-medium mb-2" style={{ color: theme.colors.textMuted }}>Timer Style</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'minimal', label: 'Minimal', emoji: '🎯', desc: 'Clean numbers' },
                    { value: 'ring', label: 'Ring', emoji: '⭕', desc: 'With progress ring' },
                    { value: 'blocks', label: 'Blocks', emoji: '🧱', desc: 'Block countdown' },
                    { value: 'progress', label: 'Progress', emoji: '📊', desc: 'Progress bar' },
                    { value: 'flip', label: 'Flip', emoji: '📄', desc: 'Retro flip clock' },
                    { value: 'digital', label: 'Digital', emoji: '📟', desc: 'Neon digital' },
                    { value: 'zen', label: 'Orbit', emoji: '⚛️', desc: 'Quantum orbits' },
                  ].map((style) => (
                    <button
                      key={style.value}
                      onClick={() => updateSettings({ pomodoroClockStyle: style.value as any })}
                      className="flex items-center gap-2 p-2 rounded-lg transition-all hover:scale-[1.02]"
                      style={{
                        backgroundColor: settings.pomodoroClockStyle === style.value ? theme.colors.accent : `${theme.colors.border}20`,
                        color: settings.pomodoroClockStyle === style.value ? theme.colors.background : theme.colors.text,
                      }}
                    >
                      <span className="text-base">{style.emoji}</span>
                      <div className="text-left">
                        <div className="text-xs font-medium">{style.label}</div>
                        <div className="text-[10px] opacity-70">{style.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Timer Font */}
              <div className="mt-4">
                <div className="text-xs font-medium mb-2" style={{ color: theme.colors.textMuted }}>Timer Font</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { value: 'mono', label: 'Mono' },
                    { value: 'inter', label: 'Sans' },
                    { value: 'serif', label: 'Serif' },
                    { value: 'display', label: 'Display' },
                    { value: 'geist', label: 'Geist' },
                    { value: 'fira', label: 'Fira' },
                    { value: 'ibm', label: 'IBM Plex' },
                    { value: 'source', label: 'Source' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateSettings({ pomodoroFontFamily: opt.value as typeof settings.pomodoroFontFamily })}
                      className="px-3 py-2 rounded-lg text-sm font-medium transition-all focus-visible:ring-2"
                      style={{
                        backgroundColor: settings.pomodoroFontFamily === opt.value ? theme.colors.primary : theme.colors.surfaceHover,
                        color: settings.pomodoroFontFamily === opt.value
                          ? (theme.isDark && ['cyberpunk', 'luxury', 'coffee'].includes(theme.name) ? theme.colors.surface : '#fff')
                          : theme.colors.text,
                        border: settings.pomodoroFontFamily === opt.value ? 'none' : `1px solid ${theme.colors.border}`,
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </Section>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideInLeft {
            from { transform: translateX(-100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-xs font-medium uppercase tracking-wider mb-3 opacity-50">{label}</h3>
      {children}
    </section>
  );
}

function Toggle({ label, checked, onChange, theme }: { label: string; checked: boolean; onChange: (v: boolean) => void; theme: any }) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-sm" style={{ color: theme.colors.text }}>{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative w-11 h-6 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{
          backgroundColor: checked ? theme.colors.primary : theme.colors.border,
        }}
      >
        <span
          className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform"
          style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
        />
      </button>
    </label>
  );
}

function SegmentedControl<T>({ options, value, onChange, theme }: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  theme: any;
}) {
  return (
    <div className="flex p-1 rounded-lg gap-1" style={{ backgroundColor: theme.colors.surfaceHover }}>
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          onClick={() => onChange(opt.value)}
          className="flex-1 py-2 px-3 text-xs font-medium rounded-md transition-all"
          style={{
            backgroundColor: value === opt.value ? theme.colors.primary : 'transparent',
            color: value === opt.value
              ? (theme.isDark && ['cyberpunk', 'luxury', 'coffee'].includes(theme.name) ? theme.colors.surface : '#fff')
              : theme.colors.textMuted,
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Slider({ min, max, value, onChange, labels, theme }: {
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  labels: string[];
  theme: any;
}) {
  return (
    <div className="space-y-2">
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer"
        style={{
          backgroundColor: theme.colors.border,
          accentColor: theme.colors.primary,
        }}
      />
      <div className="flex justify-between">
        {labels.map((label, i) => (
          <span
            key={label}
            className="text-[10px] font-medium"
            style={{ color: value === i ? theme.colors.primary : theme.colors.textMuted }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
