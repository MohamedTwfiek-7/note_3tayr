'use client';

import React from 'react';
import { Note } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/common/Button';

interface NoteCardProps {
    note: Note;
    onEdit: (note: Note) => void;
    onDelete: (noteId: string) => void;
    isDragging?: boolean;
}

/**
 * Card component for displaying a single note/sticky note
 * Shows title, content, creation date, and action buttons
 * Styled to look like a physical sticky note with handwritten aesthetic
 */
export function NoteCard({ note, onEdit, onDelete, isDragging }: NoteCardProps) {
    const handleDelete = () => {
        if (window.confirm('Delete this note?')) {
            onDelete(note.id);
        }
    };

    return (
        <div
            className={`
        bg-yellow-50 dark:bg-yellow-900 rounded-lg shadow-md
        border-2 border-yellow-200 dark:border-yellow-700
        p-4 min-w-[200px] max-w-[300px] cursor-move
        transition-transform hover:shadow-lg
        ${isDragging ? 'opacity-50 scale-95' : ''}
      `}
        >
            {/* Title with handwritten font */}
            <h3 className="text-lg font-caveat font-bold text-slate-900 dark:text-slate-100 mb-2 line-clamp-2">
                {note.title}
            </h3>

            {/* Content */}
            <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 line-clamp-4 whitespace-pre-wrap break-words">
                {note.content}
            </p>

            {/* Metadata */}
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-3 border-t border-yellow-200 dark:border-yellow-700 pt-2">
                {formatDate(note.createdAt)}
            </div>

            {/* Action buttons */}
            <div className="flex gap-1">
                <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onEdit(note)}
                    className="flex-1 text-xs"
                    title="Edit note"
                >
                    ✏️ Edit
                </Button>
                <Button
                    variant="danger"
                    size="sm"
                    onClick={handleDelete}
                    className="text-xs"
                    title="Delete note"
                >
                    🗑️
                </Button>
            </div>
        </div>
    );
}
