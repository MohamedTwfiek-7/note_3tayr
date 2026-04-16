/**
 * Utility functions for export/import, UUID generation, date formatting
 */

import { Board, AppState, Note, Connection } from './types';
import { format, parseISO } from 'date-fns';

/**
 * Generate RFC4122 v4 UUID
 * Used for creating unique IDs for boards, notes, connections
 * @returns String UUID (e.g., "550e8400-e29b-41d4-a716-446655440000")
 */
export function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

/**
 * Format ISO 8601 timestamp to readable string
 * Example: "2026-04-16T14:30:00Z" → "Apr 16, 2026 2:30 PM"
 * @param isoString - ISO 8601 timestamp string
 * @returns Formatted date string
 */
export function formatDate(isoString: string): string {
    try {
        return format(parseISO(isoString), 'MMM d, yyyy h:mm a');
    } catch (error) {
        console.error('Failed to format date:', error);
        return isoString;
    }
}

/**
 * Format ISO 8601 timestamp to short date only
 * Example: "2026-04-16T14:30:00Z" → "Apr 16, 2026"
 * @param isoString - ISO 8601 timestamp string
 * @returns Formatted date string
 */
export function formatDateShort(isoString: string): string {
    try {
        return format(parseISO(isoString), 'MMM d, yyyy');
    } catch (error) {
        console.error('Failed to format short date:', error);
        return isoString;
    }
}

/**
 * Format ISO 8601 timestamp to time only
 * Example: "2026-04-16T14:30:00Z" → "2:30 PM"
 * @param isoString - ISO 8601 timestamp string
 * @returns Formatted time string
 */
export function formatTime(isoString: string): string {
    try {
        return format(parseISO(isoString), 'h:mm a');
    } catch (error) {
        console.error('Failed to format time:', error);
        return isoString;
    }
}

/**
 * Export single board as JSON file
 * Includes all notes and connections
 * @param board - Board to export
 * @returns JSON string ready for file download
 */
export function exportBoardAsJSON(board: Board): string {
    const exportData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        board,
    };
    return JSON.stringify(exportData, null, 2);
}

/**
 * Export multiple boards as JSON file
 * Includes all boards with notes and connections
 * @param boards - Array of boards to export
 * @returns JSON string ready for file download
 */
export function exportBoardsAsJSON(boards: Board[]): string {
    const exportData = {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        boardCount: boards.length,
        boards,
    };
    return JSON.stringify(exportData, null, 2);
}

/**
 * Export board as CSV file (notes only, no connections)
 * Simplified format: Board Name, Note Title, Note Content, Created Date
 * @param board - Board to export
 * @returns CSV string ready for file download
 */
export function exportBoardAsCSV(board: Board): string {
    const headers = ['Board Name', 'Note Title', 'Note Content', 'Created Date'];
    const rows = board.notes.map((note) => [
        board.title,
        escapeCSV(note.title),
        escapeCSV(note.content),
        formatDate(note.createdAt),
    ]);

    const csvLines = [headers, ...rows].map((row) => row.join(','));
    return csvLines.join('\n');
}

/**
 * Export multiple boards as CSV file
 * Simplified format: Board Name, Note Title, Note Content, Created Date
 * @param boards - Array of boards to export
 * @returns CSV string ready for file download
 */
export function exportBoardsAsCSV(boards: Board[]): string {
    const headers = ['Board Name', 'Note Title', 'Note Content', 'Created Date'];
    const rows: string[][] = [];

    boards.forEach((board) => {
        board.notes.forEach((note) => {
            rows.push([
                board.title,
                escapeCSV(note.title),
                escapeCSV(note.content),
                formatDate(note.createdAt),
            ]);
        });
    });

    const csvLines = [headers, ...rows].map((row) => row.join(','));
    return csvLines.join('\n');
}

/**
 * Import board from JSON file content
 * Validates schema and regenerates IDs
 * @param jsonContent - Raw JSON string from imported file
 * @returns Imported Board with new IDs or throws error
 */
