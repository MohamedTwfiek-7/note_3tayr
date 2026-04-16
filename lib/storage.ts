/**
 * LocalStorage wrapper with error handling and debounce logic
 * Manages persistence of application state to browser LocalStorage
 */

import { AppState, UserPreference } from './types';
import { STORAGE_KEYS } from './constants';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Load complete application state from localStorage
 * Returns default empty state if storage is empty or corrupted
 * @returns AppState object with boards, preferences, etc.
 */
export function loadAppState(): AppState {
    try {
        if (typeof window === 'undefined') {
            return getDefaultAppState();
        }
        const stored = localStorage.getItem(STORAGE_KEYS.appState);
        if (!stored) {
            return getDefaultAppState();
        }
        const parsed = JSON.parse(stored) as AppState;
        return parsed;
    } catch (error) {
        console.error('Failed to load app state from localStorage:', error);
        return getDefaultAppState();
    }
}

/**
 * Load user preferences from localStorage
 * Falls back to default light theme if not found
 * @returns UserPreference object with theme setting
 */
export function loadUserPreference(): UserPreference {
    try {
        if (typeof window === 'undefined') {
            return { theme: 'light' };
        }
        const stored = localStorage.getItem(STORAGE_KEYS.userPreference);
        if (!stored) {
            return { theme: 'light' };
        }
        const parsed = JSON.parse(stored) as UserPreference;
        return parsed;
    } catch (error) {
        console.error('Failed to load user preference from localStorage:', error);
        return { theme: 'light' };
    }
}

/**
 * Save complete application state to localStorage
 * Can be called frequently - debounce is handled by caller
 * @param state - AppState to persist
 * @throws Error if localStorage is full or unavailable
 */
export function saveAppState(state: AppState): void {
    try {
        if (typeof window === 'undefined') return;
        const serialized = JSON.stringify(state);
        localStorage.setItem(STORAGE_KEYS.appState, serialized);
    } catch (error) {
        if (error instanceof DOMException && error.code === 22) {
            // QuotaExceededError
            console.error('LocalStorage quota exceeded. Cannot save app state.');
        } else {
            console.error('Failed to save app state to localStorage:', error);
        }
        throw error;
    }
}

/**
 * Save user preferences to localStorage
 * @param preference - UserPreference to persist
 */
export function saveUserPreference(preference: UserPreference): void {
    try {
        if (typeof window === 'undefined') return;
        const serialized = JSON.stringify(preference);
        localStorage.setItem(STORAGE_KEYS.userPreference, serialized);
    } catch (error) {
        console.error('Failed to save user preference to localStorage:', error);
    }
}

/**
 * Debounced save function for app state
 * Batches rapid consecutive saves into single localStorage write
 * Typical usage: call after every state update, debounce handles batching
 * @param state - AppState to save
 * @param delayMs - Debounce delay in milliseconds (default 500ms)
 */
export function debouncedSaveAppState(state: AppState, delayMs: number = 500): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
    }

    debounceTimer = setTimeout(() => {
        saveAppState(state);
        debounceTimer = null;
    }, delayMs);
}

/**
 * Cancel pending debounced save
 * Useful before app unload
 */
export function cancelDebouncedSave(): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
}

/**
 * Force immediate save (bypasses debounce)
 * Used before unload or on explicit save action
 * @param state - AppState to save immediately
 */
export function forceSaveAppState(state: AppState): void {
    if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
    }
    saveAppState(state);
}

/**
 * Clear all stored data from localStorage
 * WARNING: This is destructive and cannot be undone
 * Used only for app reset/clear
 */
export function clearAllStorage(): void {
    try {
        localStorage.removeItem(STORAGE_KEYS.appState);
        localStorage.removeItem(STORAGE_KEYS.userPreference);
    } catch (error) {
        console.error('Failed to clear localStorage:', error);
    }
}

/**
 * Get default empty application state
 * Used on first run or if storage is corrupted
 * @returns Empty AppState with no boards
 */
function getDefaultAppState(): AppState {
    return {
        appVersion: '1.0.0',
        boards: [],
        currentBoardId: undefined,
        userPreference: { theme: 'light' },
        lastSyncTime: new Date().toISOString(),
    };
}

/**
 * Check localStorage availability and capacity
 * @returns Object with available boolean and estimatedFreeSpace in bytes
 */
export function checkStorageAvailability(): { available: boolean; estimatedFreeSpace: number } {
    try {
        const test = '__storage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);

        // Rough estimate: most browsers allow 5-10MB per domain
        // Assume 10MB available
        const estimatedFreeSpace = 10 * 1024 * 1024;

        return {
            available: true,
            estimatedFreeSpace,
        };
    } catch (error) {
        return {
            available: false,
            estimatedFreeSpace: 0,
        };
    }
}
