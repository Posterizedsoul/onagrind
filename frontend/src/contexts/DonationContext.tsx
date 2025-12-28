import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface DonationContextValue {
    // Daily modal tracking
    hasSeenDonationModalToday: boolean;
    setHasSeenDonationModalToday: () => void;

    // Always unlocked (no monetization)
    isUnlocked: boolean;

    // Constants
    DONATION_URL: string;
}

const DONATION_URL = 'https://ko-fi.com/your-page'; // Placeholder - user should update
const LAST_SHOWN_KEY = 'clock-donation-modal-last-shown';

const DonationContext = createContext<DonationContextValue | null>(null);

// Check if modal was shown today
function wasModalShownToday(): boolean {
    try {
        const lastShown = localStorage.getItem(LAST_SHOWN_KEY);
        if (!lastShown) return false;

        const lastShownDate = new Date(parseInt(lastShown, 10));
        const today = new Date();

        return (
            lastShownDate.getFullYear() === today.getFullYear() &&
            lastShownDate.getMonth() === today.getMonth() &&
            lastShownDate.getDate() === today.getDate()
        );
    } catch {
        return false;
    }
}

export function DonationProvider({ children }: { children: ReactNode }) {
    // Track if modal has been shown today
    const [hasSeenDonationModalToday, setHasSeenState] = useState<boolean>(() => wasModalShownToday());

    // Mark modal as shown today
    const setHasSeenDonationModalToday = useCallback(() => {
        setHasSeenState(true);
        try {
            localStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
        } catch { }
    }, []);

    // Always unlocked - no monetization gating
    const isUnlocked = true;

    return (
        <DonationContext.Provider
            value={{
                hasSeenDonationModalToday,
                setHasSeenDonationModalToday,
                isUnlocked,
                DONATION_URL,
            }}
        >
            {children}
        </DonationContext.Provider>
    );
}

export function useDonation() {
    const context = useContext(DonationContext);
    if (!context) {
        throw new Error('useDonation must be used within a DonationProvider');
    }
    return context;
}
