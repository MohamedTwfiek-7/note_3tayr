/**
 * React Context for board state management
 * Provides centralized state for all boards, notes, and connections
 * Uses useReducer pattern for predictable state updates
 */

'use client';

import React, { createContext, useReducer, ReactNode, useCallback, useEffect } from 'react';
import { AppState, Board, Note, Connection, Position, CanvasState } from './types';
import { generateUUID } from './utils';
import { loadAppState, saveAppState, debouncedSaveAppState } from './storage';

/**
 * Action types for board reducer
 * Defines all possible state mutations
 */
export const BOARD_ACTIONS = {
    // Board operations
    CREATE_BOARD: 'CREATE_BOARD',
    UPDATE_BOARD: 'UPDATE_BOARD',
    DELETE_BOARD: 'DELETE_BOARD',
    SET_CURRENT_BOARD: 'SET_CURRENT_BOARD',

    // Note operations
    ADD_NOTE: 'ADD_NOTE',
    UPDATE_NOTE: 'UPDATE_NOTE',
    DELETE_NOTE: 'DELETE_NOTE',
    UPDATE_NOTE_POSITION: 'UPDATE_NOTE_POSITION',

    // Connection operations
    ADD_CONNECTION: 'ADD_CONNECTION',
    DELETE_CONNECTION: 'DELETE_CONNECTION',

    // Canvas state
    UPDATE_CANVAS_STATE: 'UPDATE_CANVAS_STATE',

    // App state
    LOAD_STATE: 'LOAD_STATE',
    IMPORT_BOARD: 'IMPORT_BOARD',
} as const;

/**
 * Union type of all action payloads
 * Used with reducer function
 */
export type BoardAction =
    | {
        type: typeof BOARD_ACTIONS.CREATE_BOARD;
        payload: { title: string; description: string };
    }
    | {
        type: typeof BOARD_ACTIONS.UPDATE_BOARD;
        payload: { boardId: string; title: string; description: string };
    }
    | { type: typeof BOARD_ACTIONS.DELETE_BOARD; payload: { boardId: string } }
    | { type: typeof BOARD_ACTIONS.SET_CURRENT_BOARD; payload: { boardId: string } }
    | {
        type: typeof BOARD_ACTIONS.ADD_NOTE;
        payload: { boardId: string; title: string; content: string };
    }
    | {
        type: typeof BOARD_ACTIONS.UPDATE_NOTE;
        payload: { boardId: string; noteId: string; title: string; content: string };
    }
    | { type: typeof BOARD_ACTIONS.DELETE_NOTE; payload: { boardId: string; noteId: string } }
    | {
        type: typeof BOARD_ACTIONS.UPDATE_NOTE_POSITION;
        payload: { boardId: string; noteId: string; position: Position };
    }
    | {
        type: typeof BOARD_ACTIONS.ADD_CONNECTION;
        payload: { boardId: string; sourceNoteId: string; targetNoteId: string };
    }
    | {
        type: typeof BOARD_ACTIONS.DELETE_CONNECTION;
        payload: { boardId: string; connectionId: string };
    }
    | {
        type: typeof BOARD_ACTIONS.UPDATE_CANVAS_STATE;
        payload: { boardId: string; canvasState: CanvasState };
    }
    | { type: typeof BOARD_ACTIONS.LOAD_STATE; payload: AppState }
    | { type: typeof BOARD_ACTIONS.IMPORT_BOARD; payload: Board };

/**
 * Board Context type
 * Exposes state and dispatch for components
 */
interface BoardContextType {
    state: AppState;
    dispatch: React.Dispatch<BoardAction>;
}

/**
 * Create context with undefined default
 * Will be provided by BoardProvider component
 */
export const BoardContext = createContext<BoardContextType | undefined>(undefined);

/**
 * Board reducer function
 * Handles all state mutations based on action type
 * @param state - Current AppState
 * @param action - Action to apply
 * @returns Updated AppState
 */
