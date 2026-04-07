/**
 * Tests for media-utils.ts
 * Tests video/audio URL parsing, file utilities, and recording utilities
 */

import {
  parseYouTubeUrl,
  parseVimeoUrl,
  parseLoomUrl,
  parseVideoUrl,
  parseSpotifyUrl,
  parseSoundCloudUrl,
  parseAudioUrl,
  formatFileSize,
  formatDuration,
  parseDurationToSeconds,
  getFileExtension,
  isVideoFile,
  isAudioFile,
  isImageFile,
  getMimeType,
  isMediaRecorderSupported,
  isGetUserMediaSupported,
  getSupportedMimeType,
  blobToBase64,
  base64ToBlob,
} from '@/lib/media-utils';

describe('Video URL Parsing', () => {
  describe('parseYouTubeUrl', () => {
    it('should parse standard YouTube watch URL', () => {
      const result = parseYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      expect(result).not.toBeNull();
      expect(result?.platform).toBe('youtube');
      expect(result?.videoId).toBe('dQw4w9WgXcQ');
      expect(result?.embedUrl).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
      expect(result?.thumbnailUrl).toBe('https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg');
    });

    it('should parse short YouTube URL (youtu.be)', () => {
      const result = parseYouTubeUrl('https://youtu.be/dQw4w9WgXcQ');
      expect(result).not.toBeNull();
      expect(result?.videoId).toBe('dQw4w9WgXcQ');
    });

    it('should parse YouTube embed URL', () => {
      const result = parseYouTubeUrl('https://www.youtube.com/embed/dQw4w9WgXcQ');
      expect(result).not.toBeNull();
      expect(result?.videoId).toBe('dQw4w9WgXcQ');
    });

    it('should parse YouTube Shorts URL', () => {
      const result = parseYouTubeUrl('https://www.youtube.com/shorts/dQw4w9WgXcQ');
      expect(result).not.toBeNull();
      expect(result?.videoId).toBe('dQw4w9WgXcQ');
    });

    it('should return null for non-YouTube URLs', () => {
      expect(parseYouTubeUrl('https://vimeo.com/123456789')).toBeNull();
      expect(parseYouTubeUrl('https://example.com')).toBeNull();
    });
  });

  describe('parseVimeoUrl', () => {
    it('should parse standard Vimeo URL', () => {
      const result = parseVimeoUrl('https://vimeo.com/123456789');
      expect(result).not.toBeNull();
      expect(result?.platform).toBe('vimeo');
      expect(result?.videoId).toBe('123456789');
      expect(result?.embedUrl).toBe('https://player.vimeo.com/video/123456789');
    });

    it('should parse Vimeo player URL', () => {
      const result = parseVimeoUrl('https://player.vimeo.com/video/123456789');
      expect(result).not.toBeNull();
      expect(result?.videoId).toBe('123456789');
    });

    it('should return null for non-Vimeo URLs', () => {
      expect(parseVimeoUrl('https://youtube.com/watch?v=test')).toBeNull();
    });
  });

  describe('parseLoomUrl', () => {
    it('should parse Loom share URL', () => {
      const result = parseLoomUrl('https://www.loom.com/share/abc123def456');
      expect(result).not.toBeNull();
      expect(result?.platform).toBe('loom');
      expect(result?.videoId).toBe('abc123def456');
      expect(result?.embedUrl).toBe('https://www.loom.com/embed/abc123def456');
    });

    it('should return null for non-Loom URLs', () => {
      expect(parseLoomUrl('https://youtube.com/watch?v=test')).toBeNull();
    });
  });

  describe('parseVideoUrl', () => {
    it('should auto-detect YouTube URLs', () => {
      const result = parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      expect(result.platform).toBe('youtube');
    });

    it('should auto-detect Vimeo URLs', () => {
      const result = parseVideoUrl('https://vimeo.com/123456789');
      expect(result.platform).toBe('vimeo');
    });

    it('should auto-detect Loom URLs', () => {
      const result = parseVideoUrl('https://www.loom.com/share/abc123');
      expect(result.platform).toBe('loom');
    });

    it('should return direct for unknown URLs', () => {
      const result = parseVideoUrl('https://example.com/video.mp4');
      expect(result.platform).toBe('direct');
      expect(result.embedUrl).toBe('https://example.com/video.mp4');
    });
  });
});

