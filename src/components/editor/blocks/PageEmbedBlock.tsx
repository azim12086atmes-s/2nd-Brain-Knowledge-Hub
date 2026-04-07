'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { PageEmbedView } from '@/components/page-embed';
import type { Page, EmbeddedViewType, ReferenceConfig, BlockContent } from '@/types';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, X, ExternalLink } from 'lucide-react';

interface PageEmbedBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onPageClick?: (pageId: string) => void;
  workspaceId?: string;
}

/**
 * PageEmbedBlock Component
 *
 * A block that embeds another page with configurable view types.
 * Supports: card, tag, list, gallery views
 *
 * Content structure:
 * - pageId: ID of the embedded page
 * - viewType: 'card' | 'tag' | 'list' | 'gallery'
 * - config: ReferenceConfig object
 */
export function PageEmbedBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onPageClick,
  workspaceId
}: PageEmbedBlockProps) {
  const [embeddedPage, setEmbeddedPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPageSelector, setShowPageSelector] = useState(false);
  const [availablePages, setAvailablePages] = useState<Page[]>([]);

  const pageId = content.pageId as string | undefined;
  const viewType = (content.viewType as EmbeddedViewType) || 'card';
  const config = content.config as ReferenceConfig | undefined;

  // Fetch embedded page data
  useEffect(() => {
    if (!pageId) {
      setEmbeddedPage(null);
      return;
    }

    const fetchPage = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/pages/${pageId}`);
        const data = await res.json();
        if (data.page) {
          // Parse blocks content
          const parsedPage = {
            ...data.page,
            blocks: (data.page.blocks || []).map((block: Record<string, unknown>) => ({
              ...block,
              content: typeof block.content === 'string' ? JSON.parse(block.content) : block.content,
              properties: typeof block.properties === 'string' ? JSON.parse(block.properties) : block.properties,
            })),
          };
          setEmbeddedPage(parsedPage);
        }
      } catch (error) {
        console.error('Failed to fetch embedded page:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [pageId]);

  // Fetch available pages for selector
  const fetchAvailablePages = useCallback(async () => {
    if (!workspaceId) return;

    try {
      const res = await fetch(`/api/pages?workspaceId=${workspaceId}`);
      const data = await res.json();
      // Filter out the current page and already embedded pages
      const filtered = (data.pages || []).filter((p: Page) => p.id !== pageId);
      setAvailablePages(filtered);
    } catch (error) {
      console.error('Failed to fetch available pages:', error);
    }
  }, [workspaceId, pageId]);

  // Fetch available pages on mount or when workspaceId changes
  useEffect(() => {
    if (workspaceId && !pageId) {
      fetchAvailablePages();
    }
  }, [workspaceId, pageId, fetchAvailablePages]);

  // Handle page selection
  const handleSelectPage = (selectedPage: Page) => {
    onContentChange({
      ...content,
      pageId: selectedPage.id,
      viewType: viewType,
      config: config,
    });
    setShowPageSelector(false);
    setEmbeddedPage(selectedPage);
  };

  // Handle view type change
  const handleViewTypeChange = (newViewType: EmbeddedViewType) => {
    onContentChange({
      ...content,
      viewType: newViewType,
    });
  };

  // Handle removing embedded page
  const handleRemove = () => {
    onContentChange({
      ...content,
      pageId: undefined,
    });
    setEmbeddedPage(null);
  };

  // Handle clicking on the embedded page
  const handlePageClick = () => {
    if (embeddedPage && onPageClick) {
      onPageClick(embeddedPage.id);
    }
  };

  // Show page selector if no page is selected
  if (!pageId || showPageSelector) {
    return (
      <div
        className={cn(
          'p-4 border border-dashed border-border rounded-lg',
          'hover:border-primary/50 transition-colors',
          isFocused && 'ring-2 ring-primary/30'
        )}
        tabIndex={0}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-3">
            Select a page to embed
          </p>

          {/* Quick page list */}
          <div className="max-h-48 overflow-y-auto space-y-1">
            {availablePages.length === 0 && (
              <p className="text-xs text-muted-foreground">Loading pages...</p>
            )}
            {availablePages.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelectPage(p)}
                className={cn(
                  'w-full flex items-center gap-2 px-3 py-2 rounded-md',
                  'text-sm text-left hover:bg-muted transition-colors'
                )}
              >
                <span>{p.icon || '📄'}</span>
                <span className="truncate">{p.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative group',
        isFocused && 'ring-2 ring-primary/30 rounded-lg'
      )}
      tabIndex={0}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {/* Controls overlay */}
      <div
        className={cn(
          'absolute -top-8 right-0 z-10',
          'opacity-0 group-hover:opacity-100 transition-opacity',
          'flex items-center gap-1'
        )}
      >
        {/* View type selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-6 text-xs"
            >
              {viewType}
              <ChevronDown className="ml-1 h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleViewTypeChange('card')}>
              Card View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleViewTypeChange('tag')}>
              Tag View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleViewTypeChange('list')}>
              List View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleViewTypeChange('gallery')}>
              Gallery View
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Open in new */}
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0"
          onClick={handlePageClick}
        >
          <ExternalLink className="h-3 w-3" />
        </Button>

        {/* Remove */}
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-destructive/10"
          onClick={handleRemove}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      {/* Embedded view */}
      <PageEmbedView
        page={embeddedPage || undefined}
        viewType={viewType}
        config={config}
        onPageClick={onPageClick}
        loading={loading}
      />
    </div>
  );
}