export function boardReducer(state: AppState, action: BoardAction): AppState {
    const now = new Date().toISOString();

    switch (action.type) {
        case BOARD_ACTIONS.CREATE_BOARD: {
            const newBoard: Board = {
                id: generateUUID(),
                title: action.payload.title,
                description: action.payload.description,
                notes: [],
                connections: [],
                canvasState: { zoom: 1, panX: 0, panY: 0 },
                createdAt: now,
                updatedAt: now,
            };
            return {
                ...state,
                boards: [...state.boards, newBoard],
                currentBoardId: newBoard.id,
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.UPDATE_BOARD: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            title: action.payload.title,
                            description: action.payload.description,
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.DELETE_BOARD: {
            return {
                ...state,
                boards: state.boards.filter((board) => board.id !== action.payload.boardId),
                currentBoardId:
                    state.currentBoardId === action.payload.boardId ? undefined : state.currentBoardId,
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.SET_CURRENT_BOARD: {
            return {
                ...state,
                currentBoardId: action.payload.boardId,
            };
        }

        case BOARD_ACTIONS.ADD_NOTE: {
            const newNote: Note = {
                id: generateUUID(),
                boardId: action.payload.boardId,
                title: action.payload.title,
                content: action.payload.content,
                position: { x: 100, y: 100 },
                createdAt: now,
                updatedAt: now,
            };
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? { ...board, notes: [...board.notes, newNote], updatedAt: now }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.UPDATE_NOTE: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            notes: board.notes.map((note) =>
                                note.id === action.payload.noteId
                                    ? {
                                        ...note,
                                        title: action.payload.title,
                                        content: action.payload.content,
                                        updatedAt: now,
                                    }
                                    : note
                            ),
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.DELETE_NOTE: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            notes: board.notes.filter((note) => note.id !== action.payload.noteId),
                            // Cascade delete connections
                            connections: board.connections.filter(
                                (conn) =>
                                    conn.sourceNoteId !== action.payload.noteId &&
                                    conn.targetNoteId !== action.payload.noteId
                            ),
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.UPDATE_NOTE_POSITION: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            notes: board.notes.map((note) =>
                                note.id === action.payload.noteId
                                    ? { ...note, position: action.payload.position, updatedAt: now }
                                    : note
                            ),
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.ADD_CONNECTION: {
            // Prevent duplicate connections and self-connections
            const sourceId = action.payload.sourceNoteId;
            const targetId = action.payload.targetNoteId;

            if (sourceId === targetId) {
                console.warn('Cannot create self-connection');
                return state;
            }

            return {
                ...state,
                boards: state.boards.map((board) => {
                    if (board.id !== action.payload.boardId) return board;

                    const noteIds = new Set(board.notes.map((note) => note.id));
                    if (!noteIds.has(sourceId) || !noteIds.has(targetId)) {
                        console.warn('Connection endpoint note not found in current board');
                        return board;
                    }

                    // Check for duplicate
                    const isDuplicate = board.connections.some(
                        (conn) =>
                            (conn.sourceNoteId === sourceId && conn.targetNoteId === targetId) ||
                            (conn.sourceNoteId === targetId && conn.targetNoteId === sourceId)
                    );

                    if (isDuplicate) {
                        console.warn('Connection already exists');
                        return board;
                    }

                    const newConnection: Connection = {
                        id: generateUUID(),
                        sourceNoteId: sourceId,
                        targetNoteId: targetId,
                        createdAt: now,
                    };

                    return {
                        ...board,
                        connections: [...board.connections, newConnection],
                        updatedAt: now,
                    };
                }),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.DELETE_CONNECTION: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            connections: board.connections.filter(
                                (conn) => conn.id !== action.payload.connectionId
                            ),
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.UPDATE_CANVAS_STATE: {
            return {
                ...state,
                boards: state.boards.map((board) =>
                    board.id === action.payload.boardId
                        ? {
                            ...board,
                            canvasState: action.payload.canvasState,
                            updatedAt: now,
                        }
                        : board
                ),
                lastSyncTime: now,
            };
        }

        case BOARD_ACTIONS.LOAD_STATE: {
            return action.payload;
        }

        case BOARD_ACTIONS.IMPORT_BOARD: {
            return {
                ...state,
                boards: [...state.boards, action.payload],
                currentBoardId: action.payload.id,
                lastSyncTime: now,
            };
        }

        default:
            return state;
    }
}

/**
 * Board Provider component
 * Wraps application with board state context and persistence
 * Must wrap all components that need board state access
 * @param children - React components to provide state to
 */
interface BoardProviderProps {
    children: ReactNode;
}

export function BoardProvider({ children }: BoardProviderProps) {
    // Initialize state from localStorage (client-side only)
    const [state, dispatch] = useReducer(
        boardReducer,
        typeof window !== 'undefined' ? loadAppState() : {
            appVersion: '1.0.0',
            boards: [],
            currentBoardId: undefined,
            userPreference: { theme: 'light' },
            lastSyncTime: new Date().toISOString(),
        }
    );

    // Auto-save state changes to localStorage with debounce
    useEffect(() => {
        debouncedSaveAppState(state, 500);
    }, [state]);

    // Force save on window unload
    useEffect(() => {
        const handleBeforeUnload = () => {
            saveAppState(state);
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [state]);

    const value: BoardContextType = { state, dispatch };

    return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
}
