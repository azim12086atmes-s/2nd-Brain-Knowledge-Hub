/**
 * AudioBlock Component
 * 
 * Supports:
 * - Spotify/SoundCloud audio embeds
 * - Direct audio URLs
 * - Audio recording from microphone
 * - Transcription display
 */

'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Mic,
  Music,
  Link,
  FileText,
  Loader2,
  Play,
  Pause,
  ExternalLink,
  Copy,
  Check,
  X,
  Volume2,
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
  parseAudioUrl,
  formatDuration,
  formatFileSize,
} from '@/lib/media-utils';
import type { BlockContent } from '@/types';

export interface AudioBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  workspaceId?: string;
}

type SourceMode = 'empty' | 'url' | 'record' | 'preview';

export function AudioBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  workspaceId,
}: AudioBlockProps) {
  const [mode, setMode] = useState<SourceMode>(() => {
    if (content.url || content.embedUrl) return 'preview';
    return 'empty';
  });
  const [urlInput, setUrlInput] = useState(content.url || '');
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedTranscription, setCopiedTranscription] = useState(false);
  const [showTranscription, setShowTranscription] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);

  // Parse audio info
  const audioInfo = content.url ? parseAudioUrl(content.url) : null;

  // Handle URL submit
  const handleUrlSubmit = useCallback(() => {
    if (!urlInput.trim()) return;

    const parsed = parseAudioUrl(urlInput);
    
    onContentChange({
      ...content,
      url: urlInput,
      source: 'url',
      platform: parsed.platform === 'unknown' ? 'direct' : parsed.platform,
      embedUrl: parsed.embedUrl || undefined,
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

  // Handle play/pause
  const handlePlayPause = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [isPlaying]);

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
          <Mic className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-sm text-muted-foreground mb-4">Add audio</p>

          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setMode('url')}>
              <Link className="w-4 h-4 mr-2" />
              URL
            </Button>
            <Button variant="outline" size="sm" onClick={() => setMode('record')}>
              <Mic className="w-4 h-4 mr-2" />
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
          <Music className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Add audio URL</span>
        </div>

        <div className="flex gap-2">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste Spotify, SoundCloud, or direct audio URL..."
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
          Supports Spotify, SoundCloud, or direct audio files (MP3, WAV, etc.)
        </p>
      </div>
    );
  }

  // Recording mode
  if (mode === 'record') {
    return (
      <div className="border rounded-lg overflow-hidden">
        <MediaRecorder
          type="audio"
          onSave={handleRecordingSave}
          onCancel={() => setMode('empty')}
          maxDuration={600} // 10 minutes for audio
          showTranscriptionOption
        />
      </div>
    );
  }

  // Preview mode
  return (
    <div
      className={cn(
        'border rounded-lg p-4 transition-all',
        isFocused && 'ring-2 ring-primary',
      )}
      onClick={onFocus}
    >
      {/* Audio Player */}
      <div className="flex items-center gap-4">
        {/* Play button */}
        <Button
          variant="outline"
          size="icon"
          className="w-12 h-12 rounded-full"
          onClick={handlePlayPause}
          disabled={!content.url && !content.embedUrl}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5 ml-0.5" />
          )}
        </Button>

        {/* Audio info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {content.platform === 'spotify' ? (
              <Volume2 className="w-4 h-4 text-green-500" />
            ) : (
              <Music className="w-4 h-4 text-muted-foreground" />
            )}
            <span className="font-medium truncate">
              {content.caption || content.fileName || 'Audio Recording'}
            </span>
          </div>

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
        </div>

        {/* Actions */}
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
                <Mic className="w-4 h-4 mr-2" />
                Record New
              </DropdownMenuItem>
              {content.url && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => window.open(content.url, '_blank')}>
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open in New Tab
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleReset} className="text-destructive">
                <X className="w-4 h-4 mr-2" />
                Remove Audio
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Hidden audio element for playback */}
      {content.url && !content.embedUrl && (
        <audio
          ref={audioRef}
          src={content.url}
          onEnded={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="hidden"
        />
      )}

      {/* Spotify embed */}
      {content.platform === 'spotify' && content.embedUrl && (
        <div className="mt-4">
          <iframe
            src={content.embedUrl}
            width="100%"
            height="152"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="rounded-lg"
          />
        </div>
      )}

      {/* SoundCloud embed */}
      {content.platform === 'soundcloud' && content.embedUrl && (
        <div className="mt-4">
          <iframe
            src={content.embedUrl}
            width="100%"
            height="166"
            frameBorder="0"
            allow="autoplay"
            loading="lazy"
            className="rounded-lg"
          />
        </div>
      )}

      {/* Transcription */}
      {showTranscription && content.transcription && (
        <div className="mt-4 p-3 bg-muted/30 rounded border">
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
        <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Transcribing audio...</span>
        </div>
      )}

      {content.transcriptionStatus === 'failed' && (
        <div className="mt-3 text-sm text-destructive">
          Transcription failed: {content.transcriptionError || 'Unknown error'}
        </div>
      )}
    </div>
  );
}

export default AudioBlock;
