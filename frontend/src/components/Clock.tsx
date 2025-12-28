import { useMemo, useEffect, useState } from 'react';
import { useTimeSync } from '../contexts/TimeSyncContext';
import { useSettings } from '../contexts/SettingsContext';
import { useTodos } from '../contexts/TodoContext';
import { useTheme } from '../contexts/ThemeContext';

const fontClasses: Record<string, string> = {
  inter: 'font-inter',
  mono: 'font-mono',
  serif: 'font-serif',
  display: 'font-display',
  system: 'font-system',
  geist: 'font-geist',
  jetbrains: 'font-jetbrains',
  fira: 'font-fira',
  ibm: 'font-ibm',
  source: 'font-source',
  space: 'font-space',
  playfair: 'font-playfair',
};

export default function Clock() {
  const { currentTime, isSynced } = useTimeSync();
  const { settings } = useSettings();
  const { focusedTodos, toggleTodo } = useTodos();
  const { theme } = useTheme();

  const formattedTime = useMemo(() => {
    let hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    let period = '';

    if (!settings.use24Hour) {
      period = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
    }

    const hoursStr = settings.use24Hour
      ? hours.toString().padStart(2, '0')
      : hours.toString();
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = seconds.toString().padStart(2, '0');

    return {
      hours: hoursStr,
      minutes: minutesStr,
      seconds: secondsStr,
      period,
    };
  }, [currentTime, settings.use24Hour]);

  const formattedDate = useMemo(() => {
    if (!settings.showDate && !settings.showDayOfWeek) return null;

    const options: Intl.DateTimeFormatOptions = {};

    if (settings.showDayOfWeek) {
      options.weekday = 'long';
    }
    if (settings.showDate) {
      options.month = 'long';
      options.day = 'numeric';
      options.year = 'numeric';
    }

    return new Intl.DateTimeFormat('en-US', options).format(currentTime);
  }, [currentTime, settings.showDate, settings.showDayOfWeek]);

  // Determine text color
  const textColor = settings.clockColor === 'default'
    ? 'var(--color-text)'
    : settings.clockColor;

  return (
    <div
      className="flex flex-col items-center justify-center gap-4"
      role="timer"
      aria-live="polite"
      aria-atomic="true"
    >
      {/* Sync indicator */}
      {!isSynced && (
        <div
          className="text-sm animate-pulse"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label="Syncing time"
        >
          Syncing...
        </div>
      )}

      {/* Clock Display */}
      {settings.clockStyle === 'flip' ? (
        <FlipClock time={formattedTime} settings={settings} theme={theme} textColor={textColor} />
      ) : settings.clockStyle === 'digital' ? (
        <DigitalClock time={formattedTime} settings={settings} theme={theme} textColor={textColor} />
      ) : (
        <StandardClock time={formattedTime} settings={settings} textColor={textColor} />
      )}

      {/* Date display */}
      {formattedDate && (
        <div
          className="text-lg md:text-xl font-light tracking-wide"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label={formattedDate}
        >
          {formattedDate}
        </div>
      )}

      {/* Focused tasks - Styled like Pomodoro Sidebar but scrollable */}
      {focusedTodos.length > 0 && (
        <div className="mt-16 w-full max-w-sm relative">
          <div className="text-xs font-medium uppercase tracking-widest mb-3 opacity-60 text-center" style={{ color: theme.colors.textMuted }}>
            Focusing On
          </div>
          <div
            className="flex flex-col gap-2 max-h-[30vh] overflow-y-auto scrollbar-hide py-2"
            style={{
              maskImage: focusedTodos.length > 4 ? 'linear-gradient(to bottom, black 85%, transparent 100%)' : undefined,
              WebkitMaskImage: focusedTodos.length > 4 ? 'linear-gradient(to bottom, black 85%, transparent 100%)' : undefined,
            }}
          >
            {focusedTodos.map(todo => (
              <div
                key={todo.id}
                className="group flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-200 hover:bg-white/5 mx-1"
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
                  className="text-sm font-medium leading-tight text-left flex-1"
                  style={{ color: theme.colors.text }}
                >
                  {todo.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}


    </div>
  );
}

function StandardClock({ time, settings, textColor }: { time: any, settings: any, textColor: string }) {
  const fontClass = fontClasses[settings.fontFamily] || 'font-mono';

  // Font size classes based on settings
  const clockSizeClass = {
    small: 'text-clock-sm',
    medium: 'text-clock-md',
    large: 'text-clock-lg',
    xlarge: 'text-clock-xl',
  }[settings.fontSize as string] || 'text-clock-lg';

  return (
    <div
      className={`${clockSizeClass} ${fontClass} font-light tracking-tight transition-colors duration-300`}
      style={{ color: textColor }}
    >
      <span className="clock-digit">{time.hours}</span>
      <span style={{ opacity: 0.5 }}>:</span>
      <span className="clock-digit">{time.minutes}</span>

      {settings.showSeconds && (
        <>
          <span style={{ opacity: 0.5 }}>:</span>
          <span className="clock-digit" style={{ opacity: 0.5 }}>
            {time.seconds}
          </span>
        </>
      )}

      {/* AM/PM indicator */}
      {!settings.use24Hour && (
        <span
          className="text-[0.25em] ml-2 font-sans font-medium align-top"
          style={{ opacity: 0.5 }}
        >
          {time.period}
        </span>
      )}
    </div>
  );
}

function FlipClock({ time, settings, theme, textColor }: { time: any, settings: any, theme: any, textColor: string }) {
  const fontClass = fontClasses[settings.fontFamily] || 'font-mono';
  const sizeMap = {
    small: {
      h: 'h-14 sm:h-16 md:h-20 lg:h-24',
      w: 'w-10 sm:w-12 md:w-16 lg:w-20',
      text: 'text-2xl sm:text-3xl md:text-4xl lg:text-5xl'
    },
    medium: {
      h: 'h-16 sm:h-20 md:h-28 lg:h-32',
      w: 'w-12 sm:w-16 md:w-24 lg:w-28',
      text: 'text-4xl sm:text-5xl md:text-6xl lg:text-7xl'
    },
    large: {
      h: 'h-20 sm:h-24 md:h-36 lg:h-48',
      w: 'w-16 sm:w-20 md:w-32 lg:w-40',
      text: 'text-5xl sm:text-6xl md:text-8xl lg:text-9xl'
    },
    xlarge: {
      h: 'h-24 sm:h-32 md:h-48 lg:h-64',
      w: 'w-20 sm:w-24 md:w-40 lg:w-56',
      text: 'text-6xl sm:text-7xl md:text-9xl lg:text-[10rem]'
    },
  };

  const size = sizeMap[settings.fontSize as keyof typeof sizeMap] || sizeMap.large;

  // We need to split digits for flip effect to look good
  const splitDigits = (str: string) => str.split('');

  return (
    <div className="flex gap-1 sm:gap-2 md:gap-4 items-center justify-center max-w-full flex-wrap sm:flex-nowrap">
      <div className="flex gap-0.5 sm:gap-1">
        {splitDigits(time.hours).map((digit, i) => (
          <FlipCard key={`h-${i}`} value={digit} size={size} theme={theme} textColor={textColor} fontClass={fontClass} />
        ))}
      </div>

      <div className={`flex flex-col gap-2 sm:gap-4 ${size.h} justify-center`}>
        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: theme.colors.textMuted }} />
        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: theme.colors.textMuted }} />
      </div>

      <div className="flex gap-0.5 sm:gap-1">
        {splitDigits(time.minutes).map((digit, i) => (
          <FlipCard key={`m-${i}`} value={digit} size={size} theme={theme} textColor={textColor} fontClass={fontClass} />
        ))}
      </div>

      {settings.showSeconds && (
        <>
          <div className={`flex flex-col gap-2 sm:gap-4 ${size.h} justify-center`}>
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: theme.colors.textMuted }} />
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: theme.colors.textMuted }} />
          </div>
          <div className="flex gap-0.5 sm:gap-1">
            {splitDigits(time.seconds).map((digit, i) => (
              <FlipCard key={`s-${i}`} value={digit} size={size} theme={theme} textColor={textColor} fontClass={fontClass} />
            ))}
          </div>
        </>
      )}

      {!settings.use24Hour && (
        <div className="self-end mb-4 text-lg sm:text-xl md:text-2xl font-bold" style={{ color: theme.colors.textMuted }}>
          {time.period}
        </div>
      )}
    </div>
  );
}

