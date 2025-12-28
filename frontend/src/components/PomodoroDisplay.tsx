import { useMemo, useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { Settings } from '../contexts/SettingsContext';

// Font classes mapping - must use full class names for Tailwind JIT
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

interface PomodoroDisplayProps {
    timeLeft: number;
    totalTime: number;
    settings: Settings;
    currentSession?: number; // Added prop
}

export default function PomodoroDisplay({ timeLeft, totalTime, settings, currentSession = 0 }: PomodoroDisplayProps) {
    const { theme } = useTheme();
    const progress = Math.max(0, Math.min(1, 1 - timeLeft / totalTime));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Get font class from settings
    const fontClass = fontClasses[settings.pomodoroFontFamily] || 'font-mono';

    // Format time
    const displayTime = useMemo(() => {
        const totalSeconds = Math.ceil(timeLeft / 1000);
        // RoomView sends MS, so we convert to seconds for display logic.

        const mins = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;

        if (mins >= 60) {
            const hours = Math.floor(mins / 60);
            const m = mins % 60;
            return `${hours}:${m.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        return `${mins.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, [timeLeft]);

    // Color logic
    const timerColor = settings.pomodoroClockColor === 'default' ? theme.colors.primary : settings.pomodoroClockColor;

    // Style: Ring
    if (settings.pomodoroClockStyle === 'ring') {
        const size = 280;
        const strokeWidth = 8;
        const radius = (size - strokeWidth) / 2;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference * (1 - progress);

        return (
            <div
                className="relative flex items-center justify-center transform origin-center transition-transform duration-300"
                style={{
                    transform: `scale(${settings.timerScale})`,
                    width: 'clamp(220px, 45vw, 340px)',
                    aspectRatio: '1'
                }}
            >
                <svg
                    viewBox={`0 0 ${size} ${size}`}
                    className="absolute inset-0 w-full h-full"
                    style={{ transform: 'rotate(-90deg)' }}
                >
                    {/* Background ring */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={`${theme.colors.border}25`}
                        strokeWidth={strokeWidth - 2}
                    />
                    {/* Animated glow ring */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={timerColor}
                        strokeWidth={strokeWidth + 8}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        style={{
                            opacity: 0.15,
                            filter: `blur(8px)`,
                            transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 1s linear',
                        }}
                    />
                    {/* Progress ring */}
                    <circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={timerColor}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        style={{
                            filter: `drop-shadow(0 0 8px ${timerColor}60)`,
                            transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 1s linear',
                        }}
                    />
                </svg>
                <div
                    className={`tabular-nums font-light text-center ${fontClass}`}
                    style={{
                        color: settings.pomodoroClockColor === 'default' ? theme.colors.text : settings.pomodoroClockColor,
                        fontSize: 'clamp(40px, 11vw, 80px)', // Font size already scales with clamp, but could be safer to leave as is if parent scales?
                        // Wait, I am scaling the parent div now. So this clamp will scale ON TOP of the scale transform.
                        // This might be too exponential.
                        // Actually, let's just make the whole component scale via transform. It's cleaner.
                        textShadow: settings.pomodoroClockColor !== 'default' ? `0 0 20px ${settings.pomodoroClockColor}30` : 'none',
                    }}
                >
                    {displayTime}
                </div>
            </div>
        );
    }

    // Style: Blocks
    if (settings.pomodoroClockStyle === 'blocks') {
        return (
            <div
                className="flex flex-col items-center gap-6 origin-center transition-transform duration-300"
                style={{ transform: `scale(${settings.timerScale})` }}
            >
                <div
                    className={`tabular-nums font-extralight ${fontClass}`}
                    style={{
                        color: settings.pomodoroClockColor === 'default' ? theme.colors.text : settings.pomodoroClockColor,
                        fontSize: 'clamp(48px, 12vw, 120px)',
                        textShadow: settings.pomodoroClockColor !== 'default' ? `0 0 30px ${settings.pomodoroClockColor}40` : 'none',
                    }}
                >
                    {displayTime}
                </div>
                <div className="flex gap-1 flex-wrap justify-center max-w-md">
                    {Array.from({ length: 20 }, (_, i) => {
                        const segmentProgress = i / 20;
                        const isActive = segmentProgress < progress;
                        return (
                            <div
                                key={i}
                                className="w-5 h-5 rounded-sm transition-all duration-300"
                                style={{
                                    backgroundColor: isActive ? timerColor : `${theme.colors.border}30`,
                                    opacity: isActive ? 1 : 0.4,
                                    transform: isActive ? 'scale(1.05)' : 'scale(1)',
                                    boxShadow: isActive ? `0 0 8px ${timerColor}50` : 'none',
                                }}
                            />
                        );
                    })}
                </div>
            </div>
        );
    }

    // Style: Digital (Neon)
    if (settings.pomodoroClockStyle === 'digital') {
        return (
            <div
                className="flex flex-col items-center gap-4 origin-center transition-transform duration-300"
                style={{ transform: `scale(${settings.timerScale})` }}
            >
                <div
                    className={`flex items-center justify-center gap-2 sm:gap-4 ${fontClass} font-bold tracking-widest tabular-nums leading-none transition-colors duration-300`}
                    style={{
                        color: timerColor,
                        textShadow: `0 0 20px ${timerColor}60, 0 0 40px ${timerColor}30`,
                        fontSize: 'clamp(50px, 15vw, 150px)',
                    }}
                >
                    {/* Parse Display Time MM:SS */}
                    {displayTime.split('').map((char, i) => (
                        <span key={i} className={char === ':' ? 'animate-pulse opacity-50' : ''}>
                            {char}
                        </span>
                    ))}
                </div>
                <div
                    className="w-full max-w-xs h-1 rounded-full overflow-hidden"
                    style={{
                        backgroundColor: `${timerColor}20`,
                        boxShadow: `0 0 10px ${timerColor}20`,
                    }}
                >
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${progress * 100}%`,
                            backgroundColor: timerColor,
                            boxShadow: `0 0 15px ${timerColor}80`,
                            transition: prefersReducedMotion ? 'none' : 'width 1s linear',
                        }}
                    />
                </div>
            </div>
        );
    }

    // Style: Flip
    if (settings.pomodoroClockStyle === 'flip') {
        const parts = displayTime.split(':');
        const renderGroup = (str: string, label: string) => (
            <div className="flex gap-1 sm:gap-2">
                {str.split('').map((digit, i) => (
                    <FlipCard
                        key={`${label}-${i}`}
                        value={digit}
                        theme={theme}
                        textColor={timerColor === theme.colors.primary ? theme.colors.text : timerColor}
                        fontFamily={settings.pomodoroFontFamily}
                    />
                ))}
            </div>
        );

        return (
            <div
                className="flex items-center gap-2 sm:gap-4 origin-center transition-transform duration-300"
                style={{ transform: `scale(${settings.timerScale})` }}
            >
                {parts.map((part, i) => (
                    <div key={i} className="flex items-center gap-2 sm:gap-4">
                        {renderGroup(part, `p${i}`)}
                        {i < parts.length - 1 && (
                            <div className="flex flex-col gap-2 opacity-50">
                                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: timerColor }} />
                                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" style={{ backgroundColor: timerColor }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    }

    // Style: Zen (Quantum/Orbital Re-design)
    if (settings.pomodoroClockStyle === 'zen') {
        // Increased viewBox size to allow rings to expand OUTWARD without getting cut off
        const size = 1000;
        const center = size / 2;
        // Base radius for the main ring. 
        // Reduced to 260px to ensure expanding orbits fit safely within the 1000px ViewBox without clipping UI elements.
        const radius = 260;

        return (
            <div className="relative flex items-center justify-center" style={{ width: '100%', height: '100%', aspectRatio: '1' }}>
                <svg
                    viewBox={`0 0 ${size} ${size}`}
                    className="absolute inset-0 w-full h-full"
                >
                    <defs>
                        <filter id="glow">
                            <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Base Orbit - Static track */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke={timerColor}
                        strokeWidth="2"
                        opacity="0.2"
                    />

                    {/* Progress Arc */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="none"
                        stroke={timerColor}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * radius}
                        strokeDashoffset={2 * Math.PI * radius * (1 - progress)}
                        style={{
                            transition: 'stroke-dashoffset 1s linear',
                            filter: 'url(#glow)'
                        }}
                        transform={`rotate(-90 ${center} ${center})`}
                    />

                    {/* Solar System: Concentric Orbits (Expanding Outward) */}
                    {Array.from({ length: (currentSession % 8) + 1 }).map((_, i) => {
                        // Start OUTSIDE the base radius and step outwards
                        const orbitRadius = radius + 30 + (i * 22);
                        const duration = 25 + i * 8;
                        // Pseudo-random direction for organic feel
                        const isClockwise = ((i * 13) + 7) % 2 === 0;

                        // Generate well-distributed offsets using golden ratio for natural scatter
                        // Golden angle (137.5°) ensures planets are visually scattered around orbits
                        const goldenAngle = 137.508; // degrees
                        const offsetDegrees = (i * goldenAngle) % 360;
                        // Convert to time offset: if 360° = full duration, then offsetDegrees/360 * duration
                        const randomOffset = -(offsetDegrees / 360) * duration;

                        const animationStyle = {
                            transformOrigin: 'center',
                            animation: prefersReducedMotion
                                ? 'none'
                                : `spin${isClockwise ? '' : '-reverse'} ${duration}s linear infinite`,
                            animationDelay: `${randomOffset}s`
                        };

                        return (
                            <g key={i}>
                                {/* Orbit Track - Animating with Planet for "Marching Ants" effect */}
                                <g style={animationStyle}>
                                    <circle
                                        cx={center}
                                        cy={center}
                                        r={orbitRadius}
                                        fill="none"
                                        stroke={timerColor}
                                        strokeWidth="1.5"
                                        opacity="0.3"
                                        strokeDasharray="4 6"
                                    />
                                </g>

                                {/* Rotating Planet */}
                                <g style={animationStyle}>
                                    <circle
                                        cx={center}
                                        cy={center - orbitRadius}
                                        r={6}
                                        fill={timerColor}
                                        style={{ filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.4))' }}
                                    />
                                </g>
                            </g>
                        );
                    })}

                    {/* Outer Decorative Ring */}
                    <g style={{
                        transformOrigin: 'center',
                        animation: prefersReducedMotion ? 'none' : 'spin-reverse 180s linear infinite'
                    }}>
                        <circle
                            cx={center}
                            cy={center}
                            r={radius + 220} // Far out ring
                            fill="none"
                            stroke={timerColor}
                            strokeWidth="1"
                            opacity="0.05"
                            strokeDasharray="20 40"
                        />
                    </g>

                </svg>

                {/* Central Time */}
                <div
                    className={`relative z-10 tabular-nums font-light tracking-wider text-center ${fontClass}`}
                    style={{
                        color: timerColor,
                        fontSize: `calc(2.25rem * ${settings.timerScale})`,
                        textShadow: `0 0 20px ${timerColor}40`,
                    }}
                >
                    {displayTime}
                </div>

                <style>{`
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                    @keyframes spin-reverse { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
                `}</style>
            </div>
        );
    }

    // Style: Progress
    if (settings.pomodoroClockStyle === 'progress') {
        return (
            <div
                className="flex flex-col items-center gap-8 w-full max-w-lg origin-center transition-transform duration-300"
                style={{ transform: `scale(${settings.timerScale})` }}
            >
                <div
                    className={`tabular-nums font-extralight ${fontClass}`}
                    style={{
                        color: settings.pomodoroClockColor === 'default' ? theme.colors.text : settings.pomodoroClockColor,
                        fontSize: 'clamp(48px, 12vw, 100px)',
                        textShadow: settings.pomodoroClockColor !== 'default' ? `0 0 30px ${settings.pomodoroClockColor}40` : 'none',
                    }}
                >
                    {displayTime}
                </div>
                <div
                    className="w-full h-4 rounded-full overflow-hidden"
                    style={{ backgroundColor: `${theme.colors.border}30` }}
                >
                    <div
                        className="h-full rounded-full relative overflow-hidden"
                        style={{
                            width: `${progress * 100}%`,
                            backgroundColor: timerColor,
                            boxShadow: `0 0 20px ${timerColor}60`,
                            transition: prefersReducedMotion ? 'none' : 'width 1s linear',
                        }}
                    >
                        <div
                            className="absolute inset-0"
                            style={{
                                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                                animation: prefersReducedMotion ? 'none' : 'shimmer 2s infinite',
                            }}
                        />
                    </div>
                </div>
                <span className="text-sm" style={{ color: theme.colors.textMuted }}>
                    {Math.round(progress * 100)}% complete
                </span>
                <style>{`
                    @keyframes shimmer {
                        0% { transform: translateX(-100%); }
                        100% { transform: translateX(100%); }
                    }
                `}</style>
            </div>
        );
    }

    // Style: Minimal (default fallback)
    return (
        <div
            className="flex flex-col items-center origin-center transition-transform duration-300"
            style={{ transform: `scale(${settings.timerScale})` }}
        >
            <div
                className={`tabular-nums font-extralight font-${settings.pomodoroFontFamily}`}
                style={{
                    color: settings.pomodoroClockColor === 'default' ? theme.colors.text : settings.pomodoroClockColor,
                    fontFeatureSettings: '"tnum"',
                    fontSize: 'clamp(60px, 15vw, 160px)',
                    lineHeight: 1,
                    letterSpacing: '-0.02em',
                    textShadow: settings.pomodoroClockColor !== 'default' ? `0 0 30px ${settings.pomodoroClockColor}40` : 'none',
                }}
            >
                {displayTime}
            </div>

            <div
                className="w-full max-w-md h-1.5 rounded-full mt-10 overflow-hidden"
                style={{ backgroundColor: `${theme.colors.border}40` }}
            >
                <div
                    className="h-full rounded-full"
                    style={{
                        width: `${progress * 100}%`,
                        backgroundColor: timerColor,
                        boxShadow: `0 0 20px ${timerColor}50`,
                        transition: prefersReducedMotion ? 'none' : 'width 1s linear',
                    }}
                />
            </div>
        </div>
    );
}

function FlipCard({ value, theme, textColor, fontFamily }: { value: string, theme: any, textColor: string, fontFamily: string }) {
    const [prevValue, setPrevValue] = useState(value);
    const [animating, setAnimating] = useState(false);

    // Use fontClasses mapping for proper Tailwind JIT support
    const fontClass = fontClasses[fontFamily] || 'font-mono';

    useEffect(() => {
        if (value !== prevValue) {
            setAnimating(true);
            const timer = setTimeout(() => {
                setPrevValue(value);
                setAnimating(false);
            }, 600);
            return () => clearTimeout(timer);
        }
    }, [value, prevValue]);

    return (
        <div
            className="relative w-12 h-16 sm:w-20 sm:h-28 rounded-lg bg-[#222] flex flex-col overflow-visible perspective-1000 shadow-xl"
            style={{
                perspective: '1000px',
                backgroundColor: theme.isDark ? '#1a1a1a' : '#f0f0f0',
                boxShadow: theme.isDark ? '0 10px 30px rgba(0,0,0,0.5)' : '0 10px 30px rgba(0,0,0,0.1)'
            }}
        >
            {/* Top Half Static */}
            <div
                className="absolute inset-x-0 top-0 h-1/2 rounded-t-lg overflow-hidden z-10 border-b border-black/10 dark:border-white/5"
                style={{ backgroundColor: theme.isDark ? '#222' : '#fff' }}
            >
                <span
                    className={`absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 leading-none text-4xl sm:text-7xl font-bold ${fontClass}`}
                    style={{ color: textColor }}
                >
                    {value}
                </span>
            </div>

            {/* Bottom Half Static */}
            <div
                className="absolute inset-x-0 bottom-0 h-1/2 rounded-b-lg overflow-hidden z-0"
                style={{ backgroundColor: theme.isDark ? '#222' : '#fff' }}
            >
                <span
                    className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 leading-none text-4xl sm:text-7xl font-bold ${fontClass}`}
                    style={{ color: textColor }}
                >
                    {prevValue}
                </span>
            </div>

            {/* Flip Down (Top) */}
            {animating && (
                <div
                    className="absolute inset-x-0 top-0 h-1/2 rounded-t-lg overflow-hidden z-20 origin-bottom animate-flip-down backface-hidden border-b border-black/10"
                    style={{ backgroundColor: theme.isDark ? '#222' : '#fff' }}
                >
                    <span
                        className={`absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 leading-none text-4xl sm:text-7xl font-bold ${fontClass}`}
                        style={{ color: textColor }}
                    >
                        {prevValue}
                    </span>
                </div>
            )}

            {/* Flip Up (Bottom) */}
            {animating && (
                <div
                    className="absolute inset-x-0 bottom-0 h-1/2 rounded-b-lg overflow-hidden z-20 origin-top animate-flip-up backface-hidden"
                    style={{ backgroundColor: theme.isDark ? '#222' : '#fff' }}
                >
                    <span
                        className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 leading-none text-4xl sm:text-7xl font-bold ${fontClass}`}
                        style={{ color: textColor }}
                    >
                        {value}
                    </span>
                </div>
            )}

            {/* Split Line */}
            <div className="absolute top-1/2 left-0 right-0 h-[1px] z-30 bg-black/10 dark:bg-white/10" />

            <style>{`
                .perspective-1000 { perspective: 1000px; }
                .backface-hidden { backface-visibility: hidden; }
                .animate-flip-down { animation: flipDown 0.6s ease-in-out forwards; }
                .animate-flip-up { animation: flipUp 0.6s ease-in-out forwards; }
                
                @keyframes flipDown {
                    0% { transform: rotateX(0deg); }
                    100% { transform: rotateX(-180deg); }
                }
                @keyframes flipUp {
                    0% { transform: rotateX(180deg); }
                    100% { transform: rotateX(0deg); }
                }
            `}</style>
        </div>
    );
}