describe('Audio URL Parsing', () => {
  describe('parseSpotifyUrl', () => {
    it('should parse Spotify track URL', () => {
      const result = parseSpotifyUrl('https://open.spotify.com/track/abc123xyz');
      expect(result).not.toBeNull();
      expect(result?.platform).toBe('spotify');
      expect(result?.audioId).toBe('abc123xyz');
      expect(result?.embedUrl).toBe('https://open.spotify.com/embed/track/abc123xyz');
    });

    it('should parse Spotify album URL', () => {
      const result = parseSpotifyUrl('https://open.spotify.com/album/abc123xyz');
      expect(result?.platform).toBe('spotify');
      expect(result?.embedUrl).toContain('album');
    });

    it('should parse Spotify playlist URL', () => {
      const result = parseSpotifyUrl('https://open.spotify.com/playlist/abc123xyz');
      expect(result?.platform).toBe('spotify');
      expect(result?.embedUrl).toContain('playlist');
    });

    it('should return null for non-Spotify URLs', () => {
      expect(parseSpotifyUrl('https://youtube.com/watch?v=test')).toBeNull();
    });
  });

  describe('parseSoundCloudUrl', () => {
    it('should parse SoundCloud URL', () => {
      const result = parseSoundCloudUrl('https://soundcloud.com/artist/track-name');
      expect(result).not.toBeNull();
      expect(result?.platform).toBe('soundcloud');
      expect(result?.embedUrl).toContain('w.soundcloud.com/player');
    });

    it('should return null for non-SoundCloud URLs', () => {
      expect(parseSoundCloudUrl('https://spotify.com/track/test')).toBeNull();
    });
  });

  describe('parseAudioUrl', () => {
    it('should auto-detect Spotify URLs', () => {
      const result = parseAudioUrl('https://open.spotify.com/track/abc123');
      expect(result.platform).toBe('spotify');
    });

    it('should auto-detect SoundCloud URLs', () => {
      const result = parseAudioUrl('https://soundcloud.com/artist/track');
      expect(result.platform).toBe('soundcloud');
    });

    it('should return direct for unknown URLs', () => {
      const result = parseAudioUrl('https://example.com/audio.mp3');
      expect(result.platform).toBe('direct');
    });
  });
});

