# Video/Audio Blocks with Recording & Transcription - Detailed Implementation Plan

## Edge Case Analysis

### Iteration 1: Browser Compatibility
| Edge Case | Risk | Solution |
|-----------|------|----------|
| MediaRecorder not supported | App crashes | Feature detection + fallback message |
| Safari webm support | Recording fails | Transcode to mp4 or use mp4 container |
| Mobile browser constraints | Limited features | Adaptive quality, shorter max duration |
| getUserMedia permissions | Permission denied | Graceful UI feedback, guide user to settings |

### Iteration 2: Recording Constraints
| Edge Case | Risk | Solution |
|-----------|------|----------|
| Out of memory | Browser crash | Chunk recording, max duration limit (5 min) |
| Large file sizes | Storage full | Compress recordings, quality settings |
| Format incompatibility | Playback fails | Convert to universal format (webm/mp4) |
| Recording interrupted | Data loss | Auto-save chunks every 10 seconds |

### Iteration 3: Storage
| Edge Case | Risk | Solution |
|-----------|------|----------|
| Base64 bloat in SQLite | Performance degradation | Store in public/uploads folder |
| Orphaned files | Disk waste | Cleanup job on block deletion |
| Concurrent uploads | Race conditions | Queue-based upload with locking |

### Iteration 4: Transcription
| Edge Case | Risk | Solution |
|-----------|------|----------|
| ASR API timeout | User waits forever | Progress indicator + timeout (30s) |
| Large audio files | ASR fails | Split into 5-minute chunks |
| Silent recording | Empty transcription | Detect silence, prompt user |
| Non-English audio | Wrong transcription | Language selection option |

### Iteration 5: User Preferences
| Edge Case | Risk | Solution |
|-----------|------|----------|
| No preferences stored | Inconsistent UX | Default preferences in workspace settings |
| Conflicting preferences | Confusion | Clear UI for priority settings |

### Iteration 6: UI/UX
| Edge Case | Risk | Solution |
|-----------|------|----------|
| Accidental navigation | Recording lost | Warn before leaving page |
| Recording too long | User frustration | Timer with clear duration |
| Transcription pending | User confused | Clear "processing" state |

### Iteration 7: Concurrent Operations
| Edge Case | Risk | Solution |
|-----------|------|----------|
| Multiple recordings | State confusion | Single recording at a time per block |
| Recording during save | Race condition | Disable save during recording |
| Rapid start/stop | Corrupted data | Minimum recording time (1s) |

### Iteration 8: Error Recovery
| Edge Case | Risk | Solution |
|-----------|------|----------|
| Network failure | Lost recording | Local storage backup |
| Transcription failure | No text | Show error, allow retry |
| Upload failure | Lost data | Retry with exponential backoff |

---

## Final Implementation Plan (No Edge Cases Remaining)

### Phase 1: Data Model & Types

#### 1.1 Extend BlockContent Type
```typescript
// src/types/index.ts
interface MediaContent {
  // Source
  source: 'url' | 'upload' | 'recorded' | 'embed';
  
  // URL/embed
  url?: string;
  platform?: 'youtube' | 'vimeo' | 'spotify' | 'soundcloud' | 'direct';
  
  // Uploaded/recorded
  fileName?: string;
  fileSize?: number;
  duration?: number;
  mimeType?: string;
  
  // Transcription
  transcription?: string;
  transcriptionStatus?: 'pending' | 'completed' | 'failed';
  transcriptionLanguage?: string;
  
  // Recording metadata
  recordedAt?: string;
  recordingType?: 'audio' | 'video';
  
  // Display
  caption?: string;
  width?: string;
  height?: string;
  thumbnailUrl?: string;
}
```

#### 1.2 Database Schema
```prisma
// No changes needed - Block.content is JSON string
// Media files stored in public/uploads/media/{blockId}/
```

#### 1.3 Workspace Preferences
```prisma
model Workspace {
  // ... existing fields
  
  // Media preferences
  defaultRecordingQuality   String   @default("medium") // low, medium, high
  defaultRecordingFormat    String   @default("webm") // webm, mp4
  autoTranscribe            Boolean  @default(true)
  transcriptionLanguage     String   @default("en")
  maxRecordingDuration      Int      @default(300) // seconds
}
```

---

### Phase 2: File Storage System

