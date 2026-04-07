/**
 * VideoBlock Component
 * 
 * Supports:
 * - YouTube/Vimeo video embeds
 * - Direct video URLs
 * - Video recording from camera
 * - Transcription display
 */

'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Video,
  Youtube,
  Link,
  Camera,
  FileText,
  Loader2,
  Play,
  ExternalLink,
  Copy,
  Check,
  X,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { MediaRecorder } from '@/components/media/MediaRecorder';
import {
  parseVideoUrl,
  formatDuration,
  formatFileSize,
} from '@/lib/media-utils';
import type { BlockContent } from '@/types';

export interface VideoBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  workspaceId?: string;
}

type SourceMode = 'empty' | 'url' | 'record' | 'preview';

export function VideoBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  workspaceId,
}: VideoBlockProps) {
  const [mode, setMode] = useState<SourceMode>(() => {
    if (content.url || content.embedUrl) return 'preview';
    return 'empty';
  });
  const [urlInput, setUrlInput] = useState(content.url || '');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedTranscription, setCopiedTranscription] = useState(false);
  const [showTranscription, setShowTranscription] = useState(false);

  // Parse video info
  const videoInfo = content.url ? parseVideoUrl(content.url) : null;

  // Handle URL submit
  const handleUrlSubmit = useCallback(() => {
    if (!urlInput.trim()) return;

    const parsed = parseVideoUrl(urlInput);
    
    onContentChange({
      ...content,
      url: urlInput,
      source: 'url',
      platform: parsed.platform === 'unknown' ? 'direct' : parsed.platform,
      embedUrl: parsed.embedUrl || undefined,
      thumbnailUrl: parsed.thumbnailUrl || undefined,
    });
    
    setMode('preview');
  }, [urlInput, content, onContentChange]);

  // Handle recording save
  const handleRecordingSave = useCallback((recordedContent: Partial<BlockContent>) => {
    onContentChange({
      ...content,
      ...recordedContent,
    });
    setMode('preview');
  }, [content, onContentChange]);

  // Handle transcription copy
  const handleCopyTranscription = useCallback(async () => {
    if (content.transcription) {
      await navigator.clipboard.writeText(content.transcription);
      setCopiedTranscription(true);
      setTimeout(() => setCopiedTranscription(false), 2000);
    }
  }, [content.transcription]);

  // Reset to empty
  const handleReset = useCallback(() => {
    setMode('empty');
    setUrlInput('');
    onContentChange({
      ...content,
      url: undefined,
      embedUrl: undefined,
      platform: undefined,
      source: undefined,
      thumbnailUrl: undefined,
      transcription: undefined,
      transcriptionStatus: undefined,
      duration: undefined,
      fileSize: undefined,
      recordedAt: undefined,
      recordingType: undefined,
    });
  }, [content, onContentChange]);

  // Empty state - show source options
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
          <Video className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm text-muted-foreground mb-4">Add a video</p>

          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setMode('url')}>
              <Link className="w-4 h-4 mr-2" />
              URL
            </Button>
            <Button variant="outline" size="sm" onClick={() => setMode('record')}>
              <Camera className="w-4 h-4 mr-2" />
              Record
            </Button>
          </div>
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
          <Youtube className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Add video URL</span>
        </div>

        <div className="flex gap-2">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste YouTube, Vimeo, or direct video URL..."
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
          Supports YouTube, Vimeo, Loom, or direct video files
        </p>
      </div>
    );
  }

  // Recording mode
  if (mode === 'record') {
    return (
      <div className="border rounded-lg overflow-hidden">
        <MediaRecorder
          type="video"
          onSave={handleRecordingSave}
          onCancel={() => setMode('empty')}
          maxDuration={300}
          showTranscriptionOption
        />
      </div>
    );
  }

  // Preview mode
  return (
    <div
      className={cn(
        'border rounded-lg overflow-hidden transition-all',
        isFocused && 'ring-2 ring-primary',
      )}
      onClick={onFocus}
    >
      {/* Video Player */}
      <div className="relative bg-black aspect-video">
        {content.embedUrl ? (
          // Embed (YouTube, Vimeo, etc.)
          <iframe
            src={content.embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : content.url && videoInfo?.platform === 'direct' ? (
          // Direct video file
          <video
            src={content.url}
            controls
            className="w-full h-full object-contain"
          />
        ) : (
          // Fallback - show URL
          <div className="flex items-center justify-center h-full">
            <a
              href={content.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-white hover:underline"
            >
              <Play className="w-8 h-8" />
              <span>Open video</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>

      {/* Video Info */}
      <div className="p-3 bg-muted/30 border-t">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {content.platform && (
              <span className="capitalize">{content.platform}</span>
            )}
            {content.duration && (
              <span>• {formatDuration(content.duration)}</span>
            )}
            {content.fileSize && (
              <span>• {formatFileSize(content.fileSize)}</span>
            )}
            {content.source === 'recorded' && (
              <span className="text-primary">• Recorded</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {/* Transcription toggle */}
            {content.transcription && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTranscription(!showTranscription)}
              >
                <FileText className="w-4 h-4" />
              </Button>
            )}

            {/* Options menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  •••
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setMode('url')}>
                  <Link className="w-4 h-4 mr-2" />
                  Change URL
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setMode('record')}>
                  <Camera className="w-4 h-4 mr-2" />
                  Record New
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleReset} className="text-destructive">
                  <X className="w-4 h-4 mr-2" />
                  Remove Video
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Transcription */}
        {showTranscription && content.transcription && (
          <div className="mt-3 p-3 bg-background rounded border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Transcription</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyTranscription}
              >
                {copiedTranscription ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {content.transcription}
            </p>
          </div>
        )}

        {/* Transcription status */}
        {content.transcriptionStatus === 'processing' && (
          <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Transcribing audio...</span>
          </div>
        )}

        {content.transcriptionStatus === 'failed' && (
          <div className="mt-2 text-sm text-destructive">
            Transcription failed: {content.transcriptionError || 'Unknown error'}
          </div>
        )}

        {/* Caption */}
        {content.caption && (
          <p className="mt-2 text-sm text-center text-muted-foreground">
            {content.caption}
          </p>
        )}
      </div>
    </div>
  );
}

export default VideoBlock;
