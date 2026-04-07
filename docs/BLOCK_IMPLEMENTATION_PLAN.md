# Block Features Implementation Plan

## Current State Analysis

### Block Types Defined (Schema/Types)
| Type | Status | Notes |
|------|--------|-------|
| `paragraph` | ✅ Rendered | ParagraphBlock component |
| `heading1/2/3` | ✅ Rendered | HeadingBlock component |
| `bulletList` | ✅ Rendered | ListBlock component |
| `numberedList` | ✅ Rendered | ListBlock component |
| `todoList` | ✅ Rendered | ListBlock component |
| `divider` | ✅ Rendered | Simple `<hr>` |
| `quote` | ✅ Rendered | Inline blockquote wrapper |
| `code` | ✅ Rendered | Inline pre wrapper |
| `callout` | ✅ Rendered | Inline callout box |
| `pageEmbed` | ✅ Rendered | PageEmbedBlock component |
| `toggle` | ❌ Not Rendered | In SlashCommand, falls through |
| `image` | ❌ Not Rendered | Falls to default paragraph |
| `video` | ❌ Not Rendered | Falls to default paragraph |
| `file` | ❌ Not Rendered | Falls to default paragraph |
| `bookmark` | ❌ Not Rendered | Falls to default paragraph |
| `embed` | ❌ Not Rendered | Falls to default paragraph |
| `database` | ❌ Not Rendered | Falls to default paragraph |
| `table` | ❌ Not Rendered | Falls to default paragraph |
| `column` | ❌ Not Rendered | Falls to default paragraph |
| `columnList` | ❌ Not Rendered | Falls to default paragraph |
| `stickyNote` | ❌ Not Rendered | Falls to default paragraph |
| `dynamicChart` | ❌ Not Rendered | Falls to default paragraph |
| `group` | ❌ Not Rendered | Falls to default paragraph |

### Embed Types Supported (Embed Model)
```
url, youtube, twitter, instagram, figma, codepen, github, googleDocs, googleSheets, notion
```

### SlashCommand Menu Items
- Basic: Text, Heading 1/2/3, Bulleted List, Numbered List, To-do List, Toggle
- Advanced: Quote, Code, Divider, Callout
- Media: Image, Bookmark
- Database: Database
- Pages: Embed Page (dynamic list)

---

## Implementation Phases

### Phase 1: Media Blocks (High Priority)
**Goal**: Implement video, audio, image, and generic embed blocks

#### 1.1 Video Block
**Files to Create/Modify**:
- `src/components/editor/blocks/VideoBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)
- `src/components/editor/SlashCommand.tsx` (add video command)
- `src/types/index.ts` (extend BlockContent for video)

**Features**:
- YouTube video embed (extract video ID from URL)
- Vimeo video embed
- Instagram video embed
- TikTok video embed
- Direct video file embed (mp4, webm)
- Custom width/height controls
- Caption support

**BlockContent Extension**:
```typescript
interface VideoContent {
  url: string;
  platform: 'youtube' | 'vimeo' | 'instagram' | 'tiktok' | 'direct';
  videoId?: string;
  caption?: string;
  width?: string;
  height?: string;
  autoplay?: boolean;
}
```

#### 1.2 Audio Block
**Files to Create/Modify**:
- `src/components/editor/blocks/AudioBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)
- `src/components/editor/SlashCommand.tsx` (add audio command)

**Features**:
- Spotify embed (playlist/track)
- SoundCloud embed
- Apple Music embed
- Direct audio file embed (mp3, wav, ogg)
- Custom player controls

**BlockContent Extension**:
```typescript
interface AudioContent {
  url: string;
  platform: 'spotify' | 'soundcloud' | 'apple' | 'direct';
  audioId?: string;
  caption?: string;
}
```

#### 1.3 Image Block
**Files to Create/Modify**:
- `src/components/editor/blocks/ImageBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)
- `src/components/editor/SlashCommand.tsx` (update image command)

**Features**:
- URL-based image embed
- Drag & drop image upload
- Image resize controls
- Alt text for accessibility
- Caption support
- Image alignment (left, center, right)

**BlockContent Extension**:
```typescript
interface ImageContent {
  url: string;
  alt?: string;
  caption?: string;
  width?: string;
  height?: string;
  alignment?: 'left' | 'center' | 'right';
}
```

#### 1.4 Bookmark Block
**Files to Create/Modify**:
- `src/components/editor/blocks/BookmarkBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)

**Features**:
- URL preview with Open Graph metadata
- Title, description, and thumbnail extraction
- Favicon display
- Click to open link

**BlockContent Extension**:
```typescript
interface BookmarkContent {
  url: string;
  title?: string;
  description?: string;
  thumbnail?: string;
  favicon?: string;
  siteName?: string;
}
```

