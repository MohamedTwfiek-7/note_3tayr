'use client';

import React from 'react';
import { Note } from '@/lib/types';
import { Modal } from '@/components/common/Modal';
import { CreateNoteForm } from './CreateNoteForm';

interface NoteEditorProps {
    note: Note | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (noteId: string, title: string, content: string) => void;
}

/**
 * Modal component for editing an existing note
 * Wraps CreateNoteForm with pre-filled data
 */
export function NoteEditor({ note, isOpen, onClose, onSave }: NoteEditorProps) {
    const handleSubmit = (title: string, content: string) => {
        if (note) {
            onSave(note.id, title, content);
            onClose();
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Edit Note: ${note?.title || ''}`}
            size="md"
        >
            {note && (
                <CreateNoteForm
                    initialTitle={note.title}
                    initialContent={note.content}
                    onSubmit={handleSubmit}
                    onCancel={onClose}
                    isEditing
                />
            )}
        </Modal>
    );
}
