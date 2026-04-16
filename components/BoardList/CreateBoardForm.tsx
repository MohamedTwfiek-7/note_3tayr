'use client';

import React, { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { UI_LIMITS } from '@/lib/constants';

interface CreateBoardFormProps {
    onSubmit: (title: string, description: string) => void;
    onCancel?: () => void;
    initialTitle?: string;
    initialDescription?: string;
    isEditing?: boolean;
}

/**
 * Form for creating or editing a board
 * Validates title is not empty and within character limits
 */
export function CreateBoardForm({
    onSubmit,
    onCancel,
    initialTitle = '',
    initialDescription = '',
    isEditing = false,
}: CreateBoardFormProps) {
    const [title, setTitle] = useState(initialTitle);
    const [description, setDescription] = useState(initialDescription);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Board title is required');
            return;
        }

        if (title.length > UI_LIMITS.maxBoardTitle) {
            setError(`Title must be ${UI_LIMITS.maxBoardTitle} characters or less`);
            return;
        }

        if (description.length > UI_LIMITS.maxBoardDescription) {
            setError(`Description must be ${UI_LIMITS.maxBoardDescription} characters or less`);
            return;
        }

        onSubmit(title.trim(), description.trim());
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                label="Board Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Case #1, Investigation A"
                maxLength={UI_LIMITS.maxBoardTitle}
                required
                error={error ? undefined : undefined}
            />

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
                    Description
                </label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add notes about this investigation board..."
                    maxLength={UI_LIMITS.maxBoardDescription}
                    rows={4}
                    className={`
            w-full px-3 py-2 border border-slate-300 rounded-md
            text-slate-900 dark:text-slate-100
            bg-white dark:bg-slate-800
            placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
            transition-colors resize-none
          `}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {description.length} / {UI_LIMITS.maxBoardDescription}
                </p>
            </div>

            {error && (
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            )}

            <div className="flex gap-2">
                <Button type="submit" variant="primary" fullWidth>
                    {isEditing ? '💾 Update' : '➕ Create'}
                </Button>
                {onCancel && (
                    <Button type="button" variant="secondary" fullWidth onClick={onCancel}>
                        ❌ Cancel
                    </Button>
                )}
            </div>
        </form>
    );
}