describe('File Utilities', () => {
  describe('formatFileSize', () => {
    it('should format 0 bytes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
    });

    it('should format bytes', () => {
      expect(formatFileSize(500)).toBe('500 Bytes');
    });

    it('should format kilobytes', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    it('should format megabytes', () => {
      expect(formatFileSize(1048576)).toBe('1 MB');
      expect(formatFileSize(2621440)).toBe('2.5 MB');
    });

    it('should format gigabytes', () => {
      expect(formatFileSize(1073741824)).toBe('1 GB');
    });
  });

  describe('formatDuration', () => {
    it('should handle 0 seconds', () => {
      expect(formatDuration(0)).toBe('0:00');
    });

    it('should handle NaN', () => {
      expect(formatDuration(NaN)).toBe('0:00');
    });

    it('should format seconds only', () => {
      expect(formatDuration(45)).toBe('0:45');
    });

    it('should format minutes and seconds', () => {
      expect(formatDuration(125)).toBe('2:05');
    });

    it('should format hours, minutes, and seconds', () => {
      expect(formatDuration(3725)).toBe('1:02:05');
    });
  });

  describe('parseDurationToSeconds', () => {
    it('should parse MM:SS format', () => {
      expect(parseDurationToSeconds('2:30')).toBe(150);
    });

    it('should parse HH:MM:SS format', () => {
      expect(parseDurationToSeconds('1:02:05')).toBe(3725);
    });

    it('should return 0 for invalid format', () => {
      expect(parseDurationToSeconds('invalid')).toBe(0);
    });
  });

  describe('getFileExtension', () => {
    it('should extract extension from filename', () => {
      expect(getFileExtension('video.mp4')).toBe('mp4');
    });

    it('should extract extension from path', () => {
      expect(getFileExtension('/path/to/file.WEBM')).toBe('webm');
    });

    it('should return the filename itself when no extension', () => {
      // When there's no dot, split().pop() returns the original string
      expect(getFileExtension('filename')).toBe('filename');
    });
  });

  describe('isVideoFile', () => {
    it('should identify video files', () => {
      expect(isVideoFile('video.mp4')).toBe(true);
      expect(isVideoFile('video.webm')).toBe(true);
      expect(isVideoFile('video.ogg')).toBe(true);
      expect(isVideoFile('video.mov')).toBe(true);
      expect(isVideoFile('video.avi')).toBe(true);
      expect(isVideoFile('video.mkv')).toBe(true);
    });

    it('should reject non-video files', () => {
      expect(isVideoFile('audio.mp3')).toBe(false);
      expect(isVideoFile('image.png')).toBe(false);
    });
  });

  describe('isAudioFile', () => {
    it('should identify audio files', () => {
      expect(isAudioFile('audio.mp3')).toBe(true);
      expect(isAudioFile('audio.wav')).toBe(true);
      expect(isAudioFile('audio.ogg')).toBe(true);
      expect(isAudioFile('audio.m4a')).toBe(true);
      expect(isAudioFile('audio.flac')).toBe(true);
      expect(isAudioFile('audio.aac')).toBe(true);
    });

    it('should reject non-audio files', () => {
      expect(isAudioFile('video.mp4')).toBe(false);
      expect(isAudioFile('image.png')).toBe(false);
    });
  });

  describe('isImageFile', () => {
    it('should identify image files', () => {
      expect(isImageFile('image.jpg')).toBe(true);
      expect(isImageFile('image.jpeg')).toBe(true);
      expect(isImageFile('image.png')).toBe(true);
      expect(isImageFile('image.gif')).toBe(true);
      expect(isImageFile('image.webp')).toBe(true);
      expect(isImageFile('image.svg')).toBe(true);
    });

    it('should reject non-image files', () => {
      expect(isImageFile('video.mp4')).toBe(false);
      expect(isImageFile('audio.mp3')).toBe(false);
    });
  });

  describe('getMimeType', () => {
    it('should return correct MIME types for video', () => {
      expect(getMimeType('video.mp4')).toBe('video/mp4');
      expect(getMimeType('video.webm')).toBe('video/webm');
      expect(getMimeType('video.ogg')).toBe('video/ogg');
      expect(getMimeType('video.mov')).toBe('video/quicktime');
    });

    it('should return correct MIME types for audio', () => {
      expect(getMimeType('audio.mp3')).toBe('audio/mpeg');
      expect(getMimeType('audio.wav')).toBe('audio/wav');
      expect(getMimeType('audio.m4a')).toBe('audio/mp4');
      expect(getMimeType('audio.flac')).toBe('audio/flac');
    });

    it('should return correct MIME types for images', () => {
      expect(getMimeType('image.jpg')).toBe('image/jpeg');
      expect(getMimeType('image.png')).toBe('image/png');
      expect(getMimeType('image.gif')).toBe('image/gif');
      expect(getMimeType('image.webp')).toBe('image/webp');
    });

    it('should return octet-stream for unknown types', () => {
      expect(getMimeType('file.xyz')).toBe('application/octet-stream');
    });
  });
});

describe('MediaRecorder Utilities', () => {
  describe('isMediaRecorderSupported', () => {
    it('should return true when MediaRecorder is available', () => {
      expect(isMediaRecorderSupported()).toBe(true);
    });
  });

  describe('isGetUserMediaSupported', () => {
    it('should return true when getUserMedia is available', () => {
      expect(isGetUserMediaSupported()).toBe(true);
    });
  });

  describe('getSupportedMimeType', () => {
    it('should return supported video MIME type', () => {
      const mimeType = getSupportedMimeType('video');
      expect(mimeType).not.toBeNull();
      expect(mimeType).toContain('video');
    });

    it('should return supported audio MIME type', () => {
      const mimeType = getSupportedMimeType('audio');
      expect(mimeType).not.toBeNull();
      expect(mimeType).toContain('audio');
    });

    it('should prefer VP9 for video', () => {
      const mimeType = getSupportedMimeType('video');
      expect(mimeType).toBe('video/webm;codecs=vp9,opus');
    });

    it('should prefer Opus for audio', () => {
      const mimeType = getSupportedMimeType('audio');
      expect(mimeType).toBe('audio/webm;codecs=opus');
    });
  });
});

describe('Blob Utilities', () => {
  describe('blobToBase64', () => {
    it('should convert blob to base64 string', async () => {
      const blob = new Blob(['test content'], { type: 'text/plain' });
      const base64 = await blobToBase64(blob);
      expect(typeof base64).toBe('string');
      // Mock FileReader returns mockBase64Data
      expect(base64).toBe('mockBase64Data');
    });
  });

  describe('base64ToBlob', () => {
    it('should convert base64 to blob', () => {
      // 'test content' in base64
      const base64 = 'dGVzdCBjb250ZW50';
      const blob = base64ToBlob(base64, 'text/plain');
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('text/plain');
    });
  });
});
