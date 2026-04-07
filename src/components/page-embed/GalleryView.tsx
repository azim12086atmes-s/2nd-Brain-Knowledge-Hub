'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { Page, ReferenceConfig } from '@/types';

interface GalleryViewProps {
  pages: Page[];
  config?: ReferenceConfig;
  onPageClick?: (page: Page) => void;
  className?: string;
  columns?: number;
}

/**
 * GalleryView Component
 *
 * Displays pages in a grid of cards:
 * - Configurable number of columns
 * - Cover image (if available)
 * - Title below
 *
 * Used for embedded page references with 'gallery' view type
 */
export function GalleryView({
  pages,
  config,
  onPageClick,
  className,
  columns = 3
}: GalleryViewProps) {
  const showCover = config?.showCover !== false;
  const showIcon = config?.showIcon !== false;

  if (pages.length === 0) {
    return (
      <div className={cn('text-muted-foreground text-sm py-8 text-center', className)}>
        No pages to display
      </div>
    );
  }

  return (
    <div
      className={cn('grid gap-4', className)}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        width: config?.customWidth || '100%'
      }}
    >
      {pages.map((page) => (
        <div
          key={page.id}
          onClick={() => onPageClick?.(page)}
          className={cn(
            'group relative overflow-hidden rounded-lg border border-border bg-card',
            'hover:border-primary/50 hover:shadow-md transition-all duration-150',
            'cursor-pointer'
          )}
        >
          {/* Cover Image */}
          <div
            className={cn(
              'w-full bg-cover bg-center bg-muted',
              showCover && page.coverImage ? 'h-28' : 'h-12'
            )}
            style={{
              backgroundImage: page.coverImage ? `url(${page.coverImage})` : undefined,
            }}
          />

          {/* Content */}
          <div className="p-2.5">
            <div className="flex items-center gap-1.5">
              {/* Icon */}
              {showIcon && (
                <span className="text-sm flex-shrink-0">
                  {page.icon || (page.type === 'folder' ? '📁' : '📄')}
                </span>
              )}

              {/* Title */}
              <h4 className="font-medium text-xs text-foreground truncate">
                {page.title}
              </h4>
            </div>
          </div>

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        </div>
      ))}
    </div>
  );
}
