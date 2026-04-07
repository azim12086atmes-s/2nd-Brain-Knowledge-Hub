'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { Page, ReferenceConfig } from '@/types';

interface CardViewProps {
  page: Page;
  config?: ReferenceConfig;
  onClick?: () => void;
  className?: string;
}

/**
 * CardView Component
 *
 * Displays a page as a card with:
 * - Cover image at top (if available)
 * - Icon and title at bottom
 *
 * Used for embedded page references with 'card' view type
 */
export function CardView({ page, config, onClick, className }: CardViewProps) {
  const showCover = config?.showCover !== false && page.coverImage;
  const showIcon = config?.showIcon !== false;

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative overflow-hidden rounded-lg border border-border bg-card',
        'hover:border-primary/50 hover:shadow-md transition-all duration-150',
        'cursor-pointer',
        className
      )}
      style={{ width: config?.customWidth || '100%' }}
    >
      {/* Cover Image */}
      {showCover && (
        <div
          className="h-32 w-full bg-cover bg-center bg-muted"
          style={{
            backgroundImage: page.coverImage ? `url(${page.coverImage})` : undefined,
          }}
        />
      )}

      {/* Content */}
      <div className="p-3">
        <div className="flex items-center gap-2">
          {/* Icon */}
          {showIcon && (
            <span className="text-xl flex-shrink-0">
              {page.icon || (page.type === 'folder' ? '📁' : '📄')}
            </span>
          )}

          {/* Title */}
          <h3 className="font-medium text-sm text-foreground truncate">
            {page.title}
          </h3>
        </div>

        {/* Description hint (optional) */}
        {config?.showDescription && page.blocks?.[0]?.content?.text && (
          <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
            {page.blocks[0].content.text}
          </p>
        )}
      </div>

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
}
