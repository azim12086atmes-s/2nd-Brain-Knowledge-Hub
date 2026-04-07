/**
 * useMediaRecorder Hook
 * 
 * A comprehensive hook for recording audio and video with the MediaRecorder API.
 * Handles permissions, device selection, recording state, and error recovery.
 */

'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  isMediaRecorderSupported,
  isGetUserMediaSupported,
  getSupportedMimeType,
  requestMediaPermission,
  recordingQualities,
  type RecordingQuality,
} from '@/lib/media-utils';

export type RecordingType = 'audio' | 'video';
export type RecordingState = 'idle' | 'requesting-permission' | 'ready' | 'recording' | 'paused' | 'stopped' | 'error';

export interface UseMediaRecorderOptions {
  type: RecordingType;
  quality?: 'low' | 'medium' | 'high';
  maxDuration?: number; // in seconds
  autoStop?: boolean;
  deviceId?: string;
  onError?: (error: string) => void;
  onPermissionDenied?: (error: string) => void;
  onRecordingComplete?: (blob: Blob, metadata: RecordingMetadata) => void;
  onDurationLimitReached?: () => void;
}

export interface RecordingMetadata {
  duration: number;
  size: number;
  type: RecordingType;
  mimeType: string;
  timestamp: string;
  deviceId?: string;
}

export interface UseMediaRecorderReturn {
  // State
  state: RecordingState;
  error: string | null;
  isSupported: boolean;
  hasPermission: boolean | null;
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  
  // Recorded data
  recordedBlob: Blob | null;
  recordedUrl: string | null;
  metadata: RecordingMetadata | null;
  
  // Devices
  availableDevices: MediaDeviceInfo[];
  selectedDeviceId: string | null;
  
  // Actions
  requestPermission: () => Promise<boolean>;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  discardRecording: () => void;
  selectDevice: (deviceId: string) => void;
  getDevices: () => Promise<void>;
  
  // Preview
  previewStream: MediaStream | null;
  previewUrl: string | null;
}

