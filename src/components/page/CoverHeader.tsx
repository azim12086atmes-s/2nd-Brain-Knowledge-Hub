'use client';

import React, { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Image as ImageIcon,
  Plus,
  Upload,
  Link,
  Sparkles,
  RefreshCw,
  Trash2,
  MoveVertical,
  MoreHorizontal,
  Smile,
} from 'lucide-react';
import type { Page } from '@/types';

interface CoverHeaderProps {
  page: Page;
  onUpdatePage: (pageId: string, updates: Partial<Page>) => void;
  className?: string;
}

// Header background presets
const headerBackgroundPresets = [
  { name: 'None (Transparent)', value: 'transparent' },
  { name: 'White', value: '#ffffff' },
  { name: 'Light Gray', value: '#f5f5f5' },
  { name: 'Dark Gray', value: '#374151' },
  { name: 'Black', value: '#1f2937' },
];

export function CoverHeader({ page, onUpdatePage, className }: CoverHeaderProps) {
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [imagePosition, setImagePosition] = useState(50);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const coverImage = page.coverImage;
  const headerBg = page.headerBackground || 'transparent';

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      onUpdatePage(page.id, { coverImage: dataUrl });
    };
    reader.readAsDataURL(file);
  }, [page.id, onUpdatePage]);

  // Handle URL input
  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      onUpdatePage(page.id, { coverImage: urlInput.trim() });
      setUrlInput('');
      setShowUrlDialog(false);
    }
  }, [page.id, urlInput, onUpdatePage]);

  // Handle AI image generation
  const handleAIGenerate = useCallback(async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        onUpdatePage(page.id, { coverImage: data.imageUrl });
        setAiPrompt('');
        setShowAIDialog(false);
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [aiPrompt, page.id, onUpdatePage]);

  // Handle remove cover
  const handleRemove = useCallback(() => {
    onUpdatePage(page.id, { coverImage: null });
  }, [page.id, onUpdatePage]);

  // Handle icon change
  const handleIconChange = () => {
    const emoji = prompt('Enter an emoji for the page icon:', page.icon || '📄');
    if (emoji !== null) {
      onUpdatePage(page.id, { icon: emoji });
    }
  };

  // Handle header background change
  const handleHeaderBgChange = (value: string) => {
    onUpdatePage(page.id, { headerBackground: value });
  };

  // Mouse move for reposition
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isRepositioning || !coverImage) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const percentage = Math.max(0, Math.min(100, (y / rect.height) * 100));
    setImagePosition(percentage);
  }, [isRepositioning, coverImage]);

  const handleMouseUp = useCallback(() => {
    setIsRepositioning(false);
  }, []);

  return (
    <div className={cn('relative', className)}>
      {/* Cover Image Area */}
      {coverImage ? (
        <div
          className="relative h-32 md:h-48 w-full overflow-hidden group"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Cover Image */}
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-200"
            style={{
              backgroundImage: `url(${coverImage})`,
              backgroundPosition: `center ${imagePosition}%`,
            }}
          />

          {/* Controls overlay */}
          <div className={cn(
            'absolute inset-0 flex items-start justify-end p-2 gap-2',
            'opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity',
            'bg-gradient-to-b from-black/30 to-transparent'
          )}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="h-8 bg-white/90 hover:bg-white">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Change image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowUrlDialog(true)}>
                  <Link className="h-4 w-4 mr-2" />
                  Paste URL
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowAIDialog(true)}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate with AI
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsRepositioning(true)}>
                  <MoveVertical className="h-4 w-4 mr-2" />
                  Reposition
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleRemove} className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove cover
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Repositioning indicator */}
          {isRepositioning && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <div className="text-white text-sm bg-black/50 px-3 py-1.5 rounded-md">
                Drag to reposition • Click anywhere to save
              </div>
            </div>
          )}
        </div>
      ) : (
        /* No cover - empty space, cover options are in icon menu */
        null
      )}

      {/* Page Header - Icon and Title (overlaps cover) */}
      <div 
        className={cn(
          'relative px-4 md:px-8 lg:px-16 py-4 md:py-6 transition-colors duration-200',
          coverImage && 'pt-2' // Less padding when there's a cover
        )}
        style={{ 
          backgroundColor: headerBg === 'transparent' ? undefined : headerBg,
        }}
      >
        {/* Icon - Positioned to overlap cover */}
        <div className={cn(
          'relative mb-2',
          coverImage && '-mt-10 md:-mt-12' // Pull up to overlap cover
        )}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'text-4xl md:text-6xl rounded-lg p-1 md:p-2 transition-colors hover:bg-muted/50',
                  coverImage && 'bg-background/80 backdrop-blur-sm shadow-sm'
                )}
              >
                {page.icon || '📄'}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={handleIconChange}>
                <Smile className="h-4 w-4 mr-2" />
                Change emoji
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onUpdatePage(page.id, { icon: null })}>
                <Trash2 className="h-4 w-4 mr-2" />
                Remove icon
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {/* Cover options */}
              {coverImage ? (
                <>
                  <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    Change cover
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowUrlDialog(true)}>
                    <Link className="h-4 w-4 mr-2" />
                    Cover from URL
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowAIDialog(true)}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate cover
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleRemove} className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove cover
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    Add cover
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowUrlDialog(true)}>
                    <Link className="h-4 w-4 mr-2" />
                    Cover from URL
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setShowAIDialog(true)}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate cover
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Title and Header Controls */}
        <div className="flex items-start gap-2">
          {/* Title */}
          <h1
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => {
              const newTitle = e.currentTarget.textContent?.trim() || 'Untitled';
              onUpdatePage(page.id, { title: newTitle });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            className="text-2xl md:text-4xl font-bold outline-none bg-transparent border-none focus:outline-none flex-1"
          >
            {page.title}
          </h1>

          {/* Header Background Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
              >
                <ImageIcon className="h-4 w-4 mr-1" />
                Header
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Background
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-48 max-h-64 overflow-y-auto">
                  {headerBackgroundPresets.map((preset) => (
                    <DropdownMenuItem
                      key={preset.value}
                      onClick={() => handleHeaderBgChange(preset.value)}
                    >
                      <div className="flex items-center gap-2">
                        {preset.value === 'transparent' ? (
                          <div className="h-4 w-4 rounded border border-border bg-muted" />
                        ) : (
                          <div 
                            className="h-4 w-4 rounded border border-border"
                            style={{ backgroundColor: preset.value }}
                          />
                        )}
                        <span>{preset.name}</span>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
      />

      {/* URL Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add image from URL</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="https://example.com/image.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleUrlSubmit();
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUrlDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUrlSubmit}>Add image</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Generation Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Generate cover image with AI</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Describe the image you want..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !isGenerating) handleAIGenerate();
              }}
            />
            <p className="text-xs text-muted-foreground mt-2">
              Example: "A serene mountain landscape at sunset"
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAIDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleAIGenerate} disabled={isGenerating || !aiPrompt.trim()}>
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CoverHeader;
