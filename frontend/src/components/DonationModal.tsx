import { useTheme } from '../contexts/ThemeContext';
import { useDonation } from '../contexts/DonationContext';

interface DonationModalProps {
    onClose: () => void;
}

export default function DonationModal({ onClose }: DonationModalProps) {
    const { theme } = useTheme();
    const { setHasSeenDonationModalToday, DONATION_URL } = useDonation();

    const handleDismiss = () => {
        setHasSeenDonationModalToday();
        onClose();
    };

    const handleDonate = () => {
        window.open(DONATION_URL, '_blank');
        setHasSeenDonationModalToday();
        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => e.target === e.currentTarget && handleDismiss()}
        >
            <div
                className="w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
                style={{
                    backgroundColor: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                    animation: 'modalSlideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
            >
                {/* Header with heart animation */}
                <div className="relative pt-8 pb-4 text-center">
                    <div
                        className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
                        style={{
                            background: `linear-gradient(135deg, ${theme.colors.primary}40, ${theme.colors.accent}40)`,
                            animation: 'pulse 2s ease-in-out infinite',
                        }}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="40"
                            height="40"
                            viewBox="0 0 24 24"
                            fill={theme.colors.primary}
                            stroke="none"
                        >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                    </div>
                    <h2
                        className="text-2xl font-bold mb-2"
                        style={{ color: theme.colors.text }}
                    >
                        Made with Love
                    </h2>
                    <p
                        className="text-sm px-6"
                        style={{ color: theme.colors.textMuted }}
                    >
                        This app is built with care and offered free of charge. Your support helps keep development going!
                    </p>
                </div>

                {/* Features preview */}
                <div className="px-6 pb-4">
                    <div
                        className="p-4 rounded-xl space-y-2"
                        style={{ backgroundColor: `${theme.colors.border}20` }}
                    >
                        <div className="flex items-center gap-2 text-sm" style={{ color: theme.colors.text }}>
                            <span
                                className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                                style={{ backgroundColor: theme.colors.primary, color: '#fff' }}
                            >
                                ✓
                            </span>
                            All premium themes unlocked
                        </div>
                        <div className="flex items-center gap-2 text-sm" style={{ color: theme.colors.text }}>
                            <span
                                className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                                style={{ backgroundColor: theme.colors.primary, color: '#fff' }}
                            >
                                ✓
                            </span>
                            Full customization options
                        </div>
                        <div className="flex items-center gap-2 text-sm" style={{ color: theme.colors.text }}>
                            <span
                                className="w-5 h-5 rounded-full flex items-center justify-center text-xs"
                                style={{ backgroundColor: theme.colors.primary, color: '#fff' }}
                            >
                                ✓
                            </span>
                            Shared room feature
                        </div>
                    </div>
                </div>

                {/* Resources - Affiliate Links */}
                <div className="px-6 pb-4">
                    <div className="text-xs font-medium uppercase tracking-wider mb-2 opacity-50" style={{ color: theme.colors.text }}>
                        Resources
                    </div>
                    <div
                        className="p-3 rounded-xl space-y-2"
                        style={{ backgroundColor: `${theme.colors.border}15` }}
                    >
                        <a
                            href="https://amzn.to/YOUR_AFFILIATE_TAG_1"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-2 rounded-lg transition-all hover:scale-[1.01]"
                            style={{ backgroundColor: `${theme.colors.border}20` }}
                        >
                            <span className="text-lg">📚</span>
                            <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate" style={{ color: theme.colors.text }}>Deep Work by Cal Newport</div>
                                <div className="text-[10px] opacity-60" style={{ color: theme.colors.textMuted }}>Focus mastery guide</div>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={theme.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                        </a>
                        <a
                            href="https://amzn.to/YOUR_AFFILIATE_TAG_2"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-2 rounded-lg transition-all hover:scale-[1.01]"
                            style={{ backgroundColor: `${theme.colors.border}20` }}
                        >
                            <span className="text-lg">⏰</span>
                            <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate" style={{ color: theme.colors.text }}>Pomodoro Timer</div>
                                <div className="text-[10px] opacity-60" style={{ color: theme.colors.textMuted }}>Physical desk timer</div>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={theme.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                        </a>
                        <a
                            href="https://amzn.to/YOUR_AFFILIATE_TAG_3"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-2 rounded-lg transition-all hover:scale-[1.01]"
                            style={{ backgroundColor: `${theme.colors.border}20` }}
                        >
                            <span className="text-lg">🎧</span>
                            <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium truncate" style={{ color: theme.colors.text }}>Noise-Canceling Headphones</div>
                                <div className="text-[10px] opacity-60" style={{ color: theme.colors.textMuted }}>Block distractions</div>
                            </div>
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={theme.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                        </a>
                    </div>
                    <div className="text-[9px] text-center mt-2 opacity-40" style={{ color: theme.colors.textMuted }}>
                        Affiliate links - purchases support development
                    </div>
                </div>

                {/* Buttons */}
                <div className="px-6 pb-6 space-y-3">
                    <button
                        onClick={handleDonate}
                        className="w-full py-4 rounded-xl font-semibold text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
                        style={{
                            background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`,
                            color: '#fff',
                            boxShadow: `0 4px 20px ${theme.colors.primary}40`,
                        }}
                    >
                        ❤️ Support Development
                    </button>
                    <button
                        onClick={handleDismiss}
                        className="w-full py-3 rounded-xl font-medium text-sm transition-colors hover:opacity-80"
                        style={{ color: theme.colors.textMuted }}
                    >
                        Maybe Later
                    </button>
                </div>
            </div>

            <style>{`
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }
      `}</style>
        </div>
    );
}