function FlipCard({ value, size, theme, textColor, fontClass }: { value: string, size: any, theme: any, textColor: string, fontClass: string }) {
  const [prevValue, setPrevValue] = useState(value);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (value !== prevValue) {
      setAnimating(true);
      const timer = setTimeout(() => {
        setPrevValue(value);
        setAnimating(false);
      }, 600); // Match animation duration
      return () => clearTimeout(timer);
    }
  }, [value, prevValue]);

  return (
    <div
      className={`relative ${size.w} ${size.h} rounded-lg bg-[#1a1a1a] flex flex-col overflow-visible perspective-1000`}
      style={{ perspective: '1000px' }}
    >
      {/* Upper Card (Current Value) - Static Background */}
      <div
        className="absolute inset-x-0 top-0 h-1/2 rounded-t-lg overflow-hidden z-10 box-border border-b border-black/20"
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.isDark ? '#000' : theme.colors.border
        }}
      >
        <span
          className={`${size.text} ${fontClass} font-bold absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 leading-none`}
          style={{ color: textColor }}
        >
          {value}
        </span>
      </div>

      {/* Lower Card (Previous Value) - Static Background used when flipping down reveals back */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 rounded-b-lg overflow-hidden z-0 box-border border-t border-black/10"
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.isDark ? '#000' : theme.colors.border
        }}
      >
        <span
          className={`${size.text} ${fontClass} font-bold absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 leading-none`}
          style={{ color: textColor }}
        >
          {prevValue}
        </span>
      </div>

      {/* Flapping Card (Top Half - Previous Value) */}
      {animating && (
        <div
          className="absolute inset-x-0 top-0 h-1/2 rounded-t-lg overflow-hidden z-20 origin-bottom animate-flip-down backface-hidden"
          style={{
            backgroundColor: theme.colors.surface,
            transformOrigin: 'bottom',
            borderBottom: '1px solid rgba(0,0,0,0.1)'
          }}
        >
          <span
            className={`${size.text} ${fontClass} font-bold absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 leading-none`}
            style={{ color: textColor }}
          >
            {prevValue}
          </span>
        </div>
      )}

      {/* Flapping Card (Bottom Half - New Value) - Revealed by top flap falling */}
      {animating && (
        <div
          className="absolute inset-x-0 bottom-0 h-1/2 rounded-b-lg overflow-hidden z-20 origin-top animate-flip-up backface-hidden"
          style={{
            backgroundColor: theme.colors.surface,
            transformOrigin: 'top',
            transform: 'rotateX(180deg)', // Start flipped up
            animation: 'flipUp 0.6s ease-in-out forwards',
            backfaceVisibility: 'hidden'
          }}
        >
          <span
            className={`${size.text} ${fontClass} font-bold absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 leading-none`}
            style={{ color: textColor }}
          >
            {value}
          </span>
        </div>
      )}

      {/* Static Split Line */}
      <div className="absolute top-1/2 left-0 right-0 h-[1px] z-30 bg-black/30 shadow-sm" />

      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .backface-hidden { backface-visibility: hidden; }
        
        @keyframes flipDown {
          0% { transform: rotateX(0deg); }
          100% { transform: rotateX(-180deg); }
        }
        
        @keyframes flipUp {
            0% { transform: rotateX(180deg); }
            100% { transform: rotateX(0deg); }
        }

        .animate-flip-down { animation: flipDown 0.6s ease-in-out forwards; }
        .animate-flip-up { animation: flipUp 0.6s ease-in-out forwards; }
      `}</style>
    </div>
  );
}

function DigitalClock({ time, settings, theme, textColor }: { time: any, settings: any, theme: any, textColor: string }) {
  const fontClass = fontClasses[settings.fontFamily] || 'font-mono';
  // Font size classes based on settings
  const clockSizeClass = {
    small: 'text-4xl sm:text-5xl md:text-[4rem] lg:text-[6rem]',
    medium: 'text-6xl sm:text-7xl md:text-[6rem] lg:text-[9rem]',
    large: 'text-7xl sm:text-8xl md:text-[8rem] lg:text-[12rem]',
    xlarge: 'text-8xl sm:text-9xl md:text-[10rem] lg:text-[15rem]',
  }[settings.fontSize as string] || 'text-8xl sm:text-9xl md:text-[10rem] lg:text-[15rem]';

  return (
    <div
      className={`${clockSizeClass} ${fontClass} font-bold tracking-widest transition-colors duration-300 flex items-center justify-center gap-2 sm:gap-4`}
      style={{
        color: textColor,
        textShadow: `0 0 20px ${textColor === 'var(--color-text)' ? theme.colors.primary : textColor}50`,
        lineHeight: 1,
      }}
    >
      <span className="clock-digit">{time.hours}</span>
      <span className="animate-pulse">:</span>
      <span className="clock-digit">{time.minutes}</span>

      {settings.showSeconds && (
        <>
          <span className="animate-pulse">:</span>
          <span className="clock-digit">
            {time.seconds}
          </span>
        </>
      )}

      {/* AM/PM indicator */}
      {!settings.use24Hour && (
        <span
          className="text-[0.25em] ml-2 font-sans font-medium"
          style={{ opacity: 0.8 }}
        >
          {time.period}
        </span>
      )}
    </div>
  );
}
