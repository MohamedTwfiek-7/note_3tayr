'use client';

import React, { ReactNode } from 'react';
import { useTheme } from '@/lib/hooks/useTheme';
import { Button } from '@/components/common/Button';
import Link from 'next/link';

interface BoardsLayoutProps {
    children: ReactNode;
}

export default function BoardsLayout({ children }: BoardsLayoutProps) {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="flex flex-col h-screen">
            {/* Header */}
            <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="text-2xl font-semibold text-slate-900 dark:text-slate-100 hover:text-accent transition-colors">
                            🔍 Investigation Board
                        </Link>
                    </div>
                    <nav className="flex items-center gap-2">
                        <Link href="/" className="px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors">
                            Home
                        </Link>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={toggleTheme}
                            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                            title={`Theme: ${theme} (Ctrl+Shift+D)`}
                        >
                            {theme === 'light' ? '🌙' : '☀️'}
                        </Button>
                    </nav>
                </div>
            </header>

            {/* Main content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
}
