/**
 * ImageBlock Component
 * 
 * Supports:
 * - URL-based image embed
 * - Image upload
 * - Resize controls
 * - Alt text for accessibility
 * - Caption support
 * - Image alignment (left, center, right)
 */

'use client';

import React, { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Image as ImageIcon,
  Link,
  Upload,
  X,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Loader2,
  ExternalLink,
  Maximize2,
  Check,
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
import type { BlockContent, BlockProperties } from '@/types';

export interface ImageBlockProps {
  blockId: string;
  content: BlockContent;
  properties?: BlockProperties;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onPropertiesChange?: (properties: BlockProperties) => void;
  workspaceId?: string;
}

type SourceMode = 'empty' | 'url' | 'upload' | 'preview';

const SIZE_PRESETS = [
  { label: 'Small', width: '25%' },
  { label: 'Medium', width: '50%' },
  { label: 'Large', width: '75%' },
  { label: 'Full', width: '100%' },
];

export function ImageBlock({
  blockId,
  content,
  properties,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onPropertiesChange,
  workspaceId,
}: ImageBlockProps) {
  const [mode, setMode] = useState<SourceMode>(() => {
    if (content.url) return 'preview';
    return 'empty';
  });
  const [urlInput, setUrlInput] = useState(content.url || '');
  const [captionInput, setCaptionInput] = useState(content.caption || '');
  const [altInput, setAltInput] = useState(content.alt || '');
  const [isLoading, setIsLoading] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showCaptionEdit, setShowCaptionEdit] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get current width from properties
  const currentWidth = properties?.width || '100%';
  const currentAlignment = properties?.alignment || 'center';

  // Handle URL submit
  const handleUrlSubmit = useCallback(() => {
    if (!urlInput.trim()) return;

    onContentChange({
      ...content,
      url: urlInput,
      source: 'url',
    });
    
    setMode('preview');
  }, [urlInput, content, onContentChange]);

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      console.error('[ImageBlock] Invalid file type:', file.type);
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('workspaceId', workspaceId || '');

      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success && result.url) {
        onContentChange({
          ...content,
          url: result.url,
          source: 'upload',
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
        });
        setMode('preview');
      } else {
        console.error('[ImageBlock] Upload failed:', result.error);
      }
    } catch (error) {
      console.error('[ImageBlock] Upload error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [content, workspaceId, onContentChange]);

  // Handle file input change
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  // Handle alignment change
  const handleAlignmentChange = useCallback((alignment: 'left' | 'center' | 'right') => {
    onPropertiesChange?.({
      ...properties,
      alignment,
    });
  }, [properties, onPropertiesChange]);

  // Handle width change
  const handleWidthChange = useCallback((width: string) => {
    onPropertiesChange?.({
      ...properties,
      width,
    });
  }, [properties, onPropertiesChange]);

  // Handle caption save
  const handleCaptionSave = useCallback(() => {
    onContentChange({
      ...content,
      caption: captionInput,
    });
    setShowCaptionEdit(false);
  }, [captionInput, content, onContentChange]);

  // Handle alt text save
  const handleAltSave = useCallback(() => {
    onContentChange({
      ...content,
      alt: altInput,
    });
  }, [altInput, content, onContentChange]);

  // Reset to empty
  const handleReset = useCallback(() => {
    setMode('empty');
    setUrlInput('');
    setCaptionInput('');
    setAltInput('');
    setImageLoaded(false);
    onContentChange({
      ...content,
      url: undefined,
      source: undefined,
      fileName: undefined,
      fileSize: undefined,
      mimeType: undefined,
      caption: undefined,
      alt: undefined,
    });
  }, [content, onContentChange]);

  // Empty state - show source options
  if (mode === 'empty') {
    return (
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-8 transition-colors',
          isFocused ? 'border-primary bg-primary/5' : 'border-muted-foreground/30',
        )}
        onClick={onFocus}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm text-muted-foreground mb-4">Add an image</p>

          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setMode('url')}>
              <Link className="w-4 h-4 mr-2" />
              URL
            </Button>
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-3">
            or drag and drop an image here
          </p>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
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
          <ImageIcon className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Add image URL</span>
        </div>

        <div className="flex gap-2">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste image URL..."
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

        <p className="text-xs text-muted-foreground mt-2">
          Supports direct image URLs (jpg, png, gif, webp, svg)
        </p>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="border rounded-lg p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Uploading image...</span>
      </div>
    );
  }

  // Preview mode
  return (
    <div
      className={cn(
        'transition-all group',
        currentAlignment === 'center' && 'flex flex-col items-center',
        currentAlignment === 'left' && 'mr-auto',
        currentAlignment === 'right' && 'ml-auto',
      )}
      style={{ width: currentWidth }}
      onClick={onFocus}
    >
      {/* Image container */}
      <div className={cn(
        'relative rounded-lg overflow-hidden',
        isFocused && 'ring-2 ring-primary',
      )}>
        {/* Image */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-muted animate-pulse" />
        )}
        <img
          src={content.url}
          alt={content.alt || ''}
          className={cn(
            'w-full h-auto object-contain transition-opacity',
            imageLoaded ? 'opacity-100' : 'opacity-0',
          )}
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            console.error('[ImageBlock] Failed to load image:', content.url);
            setImageLoaded(true); // Show broken image icon
          }}
        />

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
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-4 h-4 mr-2" />
                Upload New
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              {/* Alignment submenu */}
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ImageIcon className="w-4 h-4 mr-2" />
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
              
              {/* Size submenu */}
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
              
              <DropdownMenuItem onClick={() => {
                const alt = prompt('Enter alt text for accessibility:', content.alt || '');
                if (alt !== null) {
                  setAltInput(alt);
                  onContentChange({ ...content, alt });
                }
              }}>
                <span className="w-4 h-4 mr-2 flex items-center justify-center text-xs">♿</span>
                Alt Text
              </DropdownMenuItem>
              
              {content.url && (
                <DropdownMenuItem onClick={() => window.open(content.url, '_blank')}>
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Original
                </DropdownMenuItem>
              )}
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleReset} className="text-destructive">
                <X className="w-4 h-4 mr-2" />
                Remove Image
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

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
          <p className="mt-2 text-sm text-center text-muted-foreground">
            {content.caption}
          </p>
        )
      )}

      {/* Hidden file input for upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

export default ImageBlock;
