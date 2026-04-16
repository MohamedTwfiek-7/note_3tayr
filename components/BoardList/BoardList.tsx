'use client';

import React, { useState } from 'react';
import { useBoardState } from '@/lib/hooks/useBoardState';
import { Board } from '@/lib/types';
import { BoardCard } from './BoardCard';
import { CreateBoardForm } from './CreateBoardForm';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { ExportButton } from '@/components/UI/ExportButton';
import { ImportButton } from '@/components/UI/ImportButton';

/**
 * BoardList component displays all investigation boards
 * Handles create, edit, delete, export, and import operations
 * Shows empty state when no boards exist
 */
export function BoardList() {
    const { boards, createBoard, updateBoard, deleteBoard, importBoard } = useBoardState();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingBoard, setEditingBoard] = useState<Board | null>(null);

    const handleCreateSubmit = (title: string, description: string) => {
        createBoard(title, description);
        setIsCreateModalOpen(false);
    };

    const handleEditSubmit = (title: string, description: string) => {
        if (editingBoard) {
            updateBoard(editingBoard.id, title, description);
            setIsEditModalOpen(false);
            setEditingBoard(null);
        }
    };

    const handleEditClick = (board: Board) => {
        setEditingBoard(board);
        setIsEditModalOpen(true);
    };

    const handleDeleteBoard = (boardId: string) => {
        deleteBoard(boardId);
    };

    const handleImport = (importedBoards: Board[]) => {
        importedBoards.forEach((board) => {
            importBoard(board);
        });
    };

    return (
        <div className="space-y-8">
            {/* Header with create button and export/import */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
                        Investigation Boards
                    </h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">
                        Organize your investigations with visual corkboards
                    </p>
                </div>
                <div className="flex gap-2">
                    <ExportButton boards={boards} fileName="investigation-boards" />
                    <ImportButton onImport={handleImport} />
                    <Button
                        variant="primary"
                        size="lg"
                        onClick={() => setIsCreateModalOpen(true)}
                    >
                        ➕ New Board
                    </Button>
                </div>
            </div>

            {/* Boards grid */}
            <div suppressHydrationWarning>
                {boards.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {boards.map((board) => (
                            <BoardCard
                                key={board.id}
                                board={board}
                                onEdit={handleEditClick}
                                onDelete={handleDeleteBoard}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="text-6xl mb-4">📋</div>
                        <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100 mb-2">
                            No boards yet
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-md">
                            Create your first investigation board to get started. Start with a title and description,
                            then add notes and connections.
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={() => setIsCreateModalOpen(true)}
                            >
                                ➕ Create Your First Board
                            </Button>
                            <ImportButton onImport={handleImport} />
                        </div>
                    </div>
                )}
            </div>

            {/* Create board modal */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Create New Investigation Board"
            >
                <CreateBoardForm
                    onSubmit={handleCreateSubmit}
                    onCancel={() => setIsCreateModalOpen(false)}
                />
            </Modal>

            {/* Edit board modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setEditingBoard(null);
                }}
                title="Edit Investigation Board"
            >
                {editingBoard && (
                    <CreateBoardForm
                        initialTitle={editingBoard.title}
                        initialDescription={editingBoard.description}
                        onSubmit={handleEditSubmit}
                        onCancel={() => {
                            setIsEditModalOpen(false);
                            setEditingBoard(null);
                        }}
                        isEditing
                    />
                )}
            </Modal>
        </div>
    );
}
