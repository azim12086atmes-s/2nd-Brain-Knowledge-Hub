'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import {
  FileText,
  Folder,
  Database,
  Tag,
  File,
  Star,
  ExternalLink,
  Loader2,
} from 'lucide-react';

// Types for preview data
export interface PagePreview {
  id: string;
  title: string;
  icon: string | null;
  type: string;
  isFavorite: boolean;
  coverImage: string | null;
  parentTitle?: string | null;
  firstContent?: string;
}

export interface BlockPreview {
  id: string;
  type: string;
  pageId: string;
  pageTitle: string;
  pageIcon: string | null;
  content: string;
}

interface MentionPopupProps {
  // Reference info
  pageId?: string;
  blockId?: string;
  
  // Position and visibility
  position: { x: number; y: number };
  isVisible: boolean;
  
  // Callbacks
  onOpenPage?: (pageId: string) => void;
  onOpenBlock?: (blockId: string, pageId: string) => void;
  onClose: () => void;
  
  // Optional: pre-fetched data
  previewData?: PagePreview | BlockPreview;
  
  className?: string;
}

// Icon mapping
const typeIcons: Record<string, React.ElementType> = {
  page: FileText,
  folder: Folder,
  database: Database,
  tag: Tag,
  paragraph: File,
  heading1: FileText,
  heading2: FileText,
  heading3: FileText,
};

// Cache for preview data
const previewCache = new Map<string, { page?: PagePreview; block?: BlockPreview }>();

// Fetch preview data
async function fetchPreviews(pageIds: string[], blockIds: string[]): Promise<{
  pages: PagePreview[];
  blocks: BlockPreview[];
}> {
  const params = new URLSearchParams();
  if (pageIds.length > 0) params.set('pageIds', pageIds.join(','));
  if (blockIds.length > 0) params.set('blockIds', blockIds.join(','));
  
  const res = await fetch(`/api/previews?${params}`);
  if (!res.ok) throw new Error('Failed to fetch previews');
  return res.json();
}

export function MentionPopup({
  pageId,
  blockId,
  position,
  isVisible,
  onOpenPage,
  onOpenBlock,
  onClose,
  previewData: providedPreview,
  className,
}: MentionPopupProps) {
  const [preview, setPreview] = useState<PagePreview | BlockPreview | null>(providedPreview || null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch preview data if not provided
  useEffect(() => {
    if (!isVisible || providedPreview) return;
    
    const cacheKey = pageId || blockId || '';
    
    // Check cache first
    if (previewCache.has(cacheKey)) {
      const cached = previewCache.get(cacheKey)!;
      setPreview(cached.page || cached.block || null);
      return;
    }
    
    // Fetch from API
    setIsLoading(true);
    setError(null);
    
    const fetchTimeout = setTimeout(async () => {
      try {
        const data = await fetchPreviews(
          pageId ? [pageId] : [],
          blockId ? [blockId] : []
        );
        
        const result = data.pages[0] || data.blocks[0] || null;
        setPreview(result);
        
        // Cache the result
        if (result) {
          previewCache.set(cacheKey, {
            page: 'title' in result && 'type' in result && result.type !== 'paragraph' ? result as PagePreview : undefined,
            block: 'pageId' in result ? result as BlockPreview : undefined,
          });
        }
      } catch (err) {
        setError('Failed to load preview');
        console.error('Preview fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    }, 50); // Small delay to avoid unnecessary fetches on quick hover
    
    return () => clearTimeout(fetchTimeout);
  }, [isVisible, pageId, blockId, providedPreview]);

  // Handle click outside to close
  useEffect(() => {
    if (!isVisible) return;
    
    const handleClickOutside = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isVisible, onClose]);

  // Handle keyboard escape
  useEffect(() => {
    if (!isVisible) return;
    
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  // Calculate popup position
  const popupStyle: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(position.x, window.innerWidth - 320),
    top: Math.min(position.y + 10, window.innerHeight - 200),
    zIndex: 9999,
  };

  // Determine if it's a page or block preview
  const isPagePreview = preview && 'isFavorite' in preview;
  const isBlockPreview = preview && 'pageId' in preview;

  // Get icon component
  const IconComponent = preview
    ? typeIcons[preview.type] || FileText
    : FileText;

  return (
    <div
      ref={popupRef}
      style={popupStyle}
      className={cn(
        'w-72 rounded-lg shadow-xl border bg-popover/95 backdrop-blur-sm',
        'animate-in fade-in-0 zoom-in-95 duration-150',
        className
      )}
    >
      {isLoading ? (
        <div className="flex items-center justify-center p-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="p-4 text-sm text-muted-foreground text-center">
          {error}
        </div>
      ) : preview ? (
        <>
          {/* Header */}
          <div className="p-3 border-b">
            <div className="flex items-start gap-2">
              {/* Icon */}
              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                {isPagePreview && preview.icon ? (
                  <span className="text-lg">{preview.icon}</span>
                ) : (
                  <IconComponent className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
              
              {/* Title and meta */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-medium text-sm truncate">
                    {isBlockPreview ? preview.pageTitle : (preview as PagePreview).title}
                  </h3>
                  {isPagePreview && (preview as PagePreview).isFavorite && (
                    <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {isBlockPreview ? (
                    <>
                      Block in {(preview as BlockPreview).pageTitle}
                    </>
                  ) : (
                    <>
                      {(preview as PagePreview).type.charAt(0).toUpperCase() + (preview as PagePreview).type.slice(1)}
                      {(preview as PagePreview).parentTitle && (
                        <span className="text-muted-foreground/60">
                          {' '}• {(preview as PagePreview).parentTitle}
                        </span>
                      )}
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Cover image (if page has one) */}
          {isPagePreview && (preview as PagePreview).coverImage && (
            <div
              className="h-20 bg-cover bg-center"
              style={{ backgroundImage: `url(${(preview as PagePreview).coverImage})` }}
            />
          )}

          {/* Content preview */}
          <div className="p-3">
            {isBlockPreview ? (
              <p className="text-sm text-muted-foreground line-clamp-3">
                {(preview as BlockPreview).content || 'Empty block'}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground line-clamp-3">
                {(preview as PagePreview).firstContent || 'No content yet'}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="p-2 border-t flex gap-2">
            <button
              onClick={() => {
                if (isBlockPreview) {
                  onOpenBlock?.((preview as BlockPreview).id, (preview as BlockPreview).pageId);
                } else if (isPagePreview) {
                  onOpenPage?.(preview.id);
                }
                onClose();
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
              Open
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

export default MentionPopup;