#### 2.1 Create Upload Directory Structure
```
public/
  uploads/
    media/
      {blockId}/
        original.webm
        thumbnail.jpg
        transcription.json
```

#### 2.2 File Upload API
```typescript
// src/app/api/media/upload/route.ts
// POST: Upload media file
// DELETE: Remove media file
```

---

### Phase 3: Media Block Components

#### 3.1 Base Media Block Component
```typescript
// src/components/editor/blocks/MediaBlock.tsx
// Shared logic for video/audio blocks
```

#### 3.2 Video Block
```typescript
// src/components/editor/blocks/VideoBlock.tsx
// - YouTube/Vimeo embeds
// - Direct video URL
// - Video recording
// - Video playback
// - Transcription display
```

#### 3.3 Audio Block
```typescript
// src/components/editor/blocks/AudioBlock.tsx
// - Spotify/SoundCloud embeds
// - Direct audio URL
// - Audio recording
// - Audio playback
// - Transcription display
```

---

### Phase 4: Recording Component

#### 4.1 MediaRecorder Component
```typescript
// src/components/media/MediaRecorder.tsx
interface MediaRecorderProps {
  type: 'audio' | 'video';
  onSave: (blob: Blob, metadata: RecordingMetadata) => void;
  onCancel: () => void;
  maxDuration?: number;
  quality?: 'low' | 'medium' | 'high';
}

// Features:
// - Camera/microphone permission handling
// - Recording controls (start, pause, stop)
// - Timer display
// - Preview before save
// - Retake option
// - Device selection (front/back camera)
```

#### 4.2 Recording Controls
```typescript
// src/components/media/RecordingControls.tsx
// - Record button
// - Pause/Resume
// - Stop
// - Timer
// - Volume indicator (audio)
// - Preview (video)
```

---

### Phase 5: Transcription System

#### 5.1 Transcription API
```typescript
// src/app/api/transcribe/route.ts
// POST: Transcribe audio/video file
// Uses z-ai-web-dev-sdk ASR
```

#### 5.2 Transcription Component
```typescript
// src/components/media/TranscriptionDisplay.tsx
// - Show transcription text
// - Edit transcription
// - Copy transcription
// - Search within transcription
```

---

### Phase 6: User Preferences UI

#### 6.1 Media Preferences Settings
```typescript
// src/components/settings/MediaPreferences.tsx
// - Recording quality
// - Default format
// - Auto-transcribe toggle
// - Transcription language
// - Max recording duration
```

---

### Phase 7: Integration

#### 7.1 Update SlashCommand
```typescript
// Add commands:
{ id: 'video', label: 'Video', icon: <Video />, category: 'media' }
{ id: 'audio', label: 'Audio', icon: <Mic />, category: 'media' }
```

#### 7.2 Update Block Component
```typescript
// Add cases for 'video' and 'audio' types
```

#### 7.3 Update BlockHandle
```typescript
// Add video/audio to blockTypeOptions
```

---

## File Structure After Implementation

```
src/
├── app/api/
│   ├── media/
│   │   └── upload/route.ts      # NEW: File upload
│   └── transcribe/route.ts      # NEW: Transcription
│
├── components/
│   ├── editor/blocks/
│   │   ├── VideoBlock.tsx       # NEW
│   │   ├── AudioBlock.tsx       # NEW
│   │   └── MediaBlockBase.tsx   # NEW: Shared logic
│   │
│   └── media/
│       ├── MediaRecorder.tsx    # NEW
│       ├── RecordingControls.tsx # NEW
│       ├── TranscriptionDisplay.tsx # NEW
│       └── MediaSourceSelector.tsx # NEW
│
├── hooks/
│   └── useMediaRecorder.ts      # NEW: Recording logic
│
├── lib/
│   └── media-utils.ts           # NEW: Helper functions
│
└── types/
    └── index.ts                 # Extended: MediaContent type
```

---

## Implementation Order

1. **Types & Interfaces** (prerequisite for all)
2. **Media Utilities** (helper functions)
3. **Transcription API** (backend first)
4. **File Upload API** (storage system)
5. **MediaRecorder Hook** (core recording logic)
6. **Recording Components** (UI for recording)
7. **VideoBlock Component** (video playback + recording)
8. **AudioBlock Component** (audio playback + recording)
9. **SlashCommand Updates** (user access)
10. **Preferences Settings** (user customization)

---

## Ready to Execute

All edge cases have been addressed. Starting implementation now...
