'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { Page, ReferenceConfig } from '@/types';

interface TagViewProps {
  page: Page;
  config?: ReferenceConfig;
  onClick?: () => void;
  className?: string;
}

/**
 * TagView Component
 *
 * Displays a page as a round-edged tag/badge with:
 * - Optional symbol/icon
 * - Page title
 *
 * Used for embedded page references with 'tag' view type
 */
export function TagView({ page, config, onClick, className }: TagViewProps) {
  const showIcon = config?.showIcon !== false;
  const icon = page.icon || '📄';

  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5',
        'rounded-full border border-border bg-muted/50',
        'text-sm font-medium text-foreground',
        'hover:bg-muted hover:border-primary/30',
        'transition-all duration-150 cursor-pointer',
        className
      )}
      style={{ width: config?.customWidth ? config.customWidth : 'auto' }}
    >
      {/* Symbol/Icon */}
      {showIcon && (
        <span className="text-base flex-shrink-0">
          {page.type === 'tag' ? (page.icon || '🏷️') : icon}
        </span>
      )}

      {/* Title */}
      <span className="truncate">{page.title}</span>
    </button>
  );
}
