import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useTheme } from '../contexts/ThemeContext';
import { usePomodoro } from '../contexts/PomodoroContext';
import { generateShareUrl } from '../utils/shareTimer';

interface ShareTimerModalProps {
    onClose: () => void;
}

export default function ShareTimerModal({ onClose }: ShareTimerModalProps) {
    const { theme } = useTheme();
    const { settings } = usePomodoro();
    const [copied, setCopied] = useState(false);

    const shareUrl = generateShareUrl(settings);

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = shareUrl;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 z-[60]"
                style={{
                    backgroundColor: 'rgba(0,0,0,0.7)',
                    backdropFilter: 'blur(12px)',
                }}
                onClick={onClose}
            />

            {/* Modal */}
            <div
                role="dialog"
                aria-modal="true"
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-sm px-4"
            >
                <div
                    className="rounded-2xl overflow-hidden"
                    style={{
                        backgroundColor: theme.colors.surface,
                        border: `1px solid ${theme.colors.border}`,
                        boxShadow: `0 25px 80px -20px rgba(0, 0, 0, 0.5)`,
                    }}
                >
                    {/* Header */}
                    <div className="relative px-6 pt-5 pb-3">
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
                            style={{
                                backgroundColor: `${theme.colors.border}30`,
                                color: theme.colors.textMuted,
                            }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                            </svg>
                        </button>

                        <h2
                            className="text-lg font-semibold"
                            style={{ color: theme.colors.text }}
                        >
                            Share Timer
                        </h2>
                        <p
                            className="text-sm mt-1"
                            style={{ color: theme.colors.textMuted }}
                        >
                            Share your Pomodoro settings with others
                        </p>
                    </div>

                    {/* QR Code */}
                    <div className="flex justify-center py-6">
                        <div
                            className="p-4 rounded-xl"
                            style={{ backgroundColor: '#ffffff' }}
                        >
                            <QRCodeSVG
                                value={shareUrl}
                                size={180}
                                level="M"
                                includeMargin={false}
                            />
                        </div>
                    </div>

                    {/* Settings Summary */}
                    <div
                        className="mx-6 mb-4 p-3 rounded-lg text-sm"
                        style={{ backgroundColor: `${theme.colors.border}20` }}
                    >
                        <div className="grid grid-cols-2 gap-2" style={{ color: theme.colors.textMuted }}>
                            <span>🎯 Focus: <strong style={{ color: theme.colors.text }}>{settings.workDuration} min</strong></span>
                            <span>☕ Break: <strong style={{ color: theme.colors.text }}>{settings.breakDuration} min</strong></span>
                            <span>🌿 Long: <strong style={{ color: theme.colors.text }}>{settings.longBreakDuration} min</strong></span>
                            <span>🔄 Sessions: <strong style={{ color: theme.colors.text }}>{settings.sessionsUntilLongBreak}</strong></span>
                        </div>
                    </div>

                    {/* Copy Link Button */}
                    <div className="px-6 pb-6">
                        <button
                            onClick={handleCopyLink}
                            className="w-full py-3 rounded-xl font-medium transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                            style={{
                                backgroundColor: copied ? '#22c55e' : theme.colors.primary,
                                color: '#fff',
                                boxShadow: `0 4px 20px ${copied ? '#22c55e' : theme.colors.primary}40`,
                            }}
                        >
                            {copied ? '✓ Link Copied!' : 'Copy Share Link'}
                        </button>

                        {/* URL Preview */}
                        <div
                            className="mt-3 px-3 py-2 rounded-lg text-xs font-mono truncate"
                            style={{
                                backgroundColor: `${theme.colors.border}15`,
                                color: theme.colors.textMuted,
                            }}
                        >
                            {shareUrl}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
