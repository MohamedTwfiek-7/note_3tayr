'use client';

import React, { useState } from 'react';
import { Note } from '@/lib/types';
import { NoteCard } from './NoteCard';
import { NoteEditor } from './NoteEditor';
import { Button } from '@/components/common/Button';
import { CreateNoteForm } from './CreateNoteForm';
import { Modal } from '@/components/common/Modal';

interface SimpleCanvasProps {
    notes: Note[];
    onAddNote: (title: string, content: string) => void;
    onUpdateNote: (noteId: string, title: string, content: string) => void;
    onDeleteNote: (noteId: string) => void;
}

/**
 * Simple canvas view for displaying notes in a grid
 * Supports create and edit operations
 * This is Phase 2-4 version; Phase 5 will add drag-and-drop with React Flow
 */
export function SimpleCanvas({
    notes,
    onAddNote,
    onUpdateNote,
    onDeleteNote,
}: SimpleCanvasProps) {
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const handleEditNote = (note: Note) => {
        setEditingNote(note);
        setIsEditorOpen(true);
    };

    const handleSaveNote = (noteId: string, title: string, content: string) => {
        onUpdateNote(noteId, title, content);
        setIsEditorOpen(false);
        setEditingNote(null);
    };

    const handleCreateNote = (title: string, content: string) => {
        onAddNote(title, content);
        setIsCreateModalOpen(false);
    };

    return (
        <div className="space-y-6">
            {/* Add note button */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                    Notes ({notes.length})
                </h2>
                <Button
                    variant="primary"
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    ➕ Add Note
                </Button>
            </div>

            {/* Notes grid */}
            {notes.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 auto-rows-max">
                    {notes.map((note) => (
                        <NoteCard
                            key={note.id}
                            note={note}
                            onEdit={handleEditNote}
                            onDelete={onDeleteNote}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="text-6xl mb-4">📝</div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                        No notes yet
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">
                        Create your first note to start organizing information
                    </p>
                    <Button
                        variant="primary"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        ➕ Create Your First Note
                    </Button>
                </div>
            )}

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
