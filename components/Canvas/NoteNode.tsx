'use client';

import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { Note } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/common/Button';

interface NoteNodeData {
    note: Note;
    onEdit: (note: Note) => void;
    onDelete: (noteId: string) => void;
}

/**
 * Custom React Flow node component for rendering notes
 * Displays note content in a draggable sticky-note style
 */
export function NoteNode({ data }: NodeProps<NoteNodeData>) {
    const { note, onEdit, onDelete } = data;

    const handleDelete = () => {
        if (window.confirm('Delete this note?')) {
            onDelete(note.id);
        }
    };

    return (
        <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg shadow-md border-2 border-yellow-200 dark:border-yellow-700 p-4 min-w-[200px] max-w-[280px]">
            {/* Connection handles (for future connection line feature) */}
            <Handle type="target" position={Position.Top} />
            <Handle type="source" position={Position.Bottom} />

            {/* Title */}
            <h3 className="text-lg font-caveat font-bold text-slate-900 dark:text-slate-100 mb-2 line-clamp-2 break-words">
                {note.title}
            </h3>

            {/* Content */}
            <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 line-clamp-3 whitespace-pre-wrap break-words">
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
                    ✏️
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
