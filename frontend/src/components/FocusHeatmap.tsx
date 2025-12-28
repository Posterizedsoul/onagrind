import { useMemo, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useFocusData } from '../contexts/FocusDataContext';

interface FocusHeatmapProps {
  onClose: () => void;
  onPin?: () => void;
}

type ViewMode = 'week' | 'month' | 'year';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function FocusHeatmap({ onClose, onPin }: FocusHeatmapProps) {
  const { theme } = useTheme();
  const { 
    sessions, 
    getWeeklySeconds, 
    getStreak, 
    getBestDay,
    getTotalSeconds,
    exportData,
    importData,
    clearHistory,
  } = useFocusData();

  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const toLocalDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Create session lookup map
  const sessionMap = useMemo(() => {
    const map = new Map<string, number>();
    sessions.filter(s => !s.isBreak).forEach(s => {
      const key = s.date;
      const secs = s.seconds ?? (s.minutes * 60);
      map.set(key, (map.get(key) || 0) + secs);
    });
    return map;
  }, [sessions]);

  // Generate year data organized by months
  const yearData = useMemo(() => {
    const months: { month: number; year: number; days: { date: Date; seconds: number }[][] }[] = [];
    const today = new Date();
    
    for (let i = 11; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthNum = monthDate.getMonth();
      const yearNum = monthDate.getFullYear();
      
      const firstDay = new Date(yearNum, monthNum, 1);
      const lastDay = new Date(yearNum, monthNum + 1, 0);
      
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - startDate.getDay());
      
      const weeks: { date: Date; seconds: number }[][] = [];
      let currentDate = new Date(startDate);
      
      while (currentDate <= lastDay || currentDate.getDay() !== 0) {
        const week: { date: Date; seconds: number }[] = [];
        for (let d = 0; d < 7; d++) {
          const key = toLocalDateKey(currentDate);
          const isInMonth = currentDate.getMonth() === monthNum;
          week.push({
            date: new Date(currentDate),
            seconds: isInMonth ? (sessionMap.get(key) || 0) : -1,
          });
          currentDate.setDate(currentDate.getDate() + 1);
        }
        weeks.push(week);
        if (currentDate > lastDay && currentDate.getDay() === 0) break;
      }
      
      months.push({ month: monthNum, year: yearNum, days: weeks });
    }
    
    return months;
  }, [sessionMap]);

  // Generate week/month heatmap data
  const heatmapData = useMemo(() => {
    if (viewMode === 'year') return [];
    
    const weeks: { date: Date; seconds: number }[][] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (viewMode === 'week') {
      // Single week: Sunday to Saturday of current week
      const dayOfWeek = today.getDay();
      const sunday = new Date(today);
      sunday.setDate(sunday.getDate() - dayOfWeek);
      
      const week: { date: Date; seconds: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(sunday);
        date.setDate(date.getDate() + d);
        const key = toLocalDateKey(date);
        week.push({
          date,
          seconds: sessionMap.get(key) || 0,
        });
      }
      weeks.push(week);
    } else {
      // Month view: ~5 weeks ending on Saturday
      const saturday = new Date(today);
      saturday.setDate(saturday.getDate() + (6 - today.getDay()));
      
      const startDate = new Date(saturday);
      startDate.setDate(startDate.getDate() - 34); // 5 weeks back
      
      let currentDate = new Date(startDate);
      
      for (let w = 0; w < 5; w++) {
        const week: { date: Date; seconds: number }[] = [];
        for (let d = 0; d < 7; d++) {
          const key = toLocalDateKey(currentDate);
          week.push({
            date: new Date(currentDate),
            seconds: sessionMap.get(key) || 0,
          });
          currentDate.setDate(currentDate.getDate() + 1);
        }
        weeks.push(week);
      }
    }
    
    return weeks;
  }, [sessionMap, viewMode]);

  const getIntensityColor = (seconds: number) => {
    if (seconds < 0) return 'transparent';
    const minutes = seconds / 60;
    if (minutes === 0) return `${theme.colors.border}60`;
    if (minutes < 30) return theme.colors.primary + '50';
    if (minutes < 60) return theme.colors.primary + '80';
    if (minutes < 120) return theme.colors.primary + 'B0';
    return theme.colors.primary;
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    if (hours > 0) {
      if (minutes === 0) return `${hours}h`;
      return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
      if (secs === 0) return `${minutes}m`;
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const stats = useMemo(() => ({
    weeklySeconds: getWeeklySeconds(),
    streak: getStreak(),
    bestDay: getBestDay(),
    totalSessions: sessions.length,
    totalSeconds: getTotalSeconds(),
  }), [sessions, getWeeklySeconds, getStreak, getBestDay, getTotalSeconds]);

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        importData(event.target?.result as string);
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClear = () => {
    if (confirm('Clear all focus history? This cannot be undone.')) {
      clearHistory();
    }
  };

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const cellSize = viewMode === 'year' ? 8 : viewMode === 'month' ? 16 : 28;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[calc(100%-2rem)] sm:w-full rounded-2xl overflow-hidden shadow-2xl"
        style={{ 
          backgroundColor: theme.colors.surface,
          border: `1px solid ${theme.colors.border}`,
          animation: prefersReducedMotion ? 'none' : 'modalPop 0.15s ease',
          maxWidth: viewMode === 'year' ? '580px' : '500px',
          maxHeight: '85vh',
        }}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
        tabIndex={0}
      >
        {/* Header */}
        <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
          <span className="text-sm font-medium" style={{ color: theme.colors.text }}>Focus Activity</span>
          <div className="flex items-center gap-1">
            {onPin && (
              <button onClick={onPin} className="p-1.5 rounded-lg hover:bg-white/10" style={{ color: theme.colors.textMuted }} title="Pin">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
              </button>
            )}
            <button onClick={handleExport} className="p-1.5 rounded-lg hover:bg-white/10" style={{ color: theme.colors.textMuted }} title="Export">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
            </button>
            <button onClick={handleImport} className="p-1.5 rounded-lg hover:bg-white/10" style={{ color: theme.colors.textMuted }} title="Import">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
            </button>
            <button onClick={handleClear} className="p-1.5 rounded-lg hover:bg-red-500/20" style={{ color: theme.colors.textMuted }} title="Clear">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10" style={{ color: theme.colors.textMuted }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4" style={{ borderBottom: `1px solid ${theme.colors.border}` }}>
          <div className="text-center">
            <div className="text-base sm:text-lg font-semibold" style={{ color: theme.colors.text }}>{formatTime(stats.weeklySeconds)}</div>
            <div className="text-[10px]" style={{ color: theme.colors.textMuted }}>This week</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold" style={{ color: theme.colors.text }}>{stats.streak}</div>
            <div className="text-[10px]" style={{ color: theme.colors.textMuted }}>Streak</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold" style={{ color: theme.colors.text }}>{stats.totalSessions}</div>
            <div className="text-[10px]" style={{ color: theme.colors.textMuted }}>Sessions</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold" style={{ color: theme.colors.text }}>{formatTime(stats.totalSeconds)}</div>
            <div className="text-[10px]" style={{ color: theme.colors.textMuted }}>Total</div>
          </div>
        </div>

        {/* View toggle */}
        <div className="px-4 pt-4">
          <div className="p-1 rounded-lg flex" style={{ backgroundColor: `${theme.colors.border}30` }}>
            {(['week', 'month', 'year'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className="flex-1 py-1.5 text-xs font-medium rounded-md transition-all"
                style={{ 
                  backgroundColor: viewMode === mode ? theme.colors.surface : 'transparent',
                  color: viewMode === mode ? theme.colors.text : theme.colors.textMuted,
                }}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap */}
        <div className="p-4 overflow-auto" style={{ maxHeight: viewMode === 'year' ? '55vh' : 'auto' }}>
          {viewMode === 'year' ? (
            <div className="grid grid-cols-6 gap-3">
              {yearData.map((monthData, idx) => (
                <div key={idx}>
                  <div className="text-[9px] font-medium mb-1.5" style={{ color: theme.colors.textMuted }}>
                    {MONTH_NAMES[monthData.month]}
                  </div>
                  <div className="flex flex-col gap-[1px]">
                    {monthData.days.map((week, wi) => (
                      <div key={wi} className="flex gap-[1px]">
                        {week.map((day, di) => (
                          <div
                            key={di}
                            className="rounded-[1px]"
                            style={{ width: cellSize, height: cellSize, backgroundColor: getIntensityColor(day.seconds) }}
                            title={day.seconds >= 0 ? `${day.date.toLocaleDateString()}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}` : ''}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === 'week' ? (
            /* Week view - horizontal single row */
            <div className="flex flex-col items-center gap-2">
              <div className="flex gap-1">
                {dayLabels.map((label, i) => (
                  <div 
                    key={i} 
                    className="text-[10px] font-medium flex items-center justify-center" 
                    style={{ width: cellSize, color: theme.colors.textMuted }}
                  >
                    {label}
                  </div>
                ))}
              </div>
              <div className="flex gap-1">
                {heatmapData[0]?.map((day, di) => (
                  <div
                    key={di}
                    className="rounded-md"
                    style={{ width: cellSize, height: cellSize, backgroundColor: getIntensityColor(day.seconds) }}
                    title={`${day.date.toLocaleDateString()}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Month view - grid with clear day labels */
            <div className="flex gap-2 justify-center">
              <div className="flex flex-col" style={{ gap: '3px' }}>
                {dayLabels.map((label, i) => (
                  <div key={i} className="text-[11px] font-medium flex items-center justify-end pr-1" style={{ width: 20, height: cellSize, color: theme.colors.textMuted }}>
                    {label}
                  </div>
                ))}
              </div>
              <div className="flex" style={{ gap: '3px' }}>
                {heatmapData.map((week, wi) => (
                  <div key={wi} className="flex flex-col" style={{ gap: '3px' }}>
                    {week.map((day, di) => (
                      <div
                        key={di}
                        className="rounded-sm"
                        style={{ width: cellSize, height: cellSize, backgroundColor: getIntensityColor(day.seconds) }}
                        title={`${day.date.toLocaleDateString()}: ${day.seconds > 0 ? formatTime(day.seconds) : 'No activity'}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="flex items-center justify-end gap-1 mt-4">
            <span className="text-[10px] mr-1" style={{ color: theme.colors.textMuted }}>Less</span>
            {[0, 30, 60, 120, 180].map((mins, i) => (
              <div key={i} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getIntensityColor(mins * 60 + 1) }} />
            ))}
            <span className="text-[10px] ml-1" style={{ color: theme.colors.textMuted }}>More</span>
          </div>
        </div>

        {stats.bestDay && (
          <div className="px-4 pb-4 text-center">
            <span className="text-xs" style={{ color: theme.colors.textMuted }}>
              Best: {new Date(stats.bestDay.date).toLocaleDateString()} ({formatTime(stats.bestDay.seconds)})
            </span>
          </div>
        )}

        <style>{`
          @keyframes modalPop {
            from { opacity: 0; transform: translate(-50%, -50%) scale(0.95); }
            to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          }
        `}</style>
      </div>
    </>
  );
}
