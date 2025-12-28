import { useEffect, useRef, useState } from 'react';

interface PomodoroRingProps {
  /** Progress from 0 to 1 */
  progress: number;
  /** Whether the timer is actively running */
  isRunning: boolean;
  /** Whether the timer is paused */
  isPaused: boolean;
  /** Ring color */
  color: string;
  /** Ring size in pixels */
  size?: number;
  /** Ring stroke width */
  strokeWidth?: number;
  /** Whether to use reduced motion */
  reducedMotion?: boolean;
}

/**
 * A calm, meditative progress ring for the Pomodoro timer.
 * 
 * Design principles:
 * - Slow, smooth transitions using easing curves
 * - Subtle radial glow that expands and contracts like breathing
 * - Progress fills gradually without ticking or sharp motion
 * - Pauses gracefully without jumps
 * - Completes with a quiet visual state change (soft pulse)
 * - Respects reduced-motion preferences
 * - Can be fully disabled for maximum focus
 */
export default function PomodoroRing({
  progress,
  isRunning,
  isPaused,
  color,
  size = 280,
  strokeWidth = 4,
  reducedMotion = false,
}: PomodoroRingProps) {
  const ringRef = useRef<SVGCircleElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [isComplete, setIsComplete] = useState(false);

  // Ring geometry
  const center = size / 2;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  // Detect completion
  useEffect(() => {
    if (progress >= 1 && !isComplete) {
      setIsComplete(true);
      // Reset after animation
      const timer = setTimeout(() => setIsComplete(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [progress, isComplete]);

  // Breathing glow animation - extremely subtle
  const breathingStyle = reducedMotion
    ? {}
    : {
        animation: isRunning
          ? 'breathe 6s ease-in-out infinite'
          : isPaused
          ? 'none'
          : 'none',
      };

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Ambient glow layer - very subtle */}
      {!reducedMotion && (
        <div
          ref={glowRef}
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, ${color}20 0%, transparent 60%)`,
            transform: 'scale(1.2)',
            opacity: isRunning ? 0.6 : 0.3,
            transition: 'opacity 1s ease-out',
            ...breathingStyle,
          }}
          aria-hidden="true"
        />
      )}

      {/* SVG Ring */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
        role="progressbar"
        aria-valuenow={Math.round(progress * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Pomodoro progress"
      >
        {/* Background track - very subtle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="opacity-10"
        />

        {/* Progress ring */}
        <circle
          ref={ringRef}
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            // Smooth, calm transition - no ticking feel
            transition: reducedMotion
              ? 'stroke-dashoffset 0.5s linear'
              : 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
            // Subtle opacity change when paused
            opacity: isPaused ? 0.6 : 1,
          }}
        />

        {/* Completion pulse ring */}
        {isComplete && !reducedMotion && (
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth / 2}
            className="animate-[ping_1.5s_ease-out_forwards]"
            style={{ opacity: 0.3 }}
          />
        )}
      </svg>

      {/* Subtle gradient overlay for depth */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.03) 0%, transparent 50%)`,
        }}
        aria-hidden="true"
      />

      {/* Soft inner shadow for depth */}
      <div
        className="absolute inset-4 rounded-full pointer-events-none"
        style={{
          boxShadow: 'inset 0 2px 20px rgba(0,0,0,0.2)',
        }}
        aria-hidden="true"
      />
    </div>
  );
}
