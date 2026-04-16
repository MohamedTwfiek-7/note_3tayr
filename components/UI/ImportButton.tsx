'use client';

import React, { useRef, useState } from 'react';
import { Board } from '@/lib/types';
import { importBoardFromJSON, importBoardsFromJSON } from '@/lib/utils';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';

interface ImportButtonProps {
    onImport: (boards: Board[]) => void;
}

/**
 * Import button with file input for restoring board data
 * Supports JSON import with error handling
 */
export function ImportButton({ onImport }: ImportButtonProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState('');
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError('');

        try {
            const content = await file.text();

            // Try importing as single or multiple boards
            let importedBoards: Board[] = [];
            try {
                // First try single board
                const singleBoard = importBoardFromJSON(content);
                importedBoards = [singleBoard];
            } catch {
                // Try multiple boards
                importedBoards = importBoardsFromJSON(content);
            }

            if (importedBoards.length === 0) {
                throw new Error('No boards found in file');
            }

            onImport(importedBoards);

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to import file';
            setError(errorMsg);
            setIsErrorModalOpen(true);

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
                aria-label="Import board file"
            />

            <Button
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
                title="Import board data from JSON file"
            >
                📥 Import
            </Button>

            <Modal
                isOpen={isErrorModalOpen}
                onClose={() => setIsErrorModalOpen(false)}
                title="Import Error"
            >
                <div className="space-y-4">
                    <p className="text-slate-700 dark:text-slate-300">
                        {error}
                    </p>
                    <Button
                        variant="primary"
                        onClick={() => setIsErrorModalOpen(false)}
                        fullWidth
                    >
                        Close
                    </Button>
                </div>
            </Modal>
        </>
    );
}
