'use client';

import React, { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { UI_LIMITS } from '@/lib/constants';

interface CreateNoteFormProps {
    onSubmit: (title: string, content: string) => void;
    onCancel?: () => void;
    initialTitle?: string;
    initialContent?: string;
    isEditing?: boolean;
}

/**
 * Form for creating or editing a note
 * Validates title is not empty
 */
export function CreateNoteForm({
    onSubmit,
    onCancel,
    initialTitle = '',
    initialContent = '',
    isEditing = false,
}: CreateNoteFormProps) {
    const [title, setTitle] = useState(initialTitle);
    const [content, setContent] = useState(initialContent);
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Note title is required');
            return;
        }

        if (title.length > UI_LIMITS.maxNoteTitle) {
            setError(`Title must be ${UI_LIMITS.maxNoteTitle} characters or less`);
            return;
        }

        if (content.length > UI_LIMITS.maxNoteContent) {
            setError(`Content must be ${UI_LIMITS.maxNoteContent} characters or less`);
            return;
        }

        onSubmit(title.trim(), content.trim());
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                label="Note Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Suspect Details, Timeline"
                maxLength={UI_LIMITS.maxNoteTitle}
                required
            />

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">
                    Content
                </label>
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Add details about this note..."
                    maxLength={UI_LIMITS.maxNoteContent}
                    rows={6}
                    className={`
            w-full px-3 py-2 border border-slate-300 rounded-md
            text-slate-900 dark:text-slate-100
            bg-white dark:bg-slate-800
            placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent
            transition-colors resize-none font-mono text-sm
          `}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {content.length} / {UI_LIMITS.maxNoteContent}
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
