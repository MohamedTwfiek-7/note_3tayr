/**
 * Hook for managing theme state
 * Handles dark/light theme toggling with localStorage persistence
 * Applies dark class to document element for Tailwind dark: mode
 */

'use client';

import { useContext, useCallback, useEffect, useState } from 'react';
import { BoardContext } from '../BoardContext';
import { loadUserPreference, saveUserPreference } from '../storage';
import { UserPreference } from '../types';

interface UseThemeReturn {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    setTheme: (theme: 'light' | 'dark') => void;
}

/**
 * Hook to manage theme state
 * Persists theme preference to localStorage
 * Applies/removes 'dark' class on document root for Tailwind
 * @returns Object with theme state and toggle function
 */
export function useTheme(): UseThemeReturn {
    const context = useContext(BoardContext);
    const [theme, setThemeState] = useState<'light' | 'dark'>('light');
    const [mounted, setMounted] = useState(false);

    // Load theme from localStorage on mount
    useEffect(() => {
        const preference = loadUserPreference();
        setThemeState(preference.theme);
        applyTheme(preference.theme);
        setMounted(true);
    }, []);

    // Apply theme to document
    const applyTheme = useCallback((newTheme: 'light' | 'dark') => {
        if (typeof document === 'undefined') return;

        if (newTheme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        // Also update meta theme-color for mobile browsers
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', newTheme === 'dark' ? '#1e293b' : '#ffffff');
        }
    }, []);

    const setTheme = useCallback((newTheme: 'light' | 'dark') => {
        setThemeState(newTheme);
        applyTheme(newTheme);
        const preference: UserPreference = { theme: newTheme };
        saveUserPreference(preference);
    }, [applyTheme]);

    const toggleTheme = useCallback(() => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
    }, [theme, setTheme]);

    // Return empty state during SSR to avoid hydration mismatch
    if (!mounted) {
        return {
            theme: 'light',
            toggleTheme: () => { },
            setTheme: () => { },
        };
    }

    return {
        theme,
        toggleTheme,
        setTheme,
    };
}
