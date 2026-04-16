'use client';

import React, { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useBoardState } from '@/lib/hooks/useBoardState';
import { SimpleCanvas } from '@/components/Canvas/SimpleCanvas';
import { Button } from '@/components/common/Button';
import Link from 'next/link';

/**
 * Board detail page
 * Displays single board with notes and allows CRUD operations
 * Route: /boards/[boardId]
 */
export default function BoardPage() {
  const params = useParams();
  const boardId = Array.isArray(params.boardId) ? params.boardId[0] : params.boardId;
  const { boards, setCurrentBoard, addNote, updateNote, deleteNote } = useBoardState();

  const board = boards.find((b) => b.id === boardId);

  useEffect(() => {
    if (boardId && typeof boardId === 'string') {
      setCurrentBoard(boardId);
    }
  }, [boardId, setCurrentBoard]);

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Board header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <Link href="/">
              <Button variant="ghost" size="sm">
                ← Back to Boards
              </Button>
            </Link>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mt-4 mb-2">
              {board.title}
            </h1>
            {board.description && (
              <p className="text-slate-600 dark:text-slate-400 text-lg">
                {board.description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Canvas with notes */}
      <SimpleCanvas
        notes={board.notes}
        onAddNote={(title, content) => addNote(board.id, title, content)}
        onUpdateNote={(noteId, title, content) => updateNote(board.id, noteId, title, content)}
        onDeleteNote={(noteId) => deleteNote(board.id, noteId)}
      />
    </div>
  );
}
