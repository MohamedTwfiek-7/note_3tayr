'use client';

import React from 'react';
import Link from 'next/link';
import { Board } from '@/lib/types';
import { formatDateShort } from '@/lib/utils';
import { Button } from '@/components/common/Button';

interface BoardCardProps {
    board: Board;
    onDelete: (boardId: string) => void;
    onEdit: (board: Board) => void;
}

/**
 * Card component displaying board summary
 * Shows title, description, creation date, and action buttons
 */
export function BoardCard({ board, onDelete, onEdit }: BoardCardProps) {
    const handleDelete = () => {
        if (
            window.confirm(
                `Delete board "${board.title}"? This will also delete all ${board.notes.length} notes and ${board.connections.length} connections.`
            )
        ) {
            onDelete(board.id);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow hover:shadow-md transition-shadow p-6 border border-slate-200 dark:border-slate-700 hover:border-accent dark:hover:border-accent">
            {/* Title as link to board */}
            <Link href={`/${board.id}`}>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-2 hover:text-accent transition-colors cursor-pointer">
                    {board.title}
                </h3>
            </Link>

            {/* Description */}
            {board.description && (
                <p className="text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                    {board.description}
                </p>
            )}

            {/* Metadata */}
            <div className="flex flex-wrap gap-4 mb-4 text-sm text-slate-500 dark:text-slate-400">
                <span>📝 {board.notes.length} notes</span>
                <span>🔗 {board.connections.length} connections</span>
                <span>📅 {formatDateShort(board.createdAt)}</span>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
                <Link href={`/${board.id}`} className="flex-1">
                    <Button variant="primary" fullWidth>
                        Open
                    </Button>
                </Link>
                <Button
                    variant="secondary"
                    onClick={() => onEdit(board)}
                    title="Edit board title and description"
                >
                    ✏️ Edit
                </Button>
                <Button
                    variant="danger"
                    onClick={handleDelete}
                    title="Delete board"
                >
                    🗑️ Delete
                </Button>
            </div>
        </div>
    );
}
