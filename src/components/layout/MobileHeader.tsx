/**
 * Mobile Header Component
 * Top navigation bar for mobile devices
 */

'use client';

import * as React from 'react';
import { ChevronLeft, MoreHorizontal, Share2, Star, Trash2, Image as ImageIcon, Upload, Link, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface MobileHeaderProps {
  title?: string;
  icon?: string | null;
  isFavorite?: boolean;
  hasCover?: boolean;
  onBack?: () => void;
  onToggleFavorite?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
  onAddCover?: (method: 'upload' | 'url' | 'ai') => void;
  onRemoveCover?: () => void;
  className?: string;
  children?: React.ReactNode; // For breadcrumb or other content
}

export function MobileHeader({
  title,
  icon,
  isFavorite,
  hasCover,
  onBack,
  onToggleFavorite,
  onShare,
  onDelete,
  onAddCover,
  onRemoveCover,
  className,
  children,
}: MobileHeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex items-center justify-between h-12 px-2',
        'bg-background/95 backdrop-blur-sm border-b',
        'safe-area-top', // For iOS notch
        className
      )}
    >
      {/* Left Section */}
      <div className="flex items-center gap-1 min-w-0 flex-1">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={onBack}
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Button>
        )}
        
        {/* Title and Icon */}
        {title && (
          <div className="flex items-center gap-2 min-w-0">
            {icon && (
              <span className="text-lg shrink-0">{icon}</span>
            )}
            <h1 className="font-medium text-sm truncate">
              {title}
            </h1>
          </div>
        )}
        
        {/* Breadcrumb or children */}
        {children}
      </div>

      {/* Right Section - Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {onToggleFavorite && (
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'h-8 w-8',
              isFavorite && 'text-amber-500'
            )}
            onClick={onToggleFavorite}
          >
            <Star className={cn('h-4 w-4', isFavorite && 'fill-current')} />
            <span className="sr-only">
              {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            </span>
          </Button>
        )}
        
        {onShare && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hidden sm:flex"
            onClick={onShare}
          >
            <Share2 className="h-4 w-4" />
            <span className="sr-only">Share</span>
          </Button>
        )}

        {/* More Options Menu */}
        {(onShare || onDelete || onAddCover) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {onToggleFavorite && (
                <DropdownMenuItem onClick={onToggleFavorite}>
                  <Star className="mr-2 h-4 w-4" />
                  {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                </DropdownMenuItem>
              )}
              {onShare && (
                <DropdownMenuItem onClick={onShare}>
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </DropdownMenuItem>
              )}
              {/* Cover options */}
              {onAddCover && (
                <>
                  <DropdownMenuSeparator />
                  {hasCover ? (
                    <>
                      <DropdownMenuItem onClick={() => onAddCover('upload')}>
                        <Upload className="mr-2 h-4 w-4" />
                        Change cover
                      </DropdownMenuItem>
                      {onRemoveCover && (
                        <DropdownMenuItem onClick={onRemoveCover} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove cover
                        </DropdownMenuItem>
                      )}
                    </>
                  ) : (
                    <DropdownMenuItem onClick={() => onAddCover('upload')}>
                      <ImageIcon className="mr-2 h-4 w-4" />
                      Add cover
                    </DropdownMenuItem>
                  )}
                </>
              )}
              {onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={onDelete}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}

export default MobileHeader;
