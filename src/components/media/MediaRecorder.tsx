/**
 * MediaRecorder Component
 * 
 * UI for recording audio/video with controls for:
 * - Start/Stop/Pause recording
 * - Device selection
 * - Duration display
 * - Preview
 * - Transcription option
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Video,
  Mic,
  Square,
  Pause,
  Play,
  RotateCcw,
  Check,
  X,
  Settings,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useMediaRecorder, type RecordingMetadata } from '@/hooks/useMediaRecorder';
import { formatDuration } from '@/lib/media-utils';
import type { BlockContent } from '@/types';

export interface MediaRecorderProps {
  type: 'audio' | 'video';
  onSave: (content: Partial<BlockContent>) => void;
  onCancel: () => void;
  maxDuration?: number;
  showTranscriptionOption?: boolean;
  autoTranscribe?: boolean;
  className?: string;
}

export function MediaRecorder({
  type,
  onSave,
  onCancel,
  maxDuration = 300,
  showTranscriptionOption = true,
  autoTranscribe = true,
  className,
}: MediaRecorderProps) {
  const [transcribe, setTranscribe] = useState(autoTranscribe);
  const [showSettings, setShowSettings] = useState(false);

  const {
    state,
    error,
    isSupported,
    hasPermission,
    isRecording,
    isPaused,
    duration,
    recordedBlob,
    recordedUrl,
    metadata,
    availableDevices,
    selectedDeviceId,
    requestPermission,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    discardRecording,
    selectDevice,
    getDevices,
    previewStream,
    previewUrl,
  } = useMediaRecorder({
    type,
    maxDuration,
    onError: (err) => console.error('[MediaRecorder] Error:', err),
    onPermissionDenied: (err) => console.warn('[MediaRecorder] Permission denied:', err),
    onDurationLimitReached: () => console.log('[MediaRecorder] Max duration reached'),
  });

  // Get devices on mount
  useEffect(() => {
    getDevices();
  }, [getDevices]);

  // Handle save
  const handleSave = async () => {
    if (!recordedBlob || !metadata) return;

    let transcription: string | undefined;
    let transcriptionStatus: BlockContent['transcriptionStatus'];

    // Transcribe if enabled
    if (transcribe) {
      transcriptionStatus = 'processing';
      
      try {
        // Convert blob to base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = reader.result as string;
          const base64Data = base64.split(',')[1];

          // Call transcription API
          const response = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64Data,
              mimeType: metadata.mimeType,
            }),
          });

          const result = await response.json();

          if (result.success) {
            onSave({
              source: 'recorded',
              recordingType: type,
              url: recordedUrl || undefined,
              mimeType: metadata.mimeType,
              duration: metadata.duration,
              fileSize: metadata.size,
              recordedAt: metadata.timestamp,
              transcription: result.transcription,
              transcriptionStatus: 'completed',
            });
          } else {
            onSave({
              source: 'recorded',
              recordingType: type,
              url: recordedUrl || undefined,
              mimeType: metadata.mimeType,
              duration: metadata.duration,
              fileSize: metadata.size,
              recordedAt: metadata.timestamp,
              transcriptionStatus: 'failed',
              transcriptionError: result.error,
            });
          }
        };
        reader.readAsDataURL(recordedBlob);
        return; // The callback in onloadend will call onSave
      } catch (err) {
        console.error('[MediaRecorder] Transcription failed:', err);
        transcriptionStatus = 'failed';
      }
    }

    // Save without transcription
    onSave({
      source: 'recorded',
      recordingType: type,
      url: recordedUrl || undefined,
      mimeType: metadata?.mimeType,
      duration: metadata?.duration,
      fileSize: metadata?.size,
      recordedAt: metadata?.timestamp,
      transcriptionStatus,
    });
  };

  // Not supported
  if (!isSupported) {
    return (
      <div className={cn('p-4 border rounded-lg bg-destructive/10 text-destructive', className)}>
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          <span>Recording is not supported in this browser</span>
        </div>
      </div>
    );
  }

  // Error state
  if (state === 'error' && error) {
    return (
      <div className={cn('p-4 border rounded-lg bg-destructive/10 text-destructive', className)}>
        <div className="flex items-center gap-2 mb-3">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onCancel}>
          Close
        </Button>
      </div>
    );
  }

  // Requesting permission
  if (state === 'requesting-permission') {
    return (
      <div className={cn('p-6 border rounded-lg bg-muted/50 text-center', className)}>
        <Loader2 className="w-8 h-8 mx-auto animate-spin mb-3" />
        <p>Requesting {type === 'video' ? 'camera' : 'microphone'} permission...</p>
      </div>
    );
  }

  // Ready but no permission
  if (state === 'idle' || (state === 'ready' && !hasPermission)) {
    return (
      <div className={cn('p-6 border rounded-lg bg-muted/50 text-center', className)}>
        {type === 'video' ? (
          <Video className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        ) : (
          <Mic className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
        )}
        <p className="mb-4 text-muted-foreground">
          Click below to start recording {type}
        </p>
        <Button onClick={requestPermission}>
          {type === 'video' ? 'Enable Camera' : 'Enable Microphone'}
        </Button>
      </div>
    );
  }

  // Recording complete - show preview
  if (state === 'stopped' && recordedUrl) {
    return (
      <div className={cn('border rounded-lg overflow-hidden', className)}>
        {/* Preview */}
        <div className="relative bg-black aspect-video">
          {type === 'video' ? (
            <video 
              src={recordedUrl} 
              controls 
              className="w-full h-full object-contain"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white p-4">
                <Mic className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm opacity-70">Audio Recording</p>
                <p className="text-lg font-mono">{formatDuration(metadata?.duration || 0)}</p>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-4 bg-background border-t">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              {metadata && (
                <>
                  {formatDuration(metadata.duration)} • {(metadata.size / 1024 / 1024).toFixed(2)} MB
                </>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={discardRecording}>
                <RotateCcw className="w-4 h-4 mr-1" />
                Retake
              </Button>
              <Button variant="outline" size="sm" onClick={onCancel}>
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Check className="w-4 h-4 mr-1" />
                Save
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Recording in progress
  return (
    <div className={cn('border rounded-lg overflow-hidden', className)}>
      {/* Preview area */}
      <div className="relative bg-black aspect-video">
        {type === 'video' && previewUrl ? (
          <video 
            src={previewUrl} 
            autoPlay 
            muted 
            playsInline
            className="w-full h-full object-contain"
          />
        ) : type === 'audio' ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-white">
              <Mic className={cn(
                "w-16 h-16 mx-auto mb-4",
                isRecording && "animate-pulse text-red-500"
              )} />
              <p className="text-sm opacity-70">Recording Audio</p>
            </div>
          </div>
        ) : null}

        {/* Timer overlay */}
        <div className="absolute top-3 left-3 bg-black/70 text-white px-3 py-1 rounded-full text-sm font-mono">
          {formatDuration(duration)}
          {isPaused && <span className="ml-2 text-yellow-400">(Paused)</span>}
        </div>

        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-3 right-3 flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            REC
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 bg-background border-t">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Device selector */}
            {availableDevices.length > 1 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Settings className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {availableDevices.map((device) => (
                    <DropdownMenuItem
                      key={device.deviceId}
                      onClick={() => selectDevice(device.deviceId)}
                      className={selectedDeviceId === device.deviceId ? 'bg-accent' : ''}
                    >
                      {device.label || `Device ${device.deviceId.slice(0, 8)}`}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Transcription toggle */}
            {showTranscriptionOption && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={transcribe ? 'default' : 'ghost'}
                      size="sm"
                      onClick={() => setTranscribe(!transcribe)}
                    >
                      T
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {transcribe ? 'Transcription enabled' : 'Enable transcription'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Cancel */}
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>

            {/* Pause/Resume */}
            {isRecording && (
              <Button
                variant="outline"
                size="sm"
                onClick={isPaused ? resumeRecording : pauseRecording}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </Button>
            )}

            {/* Start/Stop */}
            {isRecording || isPaused ? (
              <Button variant="destructive" size="sm" onClick={stopRecording}>
                <Square className="w-4 h-4 mr-1" />
                Stop
              </Button>
            ) : (
              <Button size="sm" onClick={startRecording}>
                {type === 'video' ? <Video className="w-4 h-4 mr-1" /> : <Mic className="w-4 h-4 mr-1" />}
                Record
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MediaRecorder;
