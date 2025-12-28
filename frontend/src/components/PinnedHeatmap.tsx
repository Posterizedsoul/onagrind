import { useMemo, useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useFocusData } from '../contexts/FocusDataContext';
import { useSettings } from '../contexts/SettingsContext';

type ViewMode = 'week' | 'month' | 'year';

interface PinnedHeatmapProps {
  onUnpin: () => void;
}

export default function PinnedHeatmap({ onUnpin }: PinnedHeatmapProps) {
  const { theme } = useTheme();
  const { sessions, getWeeklySeconds, getStreak, getTotalSeconds } = useFocusData();
  const { settings, updateSettings } = useSettings();
  const position = settings.heatmapPosition;

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem('pinned-heatmap-view');
    return (saved as ViewMode) || 'week';
  });

  useEffect(() => {
    localStorage.setItem('pinned-heatmap-view', viewMode);
  }, [viewMode]);

  const toLocalDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Create session map
  const sessionMap = useMemo(() => {
    const map = new Map<string, number>();
    sessions.filter(s => !s.isBreak).forEach(s => {
      const secs = s.seconds ?? (s.minutes * 60);
      map.set(s.date, (map.get(s.date) || 0) + secs);
    });
    return map;
  }, [sessions]);

  // Cell sizes based on view mode and position
  const getCellSize = () => {
    if (position === 'bottom') {
      // Larger cells for horizontal layout
      return viewMode === 'week' ? 22 : viewMode === 'month' ? 14 : 6;
    }
    // Vertical (right) layout
    return viewMode === 'week' ? 20 : viewMode === 'month' ? 14 : 8;
  };
  const cellSize = getCellSize();

  // More weeks in horizontal mode for better visual
  const getNumWeeks = () => {
    if (position === 'bottom') {
      return viewMode === 'week' ? 2 : viewMode === 'month' ? 8 : 52;
    }
    return viewMode === 'week' ? 1 : viewMode === 'month' ? 5 : 52;
  };
  const numWeeks = getNumWeeks();

  // Generate heatmap data as a grid - all views are vertical (columns = weeks, rows = days)
  const heatmapData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weeks: { date: Date; seconds: number; isFirstOfMonth: boolean }[][] = [];
    const saturday = new Date(today);
    saturday.setDate(saturday.getDate() + (6 - today.getDay()));
    const daysBack = numWeeks * 7 - 1;
    const startDate = new Date(saturday);
    startDate.setDate(startDate.getDate() - daysBack);

    let currentDate = new Date(startDate);
    for (let w = 0; w < numWeeks; w++) {
      const week: { date: Date; seconds: number; isFirstOfMonth: boolean }[] = [];
      for (let d = 0; d < 7; d++) {
        const key = toLocalDateKey(currentDate);
        const isFirstOfMonth = currentDate.getDate() === 1;
        week.push({ date: new Date(currentDate), seconds: sessionMap.get(key) || 0, isFirstOfMonth });
        currentDate.setDate(currentDate.getDate() + 1);
      }
      weeks.push(week);
    }
    return weeks;
  }, [sessionMap, numWeeks]);

  // Check if a week contains the first day of a month
  const weekHasMonthStart = (week: { date: Date; isFirstOfMonth: boolean }[]) => {
    return week.some(d => d.isFirstOfMonth);
  };

  // Get month label for a week that starts a new month
  const getMonthLabel = (week: { date: Date; isFirstOfMonth: boolean }[]) => {
    const firstOfMonth = week.find(d => d.isFirstOfMonth);
    if (firstOfMonth) {
      return firstOfMonth.date.toLocaleDateString('en-US', { month: 'short' });
    }
    return null;
  };

  const getIntensityColor = (seconds: number) => {
    const minutes = seconds / 60;
    if (minutes === 0) return `${theme.colors.border}60`;
    if (minutes < 15) return `${theme.colors.primary}50`;
    if (minutes < 30) return `${theme.colors.primary}80`;
    if (minutes < 60) return `${theme.colors.primary}B0`;
    return theme.colors.primary;
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m`;
    return '0m';
  };

  const togglePosition = () => {
    updateSettings({ heatmapPosition: position === 'right' ? 'bottom' : 'right' });
  };

  const weeklySeconds = getWeeklySeconds();
  const streak = getStreak();
  const totalSeconds = getTotalSeconds();

  // Horizontal (bottom) layout
  if (position === 'bottom') {
    return (
      <div
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 flex items-center gap-4 py-2 px-4 rounded-2xl"
        style={{
          backgroundColor: `${theme.colors.surface}ee`,
          border: `1px solid ${theme.colors.border}50`,
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onUnpin}
            className="p-2 rounded-lg transition-all hover:scale-110"
            style={{ color: theme.colors.textMuted }}
            title="Unpin"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
          <button
            onClick={togglePosition}
            className="p-2 rounded-lg transition-all hover:scale-110"
            style={{ color: theme.colors.textMuted }}
            title="Move to side"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 3H3v18h18V3z" /><path d="M15 3v18" />
            </svg>
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex gap-1 p-1 rounded-md" style={{ backgroundColor: `${theme.colors.border}30` }}>
          {(['week', 'month', 'year'] as ViewMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className="px-2 py-1 rounded text-[10px] font-medium transition-all"
              style={{
                backgroundColor: viewMode === mode ? theme.colors.accent : 'transparent',
                color: viewMode === mode ? '#fff' : theme.colors.textMuted,
              }}
            >
              {mode.charAt(0).toUpperCase()}
            </button>
          ))}
        </div>


        {/* Horizontal Heatmap grid - weeks as columns, days as rows (GitHub style) */}
        {viewMode === 'year' ? (
          (() => {
            // Find month boundaries and track which weeks start new months
            const monthWeeks: { label: string, start: number, span: number }[] = [];
            const monthBoundaryWeeks = new Set<number>(); // Track which week indices are month boundaries
            let lastMonth: number | null = null;
            let currentLabel: string | null = null;
            let currentStart = 0;

            for (let wi = 0; wi < heatmapData.length; wi++) {
              const week = heatmapData[wi];
              // Use the 4th day (Wednesday) to determine which month the week belongs to
              // This is the standard "majority rule" - if 4+ days are in a month, the week belongs to it
              const determiningDay = week[3].date;
              const month = determiningDay.getMonth();
              const label = determiningDay.toLocaleDateString('en-US', { month: 'short' });

              if (month !== lastMonth) {
                if (currentLabel !== null) {
                  monthWeeks.push({ label: currentLabel, start: currentStart, span: wi - currentStart });
                }
                if (wi > 0) {
                  monthBoundaryWeeks.add(wi); // Mark this week as a month boundary
                }
                currentLabel = label;
                currentStart = wi;
                lastMonth = month;
              }
            }
            // Push last month
            if (currentLabel !== null) {
              monthWeeks.push({ label: currentLabel, start: currentStart, span: heatmapData.length - currentStart });
            }

            return (
              <div style={{ width: '100%' }}>
                {/* Month labels row */}
                <div className="flex mb-1" style={{ minHeight: '14px' }}>
                  {monthWeeks.map(({ label, span, start }, i) => {
                    const width = cellSize * span + 2 * (span - 1);
                    return (
                      <div
                        key={label + start}
                        style={{
                          width,
                          textAlign: 'center', // Center label for better look
                          marginLeft: i > 0 ? 6 : 0,
                          paddingLeft: 0,
                          overflow: 'hidden' // Ensure no spillover
                        }}
                      >
                        {width >= 15 && (
                          <span className="text-[10px] font-medium" style={{ color: theme.colors.textMuted }}>{label}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* Heatmap grid */}
                <div className="flex overflow-x-auto scrollbar-hide gap-[2px]">
                  {heatmapData.map((week, wi) => {
                    // Add left margin if this week starts a new month (using same logic as labels)
                    const isMonthBoundary = monthBoundaryWeeks.has(wi);
                    return (
                      <div
                        key={wi}
                        className="flex flex-col gap-[2px] flex-shrink-0"
                        style={{ marginLeft: isMonthBoundary ? 4 : 0 }}
                      >
                        {week.map((day, di) => (
                          <div
                            key={di}
                            className="rounded-[2px]"
                            style={{
                              width: cellSize,
                              height: cellSize,
                              backgroundColor: getIntensityColor(day.seconds)
                            }}
                            title={`${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                          />
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()
        ) : viewMode === 'week' ? (
          // Week view: single row, 7 columns - show the CURRENT week (last in array)
          <div className="flex gap-[2px]">
            {heatmapData[heatmapData.length - 1].map((day, di) => (
              <div
                key={di}
                className="rounded-[2px]"
                style={{
                  width: cellSize,
                  height: cellSize,
                  backgroundColor: getIntensityColor(day.seconds)
                }}
                title={`${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
              />
            ))}
          </div>
        ) : (
          // Month view: weeks as columns, days as rows
          <div className="flex gap-[2px]">
            {heatmapData.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[2px] flex-shrink-0">
                {week.map((day, di) => (
                  <div
                    key={di}
                    className="rounded-[2px]"
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: getIntensityColor(day.seconds)
                    }}
                    title={`${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 ml-2">
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
              {formatTime(weeklySeconds)}
            </div>
            <div className="text-[7px]" style={{ color: theme.colors.textMuted }}>week</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
              {streak}
            </div>
            <div className="text-[7px]" style={{ color: theme.colors.textMuted }}>streak</div>
          </div>
          <div className="flex flex-col items-center">
            <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
              {formatTime(totalSeconds)}
            </div>
            <div className="text-[7px]" style={{ color: theme.colors.textMuted }}>total</div>
          </div>
        </div>
      </div>
    );
  }

  // Vertical (right) layout - original
  return (
    <div
      className="fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex-col items-center py-3 px-2 rounded-2xl hidden sm:flex"
      style={{
        backgroundColor: `${theme.colors.surface}ee`,
        border: `1px solid ${theme.colors.border}50`,
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Header with close and view toggle */}
      <div className="flex flex-col items-center gap-2 mb-3">
        <button
          onClick={onUnpin}
          className="p-2 rounded-lg transition-all hover:scale-110"
          style={{ color: theme.colors.textMuted }}
          title="Unpin"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
          </svg>
        </button>
        <button
          onClick={togglePosition}
          className="p-2 rounded-lg transition-all hover:scale-110"
          style={{ color: theme.colors.textMuted }}
          title="Move to bottom"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 3H3v18h18V3z" /><path d="M3 15h18" />
          </svg>
        </button>
      </div>

      {/* View Mode Toggle */}
      <div className="flex flex-col gap-1 mb-3 p-1 rounded-md" style={{ backgroundColor: `${theme.colors.border}30` }}>
        {(['week', 'month', 'year'] as ViewMode[]).map(mode => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            className="px-2 py-1 rounded text-[10px] font-medium transition-all"
            style={{
              backgroundColor: viewMode === mode ? theme.colors.accent : 'transparent',
              color: viewMode === mode ? '#fff' : theme.colors.textMuted,
            }}
          >
            {mode.charAt(0).toUpperCase()}
          </button>
        ))}
      </div>

      {/* Heatmap grid */}
      {viewMode === 'year' ? (
        // Year: rows of weeks with month labels
        <div
          className="flex flex-col"
          style={{ gap: '2px' }}
        >
          {heatmapData.map((week, wi) => {
            const monthLabel = getMonthLabel(week);
            const hasMonthStart = weekHasMonthStart(week);
            return (
              <div key={wi}>
                {hasMonthStart && monthLabel && (
                  <div
                    className="text-[7px] font-medium mb-1"
                    style={{ color: theme.colors.textMuted, marginTop: wi > 0 ? '4px' : 0 }}
                  >
                    {monthLabel}
                  </div>
                )}
                <div className="flex" style={{ gap: '2px' }}>
                  {week.map((day, di) => (
                    <div
                      key={di}
                      className="rounded-[2px]"
                      style={{
                        width: cellSize,
                        height: cellSize,
                        backgroundColor: getIntensityColor(day.seconds)
                      }}
                      title={`${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Week/Month: weeks as columns, days as rows
        <div
          className="flex"
          style={{ gap: '2px' }}
        >
          {heatmapData.map((week, wi) => (
            <div key={wi} className="flex flex-col" style={{ gap: '2px' }}>
              {week.map((day, di) => (
                <div
                  key={di}
                  className="rounded-[2px]"
                  style={{
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: getIntensityColor(day.seconds)
                  }}
                  title={`${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mt-3 flex flex-col items-center gap-1">
        <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
          {formatTime(weeklySeconds)}
        </div>
        <div className="text-[8px]" style={{ color: theme.colors.textMuted }}>week</div>
      </div>

      <div className="mt-2 flex flex-col items-center gap-1">
        <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
          {streak}
        </div>
        <div className="text-[8px]" style={{ color: theme.colors.textMuted }}>streak</div>
      </div>

      <div className="mt-2 flex flex-col items-center gap-1">
        <div className="text-[10px] font-semibold" style={{ color: theme.colors.text }}>
          {formatTime(totalSeconds)}
        </div>
        <div className="text-[8px]" style={{ color: theme.colors.textMuted }}>total</div>
      </div>
    </div>
  );
}
