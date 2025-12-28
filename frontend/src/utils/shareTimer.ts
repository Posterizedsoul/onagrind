/**
 * Timer Sharing Utilities
 * Encode/decode timer settings for URL-based sharing
 */

import { PomodoroSettings } from '../contexts/PomodoroContext';

interface ShareableTimerState {
    workDuration: number;
    breakDuration: number;
    longBreakDuration: number;
    sessionsUntilLongBreak: number;
}

/**
 * Encode timer settings to a URL-safe base64 string
 */
export function encodeTimerState(settings: PomodoroSettings): string {
    const state: ShareableTimerState = {
        workDuration: settings.workDuration,
        breakDuration: settings.breakDuration,
        longBreakDuration: settings.longBreakDuration,
        sessionsUntilLongBreak: settings.sessionsUntilLongBreak,
    };

    const json = JSON.stringify(state);
    // Use base64url encoding (URL-safe)
    return btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

/**
 * Decode timer settings from a URL-safe base64 string
 */
export function decodeTimerState(encoded: string): ShareableTimerState | null {
    try {
        // Restore base64 format
        let base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
        // Add padding if needed
        while (base64.length % 4) base64 += '=';

        const json = atob(base64);
        const state = JSON.parse(json) as ShareableTimerState;

        // Validate the decoded state
        if (
            typeof state.workDuration !== 'number' ||
            typeof state.breakDuration !== 'number' ||
            typeof state.longBreakDuration !== 'number' ||
            typeof state.sessionsUntilLongBreak !== 'number'
        ) {
            return null;
        }

        return state;
    } catch {
        return null;
    }
}

/**
 * Generate a shareable URL with current timer settings
 */
export function generateShareUrl(settings: PomodoroSettings): string {
    const encoded = encodeTimerState(settings);
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?timer=${encoded}`;
}

/**
 * Get timer settings from current URL if present
 */
export function getTimerFromUrl(): ShareableTimerState | null {
    const params = new URLSearchParams(window.location.search);
    const timerParam = params.get('timer');

    if (!timerParam) return null;

    return decodeTimerState(timerParam);
}

/**
 * Clear timer param from URL without page reload
 */
export function clearTimerFromUrl(): void {
    const url = new URL(window.location.href);
    url.searchParams.delete('timer');
    window.history.replaceState({}, '', url.toString());
}
