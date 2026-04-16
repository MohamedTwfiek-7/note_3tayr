'use client';

import React, { useState } from 'react';
import { Board } from '@/lib/types';
import { exportBoardAsJSON, exportBoardAsCSV, exportBoardsAsJSON, exportBoardsAsCSV } from '@/lib/utils';
import { Button } from '@/components/common/Button';

interface ExportButtonProps {
    boards: Board | Board[];
    fileName?: string;
}

/**
 * Export button with dropdown for JSON and CSV formats
 * Allows downloading board data for backup
 */
export function ExportButton({ boards, fileName = 'investigation-board' }: ExportButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    const handleExportJSON = () => {
        const boardsArray = Array.isArray(boards) ? boards : [boards];
        const data = boardsArray.length === 1 ? exportBoardAsJSON(boardsArray[0]) : exportBoardsAsJSON(boardsArray);
        downloadFile(data, `${fileName}-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
        setIsOpen(false);
    };

    const handleExportCSV = () => {
        const boardsArray = Array.isArray(boards) ? boards : [boards];
        const data = boardsArray.length === 1 ? exportBoardAsCSV(boardsArray[0]) : exportBoardsAsCSV(boardsArray);
        downloadFile(data, `${fileName}-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
        setIsOpen(false);
    };

    return (
        <div className="relative inline-block">
            <Button
                variant="secondary"
                onClick={() => setIsOpen(!isOpen)}
                title="Export board data"
            >
                📤 Export
            </Button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 z-50">
                    <button
                        onClick={handleExportJSON}
                        className="block w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 first:rounded-t-lg transition-colors"
                    >
                        📋 Export as JSON (full backup)
                    </button>
                    <button
                        onClick={handleExportCSV}
                        className="block w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 last:rounded-b-lg transition-colors"
                    >
                        📊 Export as CSV (notes only)
                    </button>
                </div>
            )}
        </div>
    );
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string) {
    const element = document.createElement('a');
    element.setAttribute('href', `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}
