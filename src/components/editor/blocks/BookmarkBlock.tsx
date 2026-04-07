/**
 * BookmarkBlock Component
 * 
 * Fetches and displays link previews with metadata
 * - Title, description, thumbnail extraction, * Favicon display
 * - Click to open link in new tab
 * - Alignment options (left, center, right)
 * - Size presets
 * - Refresh preview functionality
 * - Caption editing
 * - Remove functionality
 */

'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Link,
  ExternalLink,
  Loader2,
  RefreshCw,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Maximize2,
  X,
  Check,
  Trash2,
  Globe,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import type { BlockContent } from '@/types';

export interface BookmarkBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  workspaceId?: string;
}

interface BookmarkMetadata {
  url: string;
  title: string | null;
  description: string | null;
  thumbnail: string | null;
  favicon: string | null;
  siteName: string | null;
  embedUrl?: string | null;
}

const SIZE_PRESETS = [
  { label: 'Small', width: '25%' },
  { label: 'Medium', width: '50%' },
  { label: 'Large', width: '75%' },
  { label: 'Full', width: '100%' },
];

export function BookmarkBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  workspaceId,
}: BookmarkBlockProps) {
  const [mode, setMode] = useState<'empty' | 'url' | 'loading' | 'preview' | 'error'>('empty');
  const [urlInput, setUrlInput] = useState(content.url || '');
  const [metadata, setMetadata] = useState<BookmarkMetadata | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCaptionEdit, setShowCaptionEdit] = useState(false);
  const [captionInput, setCaptionInput] = useState(content.caption || '');

  // Get current settings
  const currentAlignment = content.alignment || 'center';
  const currentWidth = content.width || '100%';

  // Fetch metadata when URL changes
  const fetchMetadata = useCallback(async (url: string) => {
    if (!url.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/bookmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.success && data.metadata) {
          setMetadata(data.metadata);
          setMode('preview');
          
          // Update block content with metadata
          onContentChange({
            ...content,
            url,
            title: data.metadata.title,
            description: data.metadata.description,
            thumbnail: data.metadata.thumbnail,
            favicon: data.metadata.favicon,
            siteName: data.metadata.siteName,
          });
        } else {
          // If no metadata, just use the URL as title
          setMetadata({
            url,
            title: new URL(url).hostname,
            description: null,
            thumbnail: null,
            favicon: null,
            siteName: null,
          });
          setMode('preview');
          
          onContentChange({
            ...content,
            url,
            title: new URL(url).hostname,
          });
        }
      } else {
        throw new Error('Failed to fetch metadata');
      }
    } catch (err) {
      console.error('[BookmarkBlock] Error fetching metadata:', err);
      setError('Failed to load preview. Please check the URL.');
      setMode('error');
    } finally {
      setIsLoading(false);
    }
  }, [content, onContentChange]);

  // Handle URL input submit
  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      fetchMetadata(urlInput.trim());
    }
  }, [urlInput, fetchMetadata]);

  // Handle alignment change
  const handleAlignmentChange = useCallback((alignment: 'left' | 'center' | 'right') => {
    onContentChange({
      ...content,
      alignment,
    });
  }, [content, onContentChange]);

  // Handle width change
  const handleWidthChange = useCallback((width: string) => {
    onContentChange({
      ...content,
      width,
    });
  }, [content, onContentChange]);

  // Handle caption save
  const handleCaptionSave = useCallback(() => {
    onContentChange({
      ...content,
      caption: captionInput,
    });
    setShowCaptionEdit(false);
  }, [captionInput, content, onContentChange]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    if (content.url) {
      fetchMetadata(content.url);
    }
  }, [content.url, fetchMetadata]);

  // Handle reset
  const handleReset = useCallback(() => {
    setMode('empty');
    setUrlInput('');
    setMetadata(null);
    setError(null);
    onContentChange({
      ...content,
      url: '',
      title: '',
      description: '',
      thumbnail: '',
      favicon: '',
      siteName: '',
    });
  }, [content, onContentChange]);

  // Initialize with existing content
  React.useEffect(() => {
    if (content.url && !metadata) {
      fetchMetadata(content.url);
    }
  }, []);

  // Empty state
  if (mode === 'empty') {
    return (
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-6 transition-colors',
          isFocused ? 'border-primary bg-primary/5' : 'border-muted-foreground/30',
        )}
        onClick={onFocus}
      >
        <div className="text-center">
          <Link className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm text-muted-foreground mb-4">Add a bookmark</p>

          <Button variant="outline" size="sm" onClick={() => setMode('url')}>
            <Link className="w-4 h-4 mr-2" />
            Paste URL
          </Button>
        </div>
      </div>
    );
  }

  // URL input mode
  if (mode === 'url') {
    return (
      <div
        className={cn(
          'border rounded-lg p-4 transition-colors',
          isFocused ? 'border-primary bg-primary/5' : 'border-muted',
        )}
        onClick={onFocus}
      >
        <div className="flex items-center gap-2 mb-3">
          <Link className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Paste bookmark URL</span>
        </div>

        <div className="flex gap-2">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste any URL..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleUrlSubmit();
              }
              if (e.key === 'Escape') {
                setMode('empty');
              }
            }}
            autoFocus
          />
          <Button onClick={handleUrlSubmit} disabled={!urlInput.trim()}>
            Add
          </Button>
          <Button variant="ghost" onClick={() => setMode('empty')}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  // Loading state
  if (mode === 'loading' || isLoading) {
    return (
      <div className={cn(
        'border rounded-lg p-8 flex items-center justify-center',
        isFocused && 'border-primary bg-primary/5',
      )}>
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading preview...</span>
      </div>
    );
  }

  // Error state
  if (mode === 'error' || error) {
    return (
      <div className={cn(
        'border border-destructive rounded-lg p-6',
        isFocused && 'ring-2 ring-destructive',
      )}>
        <div className="text-center">
          <X className="w-8 h-8 mx-auto mb-2 text-destructive" />
          <p className="text-sm text-destructive mb-2">{error}</p>
          <div className="flex gap-2 justify-center">
            <Button variant="outline" size="sm" onClick={() => content.url && fetchMetadata(content.url)}>
              Try Again
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset}>
              Clear
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Preview mode
  return (
    <div
      className={cn(
        'group relative border rounded-lg overflow-hidden transition-all',
        isFocused && 'ring-2 ring-primary',
        currentAlignment === 'center' && 'mx-auto',
        currentAlignment === 'left' && 'mr-auto',
        currentAlignment === 'right' && 'ml-auto',
      )}
      style={{ width: currentWidth }}
      onClick={onFocus}
    >
      {/* Thumbnail */}
      {metadata?.thumbnail ? (
        <div
          className="relative w-full aspect-video bg-muted bg-cover bg-center"
          style={{ backgroundImage: `url(${metadata.thumbnail})` }}
        >
          {/* Play overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          
          {/* Favicon and site name */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            {metadata.favicon && (
              <img
                src={metadata.favicon}
                alt=""
                className="w-4 h-4 rounded-sm"
              />
            )}
            {metadata.siteName && (
              <span className="text-xs text-white/80 bg-black/30 px-2 py-0.5 rounded">
                {metadata.siteName}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="w-full h-32 bg-muted flex items-center justify-center">
          <Globe className="w-8 h-8 text-muted-foreground" />
        </div>
      )}

      {/* Info section */}
      <div className="p-4 bg-background">
        {/* Title */}
        <h3 className="text-sm font-medium mb-1 line-clamp-2">
          {metadata?.title || content.title || 'Untitled'}
        </h3>
        
        {/* Description */}
        {metadata?.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
            {metadata.description}
          </p>
        )}
        
        {/* URL */}
        <p className="text-xs text-muted-foreground truncate">
          {content.url}
        </p>

        {/* Caption */}
        {showCaptionEdit ? (
          <div className="mt-2 w-full flex gap-2">
            <Input
              value={captionInput}
              onChange={(e) => setCaptionInput(e.target.value)}
              placeholder="Add caption..."
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCaptionSave();
                }
                if (e.key === 'Escape') {
                  setShowCaptionEdit(false);
                  setCaptionInput(content.caption || '');
                }
              }}
              autoFocus
            />
            <Button size="sm" onClick={handleCaptionSave}>
              Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => {
              setShowCaptionEdit(false);
              setCaptionInput(content.caption || '');
            }}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          content.caption && (
            <p className="mt-2 text-sm text-muted-foreground italic">
              {content.caption}
            </p>
          )
        )}

        {/* Hover controls */}
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="shadow-md">
                •••
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => setMode('url')}>
                <Link className="w-4 h-4 mr-2" />
                Change URL
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh Preview
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              {/* Alignment */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <AlignLeft className="w-4 h-4 mr-2" />
                  Alignment
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={() => handleAlignmentChange('left')}>
                    <AlignLeft className="w-4 h-4 mr-2" />
                    Left
                    {currentAlignment === 'left' && <Check className="w-4 h-4 ml-auto" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAlignmentChange('center')}>
                    <AlignCenter className="w-4 h-4 mr-2" />
                    Center
                    {currentAlignment === 'center' && <Check className="w-4 h-4 ml-auto" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleAlignmentChange('right')}>
                    <AlignRight className="w-4 h-4 mr-2" />
                    Right
                    {currentAlignment === 'right' && <Check className="w-4 h-4 ml-auto" />}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              {/* Size */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Size
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {SIZE_PRESETS.map((preset) => (
                    <DropdownMenuItem
                      key={preset.label}
                      onClick={() => handleWidthChange(preset.width)}
                    >
                      {preset.label}
                      {currentWidth === preset.width && <Check className="w-4 h-4 ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => setShowCaptionEdit(true)}>
                <span className="w-4 h-4 mr-2 flex items-center justify-center text-xs">📝</span>
                Edit Caption
              </DropdownMenuItem>

              {content.url && (
                <DropdownMenuItem onClick={() => window.open(content.url, '_blank')}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Link
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={handleReset} className="text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Remove Bookmark
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

export default BookmarkBlock;
