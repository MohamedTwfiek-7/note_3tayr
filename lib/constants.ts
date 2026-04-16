/**
 * Application constants: theme colors, keyboard shortcuts, UI limits
 */

/**
 * Tailwind theme colors for investigation board
 * Dark detective corkboard aesthetic
 */
export const THEME_COLORS = {
    light: {
        background: '#fafaf9', // slate-50
        surface: '#ffffff',
        surfaceAlt: '#f5f5f4', // stone-100
        text: '#1c1917', // stone-900
        textSecondary: '#78716c', // stone-600
        accent: '#dc2626', // red-600 for connections
        accentLight: '#fee2e2', // red-100
        border: '#e7e5e3', // stone-200
    },
    dark: {
        background: '#0f172a', // slate-900
        surface: '#1e293b', // slate-800
        surfaceAlt: '#334155', // slate-700
        text: '#f1f5f9', // slate-100
        textSecondary: '#cbd5e1', // slate-300
        accent: '#ef4444', // red-500 for connections
        accentLight: '#7f1d1d', // red-900
        border: '#475569', // slate-600
    },
};

/**
 * Google Fonts imports for typography
 * Handwritten font for notes aesthetic
 */
export const FONTS = {
    handwritten: 'Caveat',
    mono: 'Courier New',
};

/**
 * UI component size limits and defaults
 */
export const UI_LIMITS = {
    maxBoardTitle: 100,
    maxBoardDescription: 500,
    maxNoteTitle: 100,
    maxNoteContent: 5000,
    minCanvasZoom: 0.1,
    maxCanvasZoom: 5.0,
    defaultCanvasZoom: 1.0,
};

/**
 * Keyboard shortcuts reference
 * Used for help modal and accessibility documentation
 */
export const KEYBOARD_SHORTCUTS = {
    newBoard: 'Ctrl+N',
    newNote: 'Ctrl+J',
    search: 'Ctrl+K / Cmd+K',
    toggleTheme: 'Ctrl+Shift+D',
    zoomIn: 'Ctrl+Plus',
    zoomOut: 'Ctrl+Minus',
    zoomReset: 'Ctrl+0',
    panUp: 'ArrowUp (when focused on canvas)',
    panDown: 'ArrowDown (when focused on canvas)',
    panLeft: 'ArrowLeft (when focused on canvas)',
    panRight: 'ArrowRight (when focused on canvas)',
    editNote: 'Enter (when selected)',
    deleteNote: 'Delete (when selected)',
    close: 'Escape',
    navigate: 'Tab',
    select: 'Enter / Space',
} as const;

/**
 * Performance targets (milliseconds)
 * Used for performance monitoring and optimization
 */
export const PERFORMANCE_TARGETS = {
    noteDragResponse: 100,
    connectionCreation: 500,
    searchResponse: 1000,
    themeToggle: 200,
    canvasZoomResponse: 100,
} as const;

/**
 * LocalStorage keys
 */
export const STORAGE_KEYS = {
    appState: 'investigation_board_app_state',
    userPreference: 'investigation_board_user_preference',
} as const;

/**
 * Default values
 */
export const DEFAULTS = {
    theme: 'light' as const,
    canvasZoom: 1.0,
    canvasPanX: 0,
    canvasPanY: 0,
} as const;
