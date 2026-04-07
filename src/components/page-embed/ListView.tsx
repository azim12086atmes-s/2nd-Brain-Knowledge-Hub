'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { Page, ReferenceConfig } from '@/types';

interface ListViewProps {
  pages: Page[];
  config?: ReferenceConfig;
  onPageClick?: (page: Page) => void;
  className?: string;
}

/**
 * ListView Component
 *
 * Displays a list of pages in a simple list format:
 * - Icon + Title per line
 * - Clean, minimal design
 *
 * Used for embedded page references with 'list' view type
 */
export function ListView({ pages, config, onPageClick, className }: ListViewProps) {
  const showIcon = config?.showIcon !== false;

  if (pages.length === 0) {
    return (
      <div className={cn('text-muted-foreground text-sm py-4 text-center', className)}>
        No pages to display
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      {pages.map((page) => (
        <button
          key={page.id}
          onClick={() => onPageClick?.(page)}
          className={cn(
            'w-full flex items-center gap-2 px-3 py-2 rounded-md',
            'text-sm text-foreground',
            'hover:bg-muted transition-colors duration-150',
            'cursor-pointer text-left'
          )}
        >
          {/* Icon */}
          {showIcon && (
            <span className="text-base flex-shrink-0">
              {page.icon || (page.type === 'folder' ? '📁' : '📄')}
            </span>
          )}

          {/* Title */}
          <span className="truncate">{page.title}</span>

          {/* Type indicator */}
          {page.type !== 'page' && (
            <span className="ml-auto text-xs text-muted-foreground capitalize">
              {page.type}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
