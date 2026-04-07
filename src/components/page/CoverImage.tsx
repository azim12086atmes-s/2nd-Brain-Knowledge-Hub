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
  Upload,
  Link,
  Sparkles,
  RefreshCw,
  Trash2,
  MoveVertical,
  MoreHorizontal,
} from 'lucide-react';

interface CoverImageProps {
  coverImage?: string | null;
  onChange: (coverImage: string | null) => void;
  className?: string;
}

export function CoverImage({ coverImage, onChange, className }: CoverImageProps) {
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRepositioning, setIsRepositioning] = useState(false);
  const [imagePosition, setImagePosition] = useState(50); // percentage
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    // For now, convert to base64 data URL
    // In production, you'd upload to a storage service
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      onChange(dataUrl);
    };
    reader.readAsDataURL(file);
  }, [onChange]);

  // Handle drag and drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  }, [handleFileUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  // Handle URL input
  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      onChange(urlInput.trim());
      setUrlInput('');
      setShowUrlDialog(false);
    }
  }, [urlInput, onChange]);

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
        onChange(data.imageUrl);
        setAiPrompt('');
        setShowAIDialog(false);
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [aiPrompt, onChange]);

  // Handle remove cover
  const handleRemove = useCallback(() => {
    onChange(null);
  }, [onChange]);

  // Handle reposition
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

  // No cover image - show add button
  if (!coverImage) {
    return (
      <div className={cn('mb-4', className)}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              Add cover
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Upload image
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowUrlDialog(true)}>
              <Link className="h-4 w-4 mr-2" />
              Paste URL
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShowAIDialog(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate with AI
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              handleFileUpload(file);
            }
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
                  if (e.key === 'Enter') {
                    handleUrlSubmit();
                  }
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
                  if (e.key === 'Enter' && !isGenerating) {
                    handleAIGenerate();
                  }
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

  // Show cover image with controls
  return (
    <div
      className={cn('relative group w-full h-48 mb-4 rounded-lg overflow-hidden bg-muted', className)}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Cover image */}
      <div
        className="w-full h-full bg-cover bg-center transition-all duration-200"
        style={{
          backgroundImage: `url(${coverImage})`,
          backgroundPosition: `center ${imagePosition}%`,
        }}
      />

      {/* Controls overlay */}
      <div
        className={cn(
          'absolute inset-0 flex items-start justify-end p-2 gap-2',
          'opacity-0 group-hover:opacity-100 transition-opacity',
          'bg-gradient-to-b from-black/30 to-transparent'
        )}
      >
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

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFileUpload(file);
          }
        }}
      />

      {/* URL Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change image URL</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="https://example.com/image.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUrlSubmit();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUrlDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUrlSubmit}>Change image</Button>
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
                if (e.key === 'Enter' && !isGenerating) {
                  handleAIGenerate();
                }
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

export default CoverImage;
