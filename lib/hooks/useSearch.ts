/**
 * Hook for searching across all notes in all boards
 * Provides search logic with caching and performance optimization
 */

'use client';

import { useMemo, useState, useCallback } from 'react';
import { Board, Note } from '../types';
import { searchNotes } from '../utils';

interface SearchResult {
    note: Note;
    board: Board;
}

interface UseSearchReturn {
    query: string;
    setQuery: (query: string) => void;
    results: SearchResult[];
    isSearching: boolean;
    clearSearch: () => void;
}

/**
 * Hook for searching notes across all boards
 * Performs case-insensitive partial matching on title and content
 * Results are memoized to avoid unnecessary recalculations
 * @param boards - Array of all boards to search
 * @returns Search state and controls
 */
export function useSearch(boards: Board[]): UseSearchReturn {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // Memoize search results based on query and boards
    const results = useMemo(() => {
        if (!query.trim()) {
            setIsSearching(false);
            return [];
        }

        setIsSearching(true);
        const searchResults = searchNotes(boards, query);
        setIsSearching(false);

        return searchResults;
    }, [query, boards]);

    const clearSearch = useCallback(() => {
        setQuery('');
    }, []);

    return {
        query,
        setQuery,
        results,
        isSearching,
        clearSearch,
    };
}

/**
 * Advanced search hook with filters
 * Extends useSearch with additional filtering capabilities
 */
interface AdvancedSearchOptions {
    boardId?: string; // Limit search to specific board
    includeContent?: boolean; // Search in content (default true)
    includeTitles?: boolean; // Search in titles (default true)
    sortBy?: 'relevance' | 'date'; // Sort strategy
}

interface AdvancedSearchReturn extends UseSearchReturn {
    totalResults: number;
    boardsMatched: Set<string>;
}

/**
 * Advanced search with filtering and sorting
 * @param boards - Array of all boards to search
 * @param options - Search options
 * @returns Extended search state with additional metadata
 */
export function useAdvancedSearch(boards: Board[], options: AdvancedSearchOptions = {}): AdvancedSearchReturn {
    const {
        boardId,
        includeContent = true,
        includeTitles = true,
        sortBy = 'relevance',
    } = options;

    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const results = useMemo(() => {
        if (!query.trim()) {
            setIsSearching(false);
            return [];
        }

        setIsSearching(true);

        let filteredBoards = boards;
        if (boardId) {
            filteredBoards = boards.filter((b) => b.id === boardId);
        }

        let searchResults = searchNotes(filteredBoards, query).filter((result) => {
            const matchesTitle = includeTitles && result.note.title.toLowerCase().includes(query.toLowerCase());
            const matchesContent = includeContent && result.note.content.toLowerCase().includes(query.toLowerCase());

            return matchesTitle || matchesContent;
        });

        // Sort results
        if (sortBy === 'date') {
            searchResults.sort((a, b) =>
                new Date(b.note.createdAt).getTime() - new Date(a.note.createdAt).getTime()
            );
        }

        setIsSearching(false);
        return searchResults;
    }, [query, boards, boardId, includeContent, includeTitles, sortBy]);

    const clearSearch = useCallback(() => {
        setQuery('');
    }, []);

    const totalResults = results.length;
    const boardsMatched = useMemo(
        () => new Set(results.map((r) => r.board.id)),
        [results]
    );

    return {
        query,
        setQuery,
        results,
        isSearching,
        clearSearch,
        totalResults,
        boardsMatched,
    };
}