#### 1.5 Generic Embed Block
**Files to Create/Modify**:
- `src/components/editor/blocks/EmbedBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)

**Supported Platforms**:
- Twitter/X posts
- Instagram posts
- Figma designs
- CodePen snippets
- GitHub gists/repos
- Google Docs/Sheets
- Notion pages
- Generic iframe embeds

**BlockContent Extension**:
```typescript
interface EmbedContent {
  url: string;
  platform: string;
  embedUrl?: string;
  width?: string;
  height?: string;
  title?: string;
}
```

---

### Phase 2: Toggle Block (Medium Priority)
**Goal**: Implement collapsible toggle block

**Files to Create/Modify**:
- `src/components/editor/blocks/ToggleBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)

**Features**:
- Collapsible header with chevron icon
- Nested blocks inside toggle
- Store collapsed state in block content
- Animation for expand/collapse

**BlockContent Extension**:
```typescript
interface ToggleContent {
  text: string;
  collapsed: boolean;
  childBlockIds?: string[];
}
```

---

### Phase 3: Database & Table Blocks (Medium Priority)
**Goal**: Implement inline database and table blocks

#### 3.1 Table Block
**Files to Create/Modify**:
- `src/components/editor/blocks/TableBlock.tsx` (NEW)
- `src/components/editor/Block.tsx` (modify switch)

**Features**:
- Simple table with rows/columns
- Cell editing
- Row/column add/delete
- Table styling (borders, colors)

#### 3.2 Database Block Enhancement
- Already exists as separate Database model
- Need inline database view block

---

### Phase 4: Advanced Blocks (Lower Priority)

#### 4.1 Sticky Note Block
**Features**: Colored note card with custom background

#### 4.2 Dynamic Chart Block
**Features**: Charts linked to database data (bar, line, pie)

#### 4.3 Group Block
**Features**: Container for grouping multiple blocks

#### 4.4 Column List Block
**Features**: Multi-column layout for blocks

---

### Phase 5: Knowledge Graph Integration

#### 5.1 Block Node Click Navigation
**Goal**: Click block node in graph → scroll to block in page

**Files to Modify**:
- `src/components/graph/InteractiveKnowledgeGraph.tsx`
- `src/app/page.tsx`

**Implementation**:
1. Pass block click handler to graph
2. When block node clicked, navigate to containing page
3. Scroll to block by ID using `scrollIntoView`
4. Highlight block temporarily

#### 5.2 Block Preview Popup
**Goal**: Hover over block node → show preview popup

**Files to Modify**:
- `src/components/graph/NodePreviewPopup.tsx`
- `src/components/graph/InteractiveKnowledgeGraph.tsx`

**Features**:
- Show block content preview
- Show block type icon
- Show parent page name
- Click to navigate

---

### Phase 6: Shared Blocks Between Pages

#### 6.1 UI for Marking Block as Shared
**Files to Modify**:
- `src/components/editor/BlockHandle.tsx` - Add "Share Object" menu item
- `src/app/api/blocks/[id]/route.ts` - Update isSharedObject field

#### 6.2 UI for Inserting Shared Block
**Files to Modify**:
- `src/components/editor/SlashCommand.tsx` - Add "Shared Objects" category
- `src/app/api/shared-objects/route.ts` (NEW) - List shared objects

#### 6.3 Fork vs Reference Logic
- Reference: Changes sync to all instances
- Fork: Creates independent copy with reference to original

---

## Timeline Estimate

| Phase | Duration | Priority |
|-------|----------|----------|
| Phase 1: Media Blocks | 3-4 days | High |
| Phase 2: Toggle Block | 1 day | Medium |
| Phase 3: Database/Table | 2-3 days | Medium |
| Phase 4: Advanced Blocks | 2-3 days | Low |
| Phase 5: Graph Integration | 1-2 days | Medium |
| Phase 6: Shared Blocks | 2-3 days | Medium |

---

## Dependencies & Prerequisites

### External Libraries (Already Available):
- `lucide-react` - Icons
- `@radix-ui/*` - UI components (shadcn/ui)

### May Need to Add:
- `react-player` - For video/audio embeds (optional, can use native iframes)
- `oembed-parser` - For bookmark metadata extraction (optional)

---

## Questions for Clarification

1. **Video Hosting**: Should we support direct video uploads or only embeds?
2. **Image Storage**: Local storage vs cloud storage for uploaded images?
3. **Shared Blocks**: Should changes sync automatically or require manual refresh?
4. **Graph Layout**: Should we implement 3D clustering now or later?

---

## Ready to Start

Which phase would you like me to begin with? I recommend starting with:
1. **Phase 1.1: Video Block** - Most commonly requested
2. **Phase 1.3: Image Block** - Essential for content creation
3. **Phase 5.1: Block Click Navigation** - Great UX improvement