export function useMediaRecorder(options: UseMediaRecorderOptions): UseMediaRecorderReturn {
  const {
    type,
    quality = 'medium',
    maxDuration = 300, // 5 minutes default
    autoStop = true,
    deviceId,
    onError,
    onPermissionDenied,
    onRecordingComplete,
    onDurationLimitReached,
  } = options;

  // State
  const [state, setState] = useState<RecordingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [duration, setDuration] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<RecordingMetadata | null>(null);
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(deviceId || null);
  const [previewStream, setPreviewStream] = useState<MediaStream | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const maxDurationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isSupported = isMediaRecorderSupported() && isGetUserMediaSupported();
  const isRecording = state === 'recording';
  const isPaused = state === 'paused';

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Stop all tracks
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      // Clear intervals
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      
      if (maxDurationTimeoutRef.current) {
        clearTimeout(maxDurationTimeoutRef.current);
      }
      
      // Revoke object URL
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
      
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [recordedUrl, previewUrl]);

  /**
   * Get available media devices
   */
  const getDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const filtered = devices.filter(d => 
        type === 'video' ? d.kind === 'videoinput' : d.kind === 'audioinput'
      );
      setAvailableDevices(filtered);
    } catch (err) {
      console.error('[useMediaRecorder] Failed to get devices:', err);
    }
  }, [type]);

  /**
   * Request camera/microphone permission
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      const errorMsg = 'Media recording is not supported in this browser';
      setError(errorMsg);
      setState('error');
      onError?.(errorMsg);
      return false;
    }

    setState('requesting-permission');
    setError(null);

    try {
      const permissionType = type === 'video' ? 'camera' : 'microphone';
      const result = await requestMediaPermission(type === 'video' ? 'camera' : 'microphone');

      if (result.granted) {
        setHasPermission(true);
        setState('ready');
        await getDevices();
        return true;
      } else {
        setHasPermission(false);
        setState('error');
        setError(result.error || 'Permission denied');
        onPermissionDenied?.(result.error || 'Permission denied');
        return false;
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Permission request failed';
      setError(errorMsg);
      setState('error');
      setHasPermission(false);
      onError?.(errorMsg);
      onPermissionDenied?.(errorMsg);
      return false;
    }
  }, [isSupported, type, getDevices, onError, onPermissionDenied]);

  /**
   * Start recording
   */
  const startRecording = useCallback(async () => {
    if (!isSupported) {
      const errorMsg = 'Media recording is not supported';
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    // Request permission if needed
    if (hasPermission === null || hasPermission === false) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      // Get supported MIME type
      const mimeType = getSupportedMimeType(type);
      
      if (!mimeType) {
        const errorMsg = 'No supported recording format found';
        setError(errorMsg);
        setState('error');
        onError?.(errorMsg);
        return;
      }

      // Get quality settings
      const qualitySettings: RecordingQuality = recordingQualities[quality] || recordingQualities.medium;

      // Build constraints
      const constraints: MediaStreamConstraints = {
        audio: type === 'audio' || type === 'video',
        video: type === 'video' ? {
          width: { ideal: qualitySettings.width },
          height: { ideal: qualitySettings.height },
          frameRate: { ideal: qualitySettings.frameRate },
          deviceId: selectedDeviceId ? { exact: selectedDeviceId } : undefined,
        } : false,
      };

      // Get media stream
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      // Set preview for video
      if (type === 'video') {
        setPreviewStream(stream);
        setPreviewUrl(URL.createObjectURL(stream));
      }

      // Create MediaRecorder
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: qualitySettings.videoBitsPerSecond,
        audioBitsPerSecond: qualitySettings.audioBitsPerSecond,
      });

      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      // Handle data available
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      // Handle recording stop
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const recordingMetadata: RecordingMetadata = {
          duration: duration,
          size: blob.size,
          type,
          mimeType,
          timestamp: new Date().toISOString(),
          deviceId: selectedDeviceId || undefined,
        };

        setRecordedBlob(blob);
        setRecordedUrl(url);
        setMetadata(recordingMetadata);
        setState('stopped');

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        setPreviewStream(null);
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
          setPreviewUrl(null);
        }

        // Callback
        onRecordingComplete?.(blob, recordingMetadata);
      };

      // Handle errors
      recorder.onerror = (event) => {
        const errorMsg = `Recording error: ${(event as ErrorEvent).message}`;
        setError(errorMsg);
        setState('error');
        onError?.(errorMsg);
      };

      // Start recording
      recorder.start(1000); // Collect data every second
      startTimeRef.current = Date.now();
      setState('recording');
      setDuration(0);
      setRecordedBlob(null);
      setRecordedUrl(null);
      setMetadata(null);

      // Start duration timer
      durationIntervalRef.current = setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 1;
          return newDuration;
        });
      }, 1000);

      // Set max duration timeout
      if (autoStop && maxDuration > 0) {
        maxDurationTimeoutRef.current = setTimeout(() => {
          if (mediaRecorderRef.current?.state === 'recording') {
            // Stop recording inline to avoid circular dependency
            mediaRecorderRef.current.stop();
            if (durationIntervalRef.current) {
              clearInterval(durationIntervalRef.current);
              durationIntervalRef.current = null;
            }
            maxDurationTimeoutRef.current = null;
            onDurationLimitReached?.();
          }
        }, maxDuration * 1000);
      }

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to start recording';
      setError(errorMsg);
      setState('error');
      onError?.(errorMsg);
    }
  }, [
    isSupported, 
    hasPermission, 
    type, 
    quality, 
    selectedDeviceId, 
    maxDuration, 
    autoStop, 
    duration,
    previewUrl,
    requestPermission, 
    onError, 
    onRecordingComplete, 
    onDurationLimitReached
  ]);

  /**
   * Stop recording
   */
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Clear timers
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    if (maxDurationTimeoutRef.current) {
      clearTimeout(maxDurationTimeoutRef.current);
      maxDurationTimeoutRef.current = null;
    }
  }, []);

  /**
   * Pause recording
   */
  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setState('paused');

      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
    }
  }, []);

  /**
   * Resume recording
   */
  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setState('recording');

      // Resume duration timer
      durationIntervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
  }, []);

  /**
   * Discard recording
   */
  const discardRecording = useCallback(() => {
    // Stop any active recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Clear stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Clear timers
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
    }

    if (maxDurationTimeoutRef.current) {
      clearTimeout(maxDurationTimeoutRef.current);
    }

    // Revoke URLs
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    // Reset state
    setState(hasPermission ? 'ready' : 'idle');
    setRecordedBlob(null);
    setRecordedUrl(null);
    setMetadata(null);
    setDuration(0);
    setPreviewStream(null);
    setPreviewUrl(null);
    setError(null);
    chunksRef.current = [];
  }, [hasPermission, recordedUrl, previewUrl]);

  /**
   * Select device
   */
  const selectDevice = useCallback((newDeviceId: string) => {
    setSelectedDeviceId(newDeviceId);
  }, []);

  return {
    // State
    state,
    error,
    isSupported,
    hasPermission,
    isRecording,
    isPaused,
    duration,

    // Recorded data
    recordedBlob,
    recordedUrl,
    metadata,

    // Devices
    availableDevices,
    selectedDeviceId,

    // Actions
    requestPermission,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    discardRecording,
    selectDevice,
    getDevices,

    // Preview
    previewStream,
    previewUrl,
  };
}

export default useMediaRecorder;
