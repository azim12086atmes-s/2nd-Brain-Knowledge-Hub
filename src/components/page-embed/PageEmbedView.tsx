'use client';

import React, { useEffect, useState } from 'react';
import { CardView } from './CardView';
import { TagView } from './TagView';
import { ListView } from './ListView';
import { GalleryView } from './GalleryView';
import type { Page, EmbeddedViewType, ReferenceConfig } from '@/types';
import { cn } from '@/lib/utils';

interface PageEmbedViewProps {
  /** Single page to display (for card/tag views) */
  page?: Page;
  /** Multiple pages to display (for list/gallery views) */
  pages?: Page[];
  /** View type: card, tag, list, gallery */
  viewType: EmbeddedViewType;
  /** Configuration for the view */
  config?: ReferenceConfig;
  /** Callback when a page is clicked */
  onPageClick?: (page: Page) => void;
  /** Number of columns for gallery view */
  columns?: number;
  /** Additional CSS classes */
  className?: string;
  /** Show loading state */
  loading?: boolean;
}

/**
 * PageEmbedView Component
 *
 * A wrapper component that renders the appropriate embedded view
 * based on the viewType prop.
 *
 * View Types:
 * - card: Single page as a card with cover and title
 * - tag: Single page as a tag/badge
 * - list: Multiple pages in a list format
 * - gallery: Multiple pages in a grid of cards
 */
export function PageEmbedView({
  page,
  pages,
  viewType = 'card',
  config,
  onPageClick,
  columns = 3,
  className,
  loading = false
}: PageEmbedViewProps) {
  const [isLoading, setIsLoading] = useState(loading);

  // Loading skeleton
  if (isLoading || (!page && !pages)) {
    return (
      <div className={cn('animate-pulse', className)}>
        {viewType === 'card' && (
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="h-32 bg-muted" />
            <div className="p-3 flex items-center gap-2">
              <div className="w-6 h-6 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-24" />
            </div>
          </div>
        )}
        {viewType === 'tag' && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted">
            <div className="w-4 h-4 bg-muted-foreground/20 rounded" />
            <div className="h-3 bg-muted-foreground/20 rounded w-16" />
          </div>
        )}
        {viewType === 'list' && (
          <div className="space-y-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2">
                <div className="w-5 h-5 bg-muted rounded" />
                <div className="h-3 bg-muted rounded w-32" />
              </div>
            ))}
          </div>
        )}
        {viewType === 'gallery' && (
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border rounded-lg overflow-hidden">
                <div className="h-28 bg-muted" />
                <div className="p-2.5 flex items-center gap-1.5">
                  <div className="w-4 h-4 bg-muted rounded" />
                  <div className="h-3 bg-muted rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Render based on view type
  switch (viewType) {
    case 'card':
      if (!page) return null;
      return (
        <CardView
          page={page}
          config={config}
          onClick={() => onPageClick?.(page)}
          className={className}
        />
      );

    case 'tag':
      if (!page) return null;
      return (
        <TagView
          page={page}
          config={config}
          onClick={() => onPageClick?.(page)}
          className={className}
        />
      );

    case 'list':
      return (
        <ListView
          pages={pages || (page ? [page] : [])}
          config={config}
          onPageClick={onPageClick}
          className={className}
        />
      );

    case 'gallery':
      return (
        <GalleryView
          pages={pages || (page ? [page] : [])}
          config={config}
          onPageClick={onPageClick}
          columns={columns}
          className={className}
        />
      );

    default:
      return null;
  }
}
