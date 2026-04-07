'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Search,
  FileText,
  Folder,
  Database,
  Clock,
  Star,
  Command,
  ArrowRight,
} from 'lucide-react';
import type { Page } from '@/types';

interface QuickSwitcherProps {
  pages: Page[];
  recentPageIds?: string[];
  favoritePageIds?: string[];
  onSelectPage: (pageId: string) => void;
  onCreatePage?: () => void;
}

interface SearchResult {
  page: Page;
  type: 'recent' | 'favorite' | 'match';
  matchScore: number;
}

export function QuickSwitcher({
  pages,
  recentPageIds = [],
  favoritePageIds = [],
  onSelectPage,
  onCreatePage,
}: QuickSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
        // Reset state when opening
        setSearchQuery('');
        setSelectedIndex(0);
      }, 0);
    }
  }, [isOpen]);

  // Search logic
  const searchResults = useCallback((): SearchResult[] => {
    const results: SearchResult[] = [];
    const query = searchQuery.toLowerCase().trim();

    const scorePage = (page: Page, type: 'recent' | 'favorite' | 'match'): number => {
      if (!query) return type === 'recent' ? 100 : type === 'favorite' ? 90 : 80;
      
      const title = (page.title || '').toLowerCase();
      
      if (title === query) return 200;
      if (title.startsWith(query)) return 150;
      if (title.includes(query)) return 100;
      
      let queryIndex = 0;
      for (const char of title) {
        if (query[queryIndex] === char) queryIndex++;
      }
      if (queryIndex === query.length) return 50;
      
      return 0;
    };

    if (!query) {
      recentPageIds.slice(0, 5).forEach(id => {
        const page = pages.find(p => p.id === id);
        if (page) {
          results.push({ page, type: 'recent', matchScore: 100 });
        }
      });
      
      favoritePageIds.forEach(id => {
        const page = pages.find(p => p.id === id);
        if (page && !results.find(r => r.page.id === id)) {
          results.push({ page, type: 'favorite', matchScore: 90 });
        }
      });
    } else {
      pages.forEach(page => {
        const score = scorePage(page, 'match');
        if (score > 0) {
          const isRecent = recentPageIds.includes(page.id);
          const isFavorite = favoritePageIds.includes(page.id);
          const type = isRecent ? 'recent' : isFavorite ? 'favorite' : 'match';
          results.push({ page, type, matchScore: score + (isRecent ? 10 : isFavorite ? 5 : 0) });
        }
      });
    }

    return results
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 10);
  }, [pages, searchQuery, recentPageIds, favoritePageIds]);

  const results = searchResults();

  const handleSelect = (page: Page) => {
    onSelectPage(page.id);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handleSelect(results[selectedIndex].page);
        }
        break;
    }
  };

  const getPageIcon = (page: Page) => {
    switch (page.type) {
      case 'folder':
        return <Folder className="h-4 w-4 text-yellow-500" />;
      case 'database':
        return <Database className="h-4 w-4 text-purple-500" />;
      default:
        return <span className="text-lg">{page.icon || '📄'}</span>;
    }
  };

  const getTypeBadge = (type: 'recent' | 'favorite' | 'match') => {
    switch (type) {
      case 'recent':
        return (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            Recent
          </span>
        );
      case 'favorite':
        return (
          <span className="flex items-center gap-1 text-xs text-yellow-500">
            <Star className="h-3 w-3" />
            Favorite
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 gap-0 max-w-lg overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center border-b px-3">
          <Search className="h-4 w-4 text-muted-foreground mr-2" />
          <Input
            ref={inputRef}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search pages..."
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
          />
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <Command className="h-3 w-3" />K
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                {searchQuery ? 'No pages found' : 'Start typing to search...'}
              </p>
              {searchQuery && onCreatePage && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    onCreatePage();
                    setIsOpen(false);
                  }}
                >
                  <span className="mr-1">+</span>
                  Create &quot;{searchQuery}&quot;
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((result, index) => (
                <button
                  key={result.page.id}
                  onClick={() => handleSelect(result.page)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-md text-left',
                    'hover:bg-accent transition-colors',
                    index === selectedIndex && 'bg-accent'
                  )}
                >
                  <div className="flex-shrink-0">
                    {getPageIcon(result.page)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {result.page.title || 'Untitled'}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    {getTypeBadge(result.type)}
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0 opacity-50" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-3 py-2 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1">↑↓</kbd>
              navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1">↵</kbd>
              open
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1">esc</kbd>
              close
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default QuickSwitcher;
