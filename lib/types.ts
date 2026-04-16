/**
 * Core TypeScript types for Investigation Board application
 * Defines data models for boards, notes, connections, and UI state
 */

/**
 * Position object for notes on canvas
 * @property x - Horizontal position in pixels
 * @property y - Vertical position in pixels
 */
export interface Position {
    x: number;
    y: number;
}

/**
 * Canvas state: zoom level and pan coordinates
 * @property zoom - Zoom level (0.1 to 5.0, default 1.0)
 * @property panX - Horizontal pan offset in pixels
 * @property panY - Vertical pan offset in pixels
 */
export interface CanvasState {
    zoom: number;
    panX: number;
    panY: number;
}

/**
 * Single note/sticky note on investigation board
 * @property id - Unique identifier (UUID)
 * @property boardId - Reference to parent board
 * @property title - Note title/heading
 * @property content - Note body text
 * @property position - Canvas position
 * @property createdAt - ISO 8601 creation timestamp
 * @property updatedAt - ISO 8601 last update timestamp
 */
export interface Note {
    id: string;
    boardId: string;
    title: string;
    content: string;
    position: Position;
    createdAt: string; // ISO 8601
    updatedAt: string; // ISO 8601
}

/**
 * Visual connection between two notes (red line)
 * Supports cross-board connections
 * @property id - Unique identifier (UUID)
 * @property sourceNoteId - ID of note where line starts
 * @property targetNoteId - ID of note where line ends
 * @property createdAt - ISO 8601 timestamp
 */
export interface Connection {
    id: string;
    sourceNoteId: string;
    targetNoteId: string;
    createdAt: string; // ISO 8601
}

/**
 * Investigation board containing notes and connections
 * @property id - Unique identifier (UUID)
 * @property title - Board title (e.g., "Case #1")
 * @property description - Board description/notes
 * @property notes - Array of notes on this board
 * @property connections - Array of connections (may reference cross-board notes)
 * @property canvasState - Current zoom/pan state
 * @property createdAt - ISO 8601 creation timestamp
 * @property updatedAt - ISO 8601 last update timestamp
 */
export interface Board {
    id: string;
    title: string;
    description: string;
    notes: Note[];
    connections: Connection[];
    canvasState: CanvasState;
    createdAt: string; // ISO 8601
    updatedAt: string; // ISO 8601
}

/**
 * User preferences stored in localStorage
 * @property theme - Current theme ('light' or 'dark')
 */
export interface UserPreference {
    theme: 'light' | 'dark';
}

/**
 * Complete application state
 * All data persisted to localStorage under single key
 * @property appVersion - Version for migration logic
 * @property boards - All investigation boards
 * @property currentBoardId - Currently active board (optional)
 * @property userPreference - User theme and UI preferences
 * @property lastSyncTime - ISO 8601 last save timestamp
 */
export interface AppState {
    appVersion: string;
    boards: Board[];
    currentBoardId?: string;
    userPreference: UserPreference;
    lastSyncTime: string; // ISO 8601
}

/**
 * React Flow Node format for canvas rendering
 * Converted from Note interface for React Flow library
 */
export interface CanvasNode {
    id: string;
    data: { label: string; note: Note };
    position: Position;
    draggable: boolean;
}

/**
 * React Flow Edge format for connections
 * Converted from Connection interface for React Flow library
 */
export interface CanvasEdge {
    id: string;
    source: string;
    target: string;
    style?: {
        stroke?: string;
        [key: string]: any;
    };
}