export function importBoardFromJSON(jsonContent: string): Board {
    try {
        const parsed = JSON.parse(jsonContent);

        // Support both wrapped format (with version/exportDate) and raw board
        const board = parsed.board || parsed;

        // Validate required fields
        if (!board.title || typeof board.notes !== 'object') {
            throw new Error('Invalid board format');
        }

        // Regenerate IDs to avoid collisions
        const newBoardId = generateUUID();
        const idMap = new Map<string, string>();

        // Remap note IDs
        const newNotes: Note[] = (board.notes || []).map((note: Note) => {
            const newNoteId = generateUUID();
            idMap.set(note.id, newNoteId);
            return {
                ...note,
                id: newNoteId,
                boardId: newBoardId,
            };
        });

        // Remap connection IDs and note references
        const newConnections: Connection[] = (board.connections || []).map((conn: Connection) => {
            const newSourceId = idMap.get(conn.sourceNoteId);
            const newTargetId = idMap.get(conn.targetNoteId);

            if (!newSourceId || !newTargetId) {
                return null; // Skip connections with missing note references
            }

            return {
                ...conn,
                id: generateUUID(),
                sourceNoteId: newSourceId,
                targetNoteId: newTargetId,
            };
        }).filter(Boolean) as Connection[];

        return {
            id: newBoardId,
            title: board.title,
            description: board.description || '',
            notes: newNotes,
            connections: newConnections,
            canvasState: board.canvasState || { zoom: 1, panX: 0, panY: 0 },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
    } catch (error) {
        throw new Error(`Failed to import board: ${error instanceof Error ? error.message : String(error)}`);
    }
}

/**
 * Import multiple boards from JSON file content
 * @param jsonContent - Raw JSON string from imported file
 * @returns Array of imported Boards with new IDs or throws error
 */
export function importBoardsFromJSON(jsonContent: string): Board[] {
    try {
        const parsed = JSON.parse(jsonContent);

        // Support array format or boards array in wrapper object
        const boardsArray = Array.isArray(parsed) ? parsed : parsed.boards || [];

        if (!Array.isArray(boardsArray)) {
            throw new Error('Expected array of boards');
        }

        return boardsArray.map((board) => {
            // Reuse single board import logic
            return importBoardFromJSON(JSON.stringify(board));
        });
    } catch (error) {
        throw new Error(`Failed to import boards: ${error instanceof Error ? error.message : String(error)}`);
    }
}

/**
 * Escape CSV field values
 * Wraps in quotes and escapes internal quotes
 * @param field - String field to escape
 * @returns Escaped CSV field
 */
function escapeCSV(field: string | null | undefined): string {
    if (!field) return '""';
    const escaped = String(field).replace(/"/g, '""');
    return `"${escaped}"`;
}

/**
 * Search for notes across all boards by title or content
 * Case-insensitive partial matching
 * @param boards - Array of boards to search
 * @param query - Search query string
 * @returns Array of matched notes with board context
 */
export function searchNotes(
    boards: Board[],
    query: string
): Array<{ note: Note; board: Board }> {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase();
    const results: Array<{ note: Note; board: Board }> = [];

    boards.forEach((board) => {
        board.notes.forEach((note) => {
            if (
                note.title.toLowerCase().includes(lowerQuery) ||
                note.content.toLowerCase().includes(lowerQuery)
            ) {
                results.push({ note, board });
            }
        });
    });

    return results;
}

/**
 * Get text snippet from note content
 * Truncates to specified length and adds ellipsis
 * @param content - Full note content
 * @param maxLength - Maximum length (default 100)
 * @returns Truncated snippet with ellipsis if needed
 */
export function getContentSnippet(content: string, maxLength: number = 100): string {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
}

/**
 * Highlight search query in text for display
 * Used in search results to show matching text
 * @param text - Text to highlight in
 * @param query - Query string to find and wrap
 * @returns HTML string with <mark> tags around matches (basic, no XSS protection - use cautiously)
 */
export function highlightSearchMatch(text: string, query: string): string {
    if (!query) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}
