'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useBoardState } from '@/lib/hooks/useBoardState';
import { BoardCanvas } from '@/components/Canvas/BoardCanvas';
import { CreateNoteForm } from '@/components/Canvas/CreateNoteForm';
import { NoteEditor } from '@/components/Canvas/NoteEditor';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { CanvasState, Note } from '@/lib/types';
import Link from 'next/link';

// Allow any boardId parameter
export const dynamicParams = true;
export const dynamic = 'force-dynamic';

/**
 * Board detail page with interactive canvas
 * Displays single board with draggable notes and canvas controls
 * Route: /[boardId]
 */
export default function BoardPage() {
    const params = useParams();
    const boardId = Array.isArray(params.boardId) ? params.boardId[0] : params.boardId;
    const {
        boards,
        state,
        setCurrentBoard,
        addNote,
        updateNote,
        deleteNote,
        updateNotePosition,
        updateCanvasState,
        addConnection,
        deleteConnection,
    } = useBoardState();

    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isHydrated, setIsHydrated] = useState(false);

    const board = boards.find((b) => b.id === boardId);

    // Wait for client-side hydration and localStorage to load
    // This prevents showing "not found" before data is available
    useEffect(() => {
        const checkHydration = async () => {
            // Give a tick for context to initialize with localStorage data
            await new Promise(resolve => setTimeout(resolve, 50));
            setIsHydrated(true);
        };
        checkHydration();
    }, []);

    useEffect(() => {
        if (boardId && typeof boardId === 'string') {
            setCurrentBoard(boardId);
        }
    }, [boardId, setCurrentBoard]);

    // Show loading state while hydrating or if board not found yet
    if (!isHydrated || (boards.length === 0 && !isHydrated)) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="text-6xl mb-4">⏳</div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                        Loading board...
                    </h1>
                </div>
            </div>
        );
    }

    if (!board) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="text-6xl mb-4">❌</div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
                        Board not found
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">
                        The board you're looking for doesn't exist or has been deleted.
                    </p>
                    <Link href="/">
                        <Button variant="primary">
                            ← Back to Boards
                        </Button>
                    </Link>
                </div>
            </div>
        );
    }

    const handleEditNote = (note: Note) => {
        setEditingNote(note);
        setIsEditorOpen(true);
    };

    const handleSaveNote = (noteId: string, title: string, content: string) => {
        updateNote(board.id, noteId, title, content);
        setIsEditorOpen(false);
        setEditingNote(null);
    };

    const handleCreateNote = (title: string, content: string) => {
        addNote(board.id, title, content);
        setIsCreateModalOpen(false);
    };

    const handleUpdateNotePosition = (noteId: string, x: number, y: number) => {
        updateNotePosition(board.id, noteId, { x, y });
    };

    const handleUpdateCanvasState = (canvasState: CanvasState) => {
        updateCanvasState(board.id, canvasState);
    };

    const handleAddConnection = (sourceNoteId: string, targetNoteId: string) => {
        addConnection(board.id, sourceNoteId, targetNoteId);
    };

    const handleDeleteConnection = (connectionId: string) => {
        deleteConnection(board.id, connectionId);
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900">
            {/* Header with board info */}
            <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <Link href="/">
                            <Button variant="ghost" size="sm" className="mb-2">
                                ← Back to Boards
                            </Button>
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-1">
                            {board.title}
                        </h1>
                        {board.description && (
                            <p className="text-slate-600 dark:text-slate-400">
                                {board.description}
                            </p>
                        )}
                    </div>
                    <Button
                        variant="primary"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        ➕ Add Note
                    </Button>
                </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 overflow-hidden p-4">
                <BoardCanvas
                    notes={board.notes}
                    connections={board.connections}
                    onUpdateNotePosition={handleUpdateNotePosition}
                    onUpdateCanvasState={handleUpdateCanvasState}
                    onAddConnection={handleAddConnection}
                    onDeleteConnection={handleDeleteConnection}
                    onEditNote={handleEditNote}
                    onDeleteNote={(noteId) => deleteNote(board.id, noteId)}
                    canvasState={board.canvasState}
                    boardId={board.id}
                />
            </div>

            {/* Create note modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create New Note"
            >
                <CreateNoteForm
                    onSubmit={handleCreateNote}
                    onCancel={() => setIsCreateModalOpen(false)}
                />
            </Modal>

            {/* Edit note modal */}
            <NoteEditor
                note={editingNote}
                isOpen={isEditorOpen}
                onClose={() => {
                    setIsEditorOpen(false);
                    setEditingNote(null);
                }}
                onSave={handleSaveNote}
            />
        </div>
    );
}
