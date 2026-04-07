'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Folder,
  Database,
  Search,
  ExternalLink,
} from 'lucide-react';
import type { Page } from '@/types';

interface PageLinkProps {
  pageId: string;
  pageName?: string;
  pages: Page[];
  onPageClick: (pageId: string) => void;
  onLinkUpdate?: (newPageId: string) => void;
  className?: string;
}

export function PageLink({
  pageId,
  pageName,
  pages,
  onPageClick,
  onLinkUpdate,
  className,
}: PageLinkProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Find the linked page using useMemo instead of effect+state
  const selectedPage = useMemo(() => {
    const page = pages.find(p => p.id === pageId);
    if (page) return page;
    
    if (pageName) {
      // Try to find by name if ID doesn't match
      const found = pages.find(p => 
        p.title?.toLowerCase() === pageName.toLowerCase()
      );
      if (found) {
        // Trigger callback outside of render
        setTimeout(() => onLinkUpdate?.(found.id), 0);
        return found;
      }
    }
    return null;
  }, [pageId, pageName, pages, onLinkUpdate]);

  // Focus input when popover opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    }
  }, [isOpen]);

  // Reset search when closed
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setSearchQuery('');
    }
  };

  // Search pages
  const filteredPages = pages.filter(page => {
    if (!searchQuery) return true;
    const title = (page.title || '').toLowerCase();
    return title.includes(searchQuery.toLowerCase());
  }).slice(0, 10);

  // Get icon for page
  const getPageIcon = (page: Page) => {
    switch (page.type) {
      case 'folder':
        return <Folder className="h-4 w-4 text-yellow-500" />;
      case 'database':
        return <Database className="h-4 w-4 text-purple-500" />;
      default:
        return <span>{page.icon || '📄'}</span>;
    }
  };

  // Handle page selection
  const handleSelectPage = (page: Page) => {
    setIsOpen(false);
    setSearchQuery('');
    onLinkUpdate?.(page.id);
  };

  // Handle click to navigate
  const handleClick = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey) {
      // Open in new context
      e.preventDefault();
      if (selectedPage) {
        onPageClick(selectedPage.id);
      }
    } else {
      // Show popover
      setIsOpen(true);
    }
  };

  // Display the linked page
  if (selectedPage) {
    return (
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            onClick={handleClick}
            className={cn(
              'inline-flex items-center gap-1 px-1.5 py-0.5 rounded',
              'bg-primary/10 text-primary hover:bg-primary/20',
              'transition-colors cursor-pointer',
              className
            )}
          >
            {selectedPage.icon || '📄'}
            <span className="underline decoration-dotted underline-offset-2">
              {selectedPage.title || 'Untitled'}
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <div className="p-2 border-b">
            <div className="flex items-center gap-2 mb-2">
              {getPageIcon(selectedPage)}
              <span className="font-medium truncate">
                {selectedPage.title || 'Untitled'}
              </span>
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setIsOpen(false);
                  onPageClick(selectedPage.id);
                }}
              >
                Open
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsOpen(false);
                  // Open in new tab - would need routing for this
                  window.open(`/page/${selectedPage.id}`, '_blank');
                }}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="p-2 text-xs text-muted-foreground">
            <p>Click to open • Cmd+Click to navigate</p>
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  // Display unresolved link
  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          onClick={() => setIsOpen(true)}
          className={cn(
            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded',
            'bg-destructive/10 text-destructive hover:bg-destructive/20',
            'transition-colors cursor-pointer',
            className
          )}
        >
          <FileText className="h-3 w-3" />
          <span className="underline decoration-dotted underline-offset-2">
            {pageName || 'Unknown page'}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <div className="p-2 border-b">
          <p className="text-sm text-muted-foreground mb-2">
            Page not found. Search or create:
          </p>
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages..."
              className="h-8"
            />
          </div>
        </div>
        <div className="max-h-48 overflow-y-auto">
          {filteredPages.length === 0 ? (
            <div className="p-2 text-center text-muted-foreground text-sm">
              No pages found
            </div>
          ) : (
            filteredPages.map(page => (
              <button
                key={page.id}
                onClick={() => handleSelectPage(page)}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent text-left"
              >
                {getPageIcon(page)}
                <span className="truncate">{page.title || 'Untitled'}</span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Utility function to parse [[page name]] syntax from text
export function parsePageLinks(
  text: string,
  pages: Page[],
  onPageClick: (pageId: string) => void,
  onLinkUpdate?: (linkStart: number, linkEnd: number, newPageId: string) => void
): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\[\[([^\]]+)\]\]/g;
  let lastIndex = 0;
  let matchIndex = 0;

  let match;
  while ((match = regex.exec(text)) !== null) {
    // Add text before the match
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    const pageName = match[1];
    const pageIndex = match.index;
    const matchEnd = match.index + match[0].length;

    parts.push(
      <PageLink
        key={`link-${matchIndex}`}
        pageId=""
        pageName={pageName}
        pages={pages}
        onPageClick={onPageClick}
        onLinkUpdate={(newPageId) => {
          onLinkUpdate?.(pageIndex, matchEnd, newPageId);
        }}
      />
    );

    lastIndex = matchEnd;
    matchIndex++;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

export default PageLink;

