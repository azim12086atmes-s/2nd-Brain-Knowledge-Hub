'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FileText,
  Folder,
  Database,
  Tag,
  Search,
  Loader2,
} from 'lucide-react';

interface PageResult {
  id: string;
  title: string;
  icon: string | null;
  type: string;
}

interface MentionAutocompleteProps {
  // Position and visibility
  position: { x: number; y: number };
  isVisible: boolean;
  
  // Filter
  searchQuery: string;
  workspaceId?: string;
  excludeIds?: string[];
  
  // Callbacks
  onSelect: (pageId: string, pageTitle: string, pageIcon: string | null) => void;
  onClose: () => void;
  
  className?: string;
}

// Icon mapping
const typeIcons: Record<string, React.ElementType> = {
  page: FileText,
  folder: Folder,
  database: Database,
  tag: Tag,
};

export function MentionAutocomplete({
  position,
  isVisible,
  searchQuery,
  workspaceId,
  excludeIds = [],
  onSelect,
  onClose,
  className,
}: MentionAutocompleteProps) {
  const [pages, setPages] = useState<PageResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch pages based on search query
  useEffect(() => {
    if (!isVisible || !workspaceId) return;

    const fetchPages = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('workspaceId', workspaceId);
        params.set('search', searchQuery);
        params.set('limit', '10');
        
        const res = await fetch(`/api/pages?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch pages');
        
        const data = await res.json();
        
        // Filter out excluded IDs
        const filtered = (data.pages || []).filter(
          (page: PageResult) => !excludeIds.includes(page.id)
        );
        
        setPages(filtered);
        setSelectedIndex(0);
      } catch (error) {
        console.error('Error fetching pages for mention:', error);
        setPages([]);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce search
    const timeout = setTimeout(fetchPages, 150);
    return () => clearTimeout(timeout);
  }, [isVisible, workspaceId, searchQuery, excludeIds]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(i => Math.min(i + 1, pages.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(i => Math.max(i - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (pages[selectedIndex]) {
            const page = pages[selectedIndex];
            onSelect(page.id, page.title, page.icon);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, pages, selectedIndex, onSelect, onClose]);

  // Handle click outside
  useEffect(() => {
    if (!isVisible) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  // Calculate popup position
  const popupStyle: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(position.x, window.innerWidth - 300),
    top: Math.min(position.y, window.innerHeight - 300),
    zIndex: 9999,
  };

  return createPortal(
    <div
      ref={containerRef}
      style={popupStyle}
      className={cn(
        'w-64 rounded-lg shadow-xl border bg-popover overflow-hidden',
        'animate-in fade-in-0 zoom-in-95 duration-150',
        className
      )}
    >
      {/* Header */}
      <div className="p-2 border-b bg-muted/30">
        <p className="text-xs font-medium text-muted-foreground">
          Link to page
        </p>
      </div>

      {/* Results */}
      <ScrollArea className="max-h-64">
        {isLoading ? (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : pages.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            {searchQuery ? 'No pages found' : 'Start typing to search...'}
          </div>
        ) : (
          <div className="p-1">
            {pages.map((page, index) => {
              const Icon = typeIcons[page.type] || FileText;
              const isSelected = index === selectedIndex;
              
              return (
                <button
                  key={page.id}
                  className={cn(
                    'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left',
                    'hover:bg-accent transition-colors',
                    isSelected && 'bg-accent'
                  )}
                  onClick={() => onSelect(page.id, page.title, page.icon)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center bg-muted">
                    {page.icon ? (
                      <span className="text-sm">{page.icon}</span>
                    ) : (
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                  <span className="flex-1 truncate text-sm">
                    {page.title || 'Untitled'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </ScrollArea>

      {/* Footer hint */}
      <div className="p-1.5 border-t bg-muted/30">
        <p className="text-[10px] text-muted-foreground text-center">
          ↑↓ to navigate • Enter to select • Esc to close
        </p>
      </div>
    </div>,
    document.body
  );
}

export default MentionAutocomplete;
