/**
 * Hook for accessing and manipulating board state
 * Provides memoized selectors and action dispatchers
 * Components use this instead of accessing context directly
 */

'use client';

import { useContext, useCallback, useMemo } from 'react';
import {
    BoardContext,
    BOARD_ACTIONS,
    boardReducer,
    type BoardAction,
} from '../BoardContext';
import { AppState, Board, Note, Position, CanvasState } from '../types';

interface UseBoardStateReturn {
    // State selectors
    state: AppState;
    boards: Board[];
    currentBoard: Board | undefined;
    currentBoardId: string | undefined;

    // Action dispatchers
    createBoard: (title: string, description: string) => void;
    updateBoard: (boardId: string, title: string, description: string) => void;
    deleteBoard: (boardId: string) => void;
    setCurrentBoard: (boardId: string) => void;

    addNote: (boardId: string, title: string, content: string) => void;
    updateNote: (boardId: string, noteId: string, title: string, content: string) => void;
    deleteNote: (boardId: string, noteId: string) => void;
    updateNotePosition: (boardId: string, noteId: string, position: Position) => void;

    addConnection: (boardId: string, sourceNoteId: string, targetNoteId: string) => void;
    deleteConnection: (boardId: string, connectionId: string) => void;

    updateCanvasState: (boardId: string, canvasState: CanvasState) => void;
    importBoard: (board: Board) => void;
}

/**
 * Hook to access board state and actions
 * Must be called within BoardProvider
 * @returns Object with state selectors and action dispatchers
 * @throws Error if used outside BoardProvider
 */
export function useBoardState(): UseBoardStateReturn {
    const context = useContext(BoardContext);

    if (!context) {
        throw new Error('useBoardState must be used within BoardProvider');
    }

    const { state, dispatch } = context;

    // Memoized state selectors
    const boards = useMemo(() => state.boards, [state.boards]);
    const currentBoardId = useMemo(() => state.currentBoardId, [state.currentBoardId]);
    const currentBoard = useMemo(
        () => state.boards.find((b) => b.id === state.currentBoardId),
        [state.boards, state.currentBoardId]
    );

    // Memoized action dispatchers
    const createBoard = useCallback(
        (title: string, description: string) => {
            dispatch({
                type: BOARD_ACTIONS.CREATE_BOARD,
                payload: { title, description },
            });
        },
        [dispatch]
    );

    const updateBoard = useCallback(
        (boardId: string, title: string, description: string) => {
            dispatch({
                type: BOARD_ACTIONS.UPDATE_BOARD,
                payload: { boardId, title, description },
            });
        },
        [dispatch]
    );

    const deleteBoard = useCallback(
        (boardId: string) => {
            dispatch({
                type: BOARD_ACTIONS.DELETE_BOARD,
                payload: { boardId },
            });
        },
        [dispatch]
    );

    const setCurrentBoard = useCallback(
        (boardId: string) => {
            dispatch({
                type: BOARD_ACTIONS.SET_CURRENT_BOARD,
                payload: { boardId },
            });
        },
        [dispatch]
    );

    const addNote = useCallback(
        (boardId: string, title: string, content: string) => {
            dispatch({
                type: BOARD_ACTIONS.ADD_NOTE,
                payload: { boardId, title, content },
            });
        },
        [dispatch]
    );

    const updateNote = useCallback(
        (boardId: string, noteId: string, title: string, content: string) => {
            dispatch({
                type: BOARD_ACTIONS.UPDATE_NOTE,
                payload: { boardId, noteId, title, content },
            });
        },
        [dispatch]
    );

    const deleteNote = useCallback(
        (boardId: string, noteId: string) => {
            dispatch({
                type: BOARD_ACTIONS.DELETE_NOTE,
                payload: { boardId, noteId },
            });
        },
        [dispatch]
    );

    const updateNotePosition = useCallback(
        (boardId: string, noteId: string, position: Position) => {
            dispatch({
                type: BOARD_ACTIONS.UPDATE_NOTE_POSITION,
                payload: { boardId, noteId, position },
            });
        },
        [dispatch]
    );

    const addConnection = useCallback(
        (boardId: string, sourceNoteId: string, targetNoteId: string) => {
            dispatch({
                type: BOARD_ACTIONS.ADD_CONNECTION,
                payload: { boardId, sourceNoteId, targetNoteId },
            });
        },
        [dispatch]
    );

    const deleteConnection = useCallback(
        (boardId: string, connectionId: string) => {
            dispatch({
                type: BOARD_ACTIONS.DELETE_CONNECTION,
                payload: { boardId, connectionId },
            });
        },
        [dispatch]
    );

    const updateCanvasState = useCallback(
        (boardId: string, canvasState: CanvasState) => {
            dispatch({
                type: BOARD_ACTIONS.UPDATE_CANVAS_STATE,
                payload: { boardId, canvasState },
            });
        },
        [dispatch]
    );

    const importBoard = useCallback(
        (board: Board) => {
            dispatch({
                type: BOARD_ACTIONS.IMPORT_BOARD,
                payload: board,
            });
        },
        [dispatch]
    );

    return {
        state,
        boards,
        currentBoard,
        currentBoardId,
        createBoard,
        updateBoard,
        deleteBoard,
        setCurrentBoard,
        addNote,
        updateNote,
        deleteNote,
        updateNotePosition,
        addConnection,
        deleteConnection,
        updateCanvasState,
        importBoard,
    };
}
