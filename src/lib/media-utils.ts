/**
 * Media Utilities
 * Helper functions for video, audio, and recording features
 */

// ============================================
// URL PARSING & PLATFORM DETECTION
// ============================================

export interface ParsedVideoUrl {
  platform: 'youtube' | 'vimeo' | 'loom' | 'wistia' | 'direct' | 'unknown';
  videoId: string | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
}

export interface ParsedAudioUrl {
  platform: 'spotify' | 'soundcloud' | 'apple-music' | 'direct' | 'unknown';
  audioId: string | null;
  embedUrl: string | null;
}

/**
 * Parse a YouTube URL to extract video ID and embed URL
 */
export function parseYouTubeUrl(url: string): ParsedVideoUrl | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const videoId = match[1];
      return {
        platform: 'youtube',
        videoId,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      };
    }
  }
  return null;
}

/**
 * Parse a Vimeo URL to extract video ID and embed URL
 */
export function parseVimeoUrl(url: string): ParsedVideoUrl | null {
  const patterns = [
    /vimeo\.com\/(\d+)/,
    /vimeo\.com\/embed\/(\d+)/,
    /player\.vimeo\.com\/video\/(\d+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const videoId = match[1];
      return {
        platform: 'vimeo',
        videoId,
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
        thumbnailUrl: null, // Vimeo thumbnails require API call
      };
    }
  }
  return null;
}

/**
 * Parse Loom URL
 */
export function parseLoomUrl(url: string): ParsedVideoUrl | null {
  const match = url.match(/loom\.com\/share\/([a-f0-9]+)/);
  if (match) {
    const videoId = match[1];
    return {
      platform: 'loom',
      videoId,
      embedUrl: `https://www.loom.com/embed/${videoId}`,
      thumbnailUrl: null,
    };
  }
  return null;
}

/**
 * Parse any video URL and return platform info
 */
export function parseVideoUrl(url: string): ParsedVideoUrl {
  return (
    parseYouTubeUrl(url) ||
    parseVimeoUrl(url) ||
    parseLoomUrl(url) || {
      platform: 'direct' as const,
      videoId: null,
      embedUrl: url,
      thumbnailUrl: null,
    }
  );
}

/**
 * Parse Spotify URL
 */
export function parseSpotifyUrl(url: string): ParsedAudioUrl | null {
  const patterns = [
    /spotify\.com\/track\/([a-zA-Z0-9]+)/,
    /spotify\.com\/album\/([a-zA-Z0-9]+)/,
    /spotify\.com\/playlist\/([a-zA-Z0-9]+)/,
    /spotify\.com\/episode\/([a-zA-Z0-9]+)/,
    /spotify\.com\/show\/([a-zA-Z0-9]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const audioId = match[1];
      const type = url.includes('/track/') ? 'track' : 
                   url.includes('/album/') ? 'album' :
                   url.includes('/playlist/') ? 'playlist' :
                   url.includes('/episode/') ? 'episode' : 'show';
      return {
        platform: 'spotify',
        audioId,
        embedUrl: `https://open.spotify.com/embed/${type}/${audioId}`,
      };
    }
  }
  return null;
}

/**
 * Parse SoundCloud URL
 */
export function parseSoundCloudUrl(url: string): ParsedAudioUrl | null {
  if (url.includes('soundcloud.com')) {
    return {
      platform: 'soundcloud',
      audioId: null,
      embedUrl: `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}`,
    };
  }
  return null;
}

/**
 * Parse any audio URL and return platform info
 */
export function parseAudioUrl(url: string): ParsedAudioUrl {
  return (
    parseSpotifyUrl(url) ||
    parseSoundCloudUrl(url) || {
      platform: 'direct' as const,
      audioId: null,
      embedUrl: url,
    }
  );
}

// ============================================
// FILE UTILITIES
// ============================================

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Format duration for display (seconds to MM:SS or HH:MM:SS)
 */
export function formatDuration(seconds: number): string {
  if (!seconds || isNaN(seconds)) return '0:00';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Parse duration string (MM:SS or HH:MM:SS) to seconds
 */
export function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map(Number);
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

/**
 * Get file extension from filename or URL
 */
export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

/**
 * Check if file is a video
 */
export function isVideoFile(filename: string): boolean {
  const videoExtensions = ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv', 'm4v'];
  return videoExtensions.includes(getFileExtension(filename));
}

/**
 * Check if file is an audio file
 */
export function isAudioFile(filename: string): boolean {
  const audioExtensions = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'wma', 'webm'];
  return audioExtensions.includes(getFileExtension(filename));
}

/**
 * Check if file is an image
 */
export function isImageFile(filename: string): boolean {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'];
  return imageExtensions.includes(getFileExtension(filename));
}

/**
 * Get MIME type from file extension
 */
export function getMimeType(filename: string): string {
  const ext = getFileExtension(filename);
  const mimeTypes: Record<string, string> = {
    // Video
    mp4: 'video/mp4',
    webm: 'video/webm',
    ogg: 'video/ogg',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
    // Audio
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    m4a: 'audio/mp4',
    flac: 'audio/flac',
    aac: 'audio/aac',
    // Image
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

// ============================================
// MEDIA RECORDER UTILITIES
// ============================================

/**
 * Check if browser supports MediaRecorder
 */
export function isMediaRecorderSupported(): boolean {
  return typeof MediaRecorder !== 'undefined';
}

/**
 * Check if browser supports getUserMedia
 */
export function isGetUserMediaSupported(): boolean {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

/**
 * Check if browser supports screen capture
 */
export function isScreenCaptureSupported(): boolean {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
}

/**
 * Get supported MIME type for recording
 */
export function getSupportedMimeType(type: 'video' | 'audio'): string | null {
  const videoTypes = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  
  const audioTypes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  
  const types = type === 'video' ? videoTypes : audioTypes;
  
  if (typeof MediaRecorder === 'undefined') {
    return null;
  }
  
  for (const mimeType of types) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  
  return null;
}

/**
 * Get available media devices
 */
export async function getMediaDevices(): Promise<{
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
}> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    return { cameras: [], microphones: [], speakers: [] };
  }
  
  const devices = await navigator.mediaDevices.enumerateDevices();
  
  return {
    cameras: devices.filter(d => d.kind === 'videoinput'),
    microphones: devices.filter(d => d.kind === 'audioinput'),
    speakers: devices.filter(d => d.kind === 'audiooutput'),
  };
}

/**
 * Request camera/microphone permission
 */
export async function requestMediaPermission(
  type: 'camera' | 'microphone' | 'both'
): Promise<{ granted: boolean; error?: string }> {
  try {
    const constraints: MediaStreamConstraints = {
      video: type === 'camera' || type === 'both',
      audio: type === 'microphone' || type === 'both',
    };
    
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    
    // Stop the stream immediately - we just wanted permission
    stream.getTracks().forEach(track => track.stop());
    
    return { granted: true };
  } catch (error) {
    const err = error as Error;
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      return { granted: false, error: 'Permission denied by user' };
    } else if (err.name === 'NotFoundError') {
      return { granted: false, error: 'No device found' };
    }
    return { granted: false, error: err.message };
  }
}

// ============================================
// RECORDING QUALITY PRESETS
// ============================================

export interface RecordingQuality {
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
  width?: number;
  height?: number;
  frameRate?: number;
}

export const recordingQualities: Record<string, RecordingQuality> = {
  low: {
    videoBitsPerSecond: 500000,
    audioBitsPerSecond: 64000,
    width: 640,
    height: 480,
    frameRate: 15,
  },
  medium: {
    videoBitsPerSecond: 1500000,
    audioBitsPerSecond: 128000,
    width: 1280,
    height: 720,
    frameRate: 30,
  },
  high: {
    videoBitsPerSecond: 3000000,
    audioBitsPerSecond: 192000,
    width: 1920,
    height: 1080,
    frameRate: 30,
  },
};

// ============================================
// BLOB UTILITIES
// ============================================

/**
 * Convert Blob to Base64
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      // Remove data:xxx;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Convert Base64 to Blob
 */
export function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mimeType });
}

/**
 * Get video duration from Blob/File
 */
export function getVideoDuration(file: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(video.duration);
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to load video metadata'));
    };
    
    video.src = URL.createObjectURL(file);
  });
}

/**
 * Get audio duration from Blob/File
 */
export function getAudioDuration(file: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const audio = document.createElement('audio');
    audio.preload = 'metadata';
    
    audio.onloadedmetadata = () => {
      URL.revokeObjectURL(audio.src);
      resolve(audio.duration);
    };
    
    audio.onerror = () => {
      URL.revokeObjectURL(audio.src);
      reject(new Error('Failed to load audio metadata'));
    };
    
    audio.src = URL.createObjectURL(file);
  });
}

/**
 * Generate video thumbnail
 */
export function generateVideoThumbnail(
  file: Blob,
  time: number = 0
): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }
    
    video.onloadedmetadata = () => {
      video.currentTime = time;
    };
    
    video.onseeked = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
      URL.revokeObjectURL(video.src);
      resolve(thumbnail);
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error('Failed to generate thumbnail'));
    };
    
    video.src = URL.createObjectURL(file);
  });
}

// ============================================
// EMBED URL GENERATORS
// ============================================

/**
 * Generate embed URL for various platforms
 */
export function generateEmbedUrl(
  platform: string,
  id: string | null,
  originalUrl?: string
): string | null {
  switch (platform) {
    case 'youtube':
      return `https://www.youtube.com/embed/${id}`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${id}`;
    case 'loom':
      return `https://www.loom.com/embed/${id}`;
    case 'spotify':
      return originalUrl ? originalUrl.replace('open.spotify.com', 'open.spotify.com/embed') : null;
    case 'soundcloud':
      return originalUrl ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(originalUrl)}` : null;
    default:
      return originalUrl || null;
  }
}

// ============================================
// TRANSCRIPTION HELPERS
// ============================================

/**
 * Format transcription text with timestamps
 */
export function formatTranscriptionWithTimestamps(
  segments: Array<{ start: number; end: number; text: string }>
): string {
  return segments
    .map(seg => {
      const startTime = formatDuration(seg.start);
      return `[${startTime}] ${seg.text}`;
    })
    .join('\n');
}

/**
 * Parse timestamped transcription
 */
export function parseTimestampedTranscription(
  text: string
): Array<{ start: number; text: string }> {
  const lines = text.split('\n');
  const result: Array<{ start: number; text: string }> = [];
  
  for (const line of lines) {
    const match = line.match(/\[(\d+:\d+(?::\d+)?)\]\s*(.+)/);
    if (match) {
      result.push({
        start: parseDurationToSeconds(match[1]),
        text: match[2],
      });
    }
  }
  
  return result;
}

/**
 * Search within transcription
 */
export function searchTranscription(
  transcription: string,
  query: string
): Array<{ line: string; lineIndex: number }> {
  if (!query.trim()) return [];
  
  const lines = transcription.split('\n');
  const lowerQuery = query.toLowerCase();
  
  return lines
    .map((line, index) => ({ line, lineIndex: index }))
    .filter(({ line }) => line.toLowerCase().includes(lowerQuery));
}
