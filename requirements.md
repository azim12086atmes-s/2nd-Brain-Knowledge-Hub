# Notion Clone - Requirements & Feature Ideas

## Phase 1: Core Editor (Completed)
- [x] Block-based editor with drag & drop
- [x] Multiple block types (paragraph, headings, lists, code, quote, divider)
- [x] Text formatting (bold, italic, underline, strikethrough, colors, gradients)
- [x] Block manipulation (duplicate, delete, convert)
- [x] Sidebar with page tree navigation
- [x] Page creation, deletion, and navigation

## Phase 2: Page Reference System (Completed)
- [x] Page embedding with multiple views (card, tag, list, gallery)
- [x] Block conversion to page embed via "Turn into" menu
- [x] Slash command for page embedding
- [x] Cover image support for pages

## Phase 3: Theme & Visual Customization (In Progress)

### 3.1 Component Background System (Microsoft Office Style)
**Priority: High | Status: In Progress**

**Concept:**
Microsoft Office-style background customization where each component (sidebar, page, blocks) can have independent background settings with granular control.

**Background Data Types:**
1. **Color** - Solid color with hex/rgba values
2. **Gradient** - Linear/radial gradients with multiple stops
3. **Pattern** - Repeating patterns (dots, lines, grid, etc.)
4. **Image** - Custom image upload (WebP, PNG, JPG, GIF, SVG)
5. **SVG** - Vector graphics for scalable backgrounds
6. **Frosted/Glass** - Blur effect with transparency
7. **Transparent** - Fully transparent with optional border

**UI Controls for Background Customization:**
```
┌─────────────────────────────────────────────────────────────┐
│ Background Settings                                          │
├─────────────────────────────────────────────────────────────┤
│ Type: [Image ▼]  [Upload] [URL] [Generate AI]               │
│                                                              │
│ ┌─── Transparency ─────────────────────────────────────┐    │
│ │ ○────────────────────────────────────────────●───○  │    │
│ │ 0%                                              100%│    │
│ └──────────────────────────────────────────────────────┘    │
│                                                              │
│ ┌─── Blur ────────────────────────────────────────────┐    │
│ │ ○────────────────●───────────────────────────────○  │    │
│ │ 0px             24px                            50px│    │
│ └──────────────────────────────────────────────────────┘    │
│                                                              │
│ ☑ Border  [Width: 1px ▼] [Color: #e5e5e5 ▼]               │
│ ☑ Shadow  [Preset: Subtle ▼]                               │
│    - None, Subtle, Medium, Strong, Colored glow            │
│                                                              │
│ ☑ Rounded corners [Radius: 8px ▼]                          │
│                                                              │
│ [Preview] [Apply] [Reset]                                   │
└─────────────────────────────────────────────────────────────┘
```

**Components with Background Settings:**

1. **Sidebar Background** (Independent from page)
   - `sidebarBackgroundType`: color, gradient, pattern, image, frosted, transparent
   - `sidebarBackgroundValue`: The actual value (color hex, image URL, gradient CSS)
   - `sidebarBackgroundOpacity`: 0.0 - 1.0
   - `sidebarBlur`: blur strength in px
   - `sidebarBorder`: border settings
   - `sidebarShadow`: shadow preset

2. **Page Background** (Main content area)
   - Inherits from cover image OR independent background
   - `backgroundType`: color, gradient, pattern, image, frosted
   - `backgroundValue`: The actual value
   - `backgroundOpacity`: 0.0 - 1.0
   - `backgroundBlur`: blur strength

3. **Block Backgrounds** (Per block or group)
   - Callout blocks: default colored background
   - Group blocks: custom background container
   - Individual blocks: optional background overlay

**Shadow Presets:**
- None: `none`
- Subtle: `0 1px 2px rgba(0,0,0,0.05)`
- Medium: `0 4px 6px rgba(0,0,0,0.1)`
- Strong: `0 10px 15px rgba(0,0,0,0.15)`
- Colored glow: User picks color, uses `0 0 20px {color}`

**Pattern Presets:**
- Dots (various sizes)
- Lines (horizontal, vertical, diagonal)
- Grid
- Zigzag
- Waves
- Noise/Texture

**TODO: Discuss in detail when implementing:**
- Animation options for backgrounds (subtle movement)
- Interactive backgrounds (react to mouse/scroll)
- Per-page override vs workspace defaults
- Background presets library
- Import/export background themes

---

### 3.2 Glassmorphism/Frosted Glass Theme
**Priority: Medium | Status: Implemented (Basic)**

**Current Implementation:**
- Cover image is fixed background for main content
- Sidebar has independent background settings
- Glass effect utilities in CSS: `.glass-bg`, `.glass-sidebar`, `.glass-card`

**CSS Variables:**
```css
--blur-strength: 24px;
--background-opacity: 0.85;
--sidebar-opacity: 0.92;
```

---

## Phase 4: Advanced Features (Planned)

### 4.1 Free-form Canvas Mode (Canva/Microsoft Style)
**Priority: High | Status: Planned**

**Concept:**
Transform blocks into free-form objects that can be positioned anywhere on a canvas, resized, rotated, and layered - similar to Canva, Microsoft Whiteboard, or Figma.

**Core Features:**

1. **Convert to Free-form Object**
   - Right-click menu: "Convert to Free-form"
   - Block becomes a draggable, resizable object
   - Breaks out of linear block flow
   - Object floats on canvas with absolute positioning

2. **Drag & Drop**
   - Click and drag objects anywhere on the canvas
   - Grid snapping (optional, toggleable)
   - Smart alignment guides appear while dragging

3. **Resize & Transform**
   - Corner handles for proportional resize
   - Edge handles for width/height adjustment
   - Rotation handle above object
   - Hold Shift for proportional resize
   - Hold Alt/Option to resize from center

4. **Alignment Guides (Smart Guides)**
   ```
   ┌─────────────────────────────────────────────────────────────┐
   │                                                              │
   │         │←─── 120px ───→│                                    │
   │         │               │                                    │
   │    ┌────┴────┐     ┌────┴────┐                              │
   │    │ Object  │─────│ Object  │  ← Equidistant guide         │
   │    │    A    │     │    B    │    (shows equal spacing)     │
   │    └─────────┘     └─────────┘                              │
   │         │               │                                    │
   │         └───────┬───────┘                                    │
   │                 │                                            │
   │            Center aligned                                    │
   │                 │                                            │
   └─────────────────────────────────────────────────────────────┘
   ```
   
   **Guide Types:**
   - Center alignment (horizontal/vertical)
   - Edge alignment (left, right, top, bottom)
   - Equal spacing between objects
   - Distance indicators (shows px/cm)
   - Grid snapping guides
   - Page margin guides

5. **Layer Management**
   - Z-index control (bring forward, send backward)
   - Layer panel for complex layouts
   - Lock objects to prevent accidental moves
   - Group objects together

6. **Object Types**
   - Text boxes (free-form text)
   - Images (resize, crop, rotate)
   - Shapes (rectangles, circles, arrows)
   - Embeds (videos, widgets)
   - Charts/Graphs
   - Page references (embedded pages as cards)

**UI Controls:**
```
┌─────────────────────────────────────────────────────────────┐
│ Object Toolbar (appears when object selected)               │
├─────────────────────────────────────────────────────────────┤
│ [Move] [Resize] [Rotate] | [Lock] [Group] [Align] [Layer]   │
│                                                              │
│ Position: X: 120px  Y: 80px                                  │
│ Size:     W: 200px  H: 150px                                 │
│ Rotation: [0° ▼]                                             │
│                                                              │
│ ─── Alignment ───                                            │
│ [⬚⬚] [⬚⬚] [⬚⬚] [⬚⬚]  ← Align left/center/right/etc     │
│                                                              │
│ ─── Distribution ───                                         │
│ [⬚ ⬚ ⬚] [⬚]  ← Horizontal/Vertical distribute              │
└─────────────────────────────────────────────────────────────┘
```

**Data Model:**
```typescript
interface FreeFormObject {
  id: string;
  pageId: string;
  type: 'text' | 'image' | 'shape' | 'embed' | 'pageReference';
  
  // Position & Transform
  x: number;           // absolute position
  y: number;
  width: number;
  height: number;
  rotation: number;    // degrees
  
  // Layer
  zIndex: number;
  locked: boolean;
  groupId: string | null;
  
  // Content
  content: BlockContent;
  style: ObjectStyle;
}

interface ObjectStyle {
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  backgroundColor: string;
  shadow: ShadowPreset;
  opacity: number;
}
```

**Smart Alignment System:**
```typescript
interface AlignmentGuide {
  type: 'center' | 'edge' | 'spacing' | 'grid';
  axis: 'x' | 'y';
  position: number;
  objects: string[];  // IDs of aligned objects
  distance?: number;  // For spacing guides
  visible: boolean;
}

// Triggers when:
// - Dragging object near alignment threshold (8px)
// - Multiple objects need equal spacing
// - Object center aligns with page center
```

**Implementation Phases:**
1. **Phase 4.1a**: Basic free-form conversion + drag
2. **Phase 4.1b**: Resize handles + rotation
3. **Phase 4.1c**: Alignment guides (center, edge)
4. **Phase 4.1d**: Spacing guides + distribution
5. **Phase 4.1e**: Layer management + grouping
6. **Phase 4.1f**: Shape library + drawing tools

**Keyboard Shortcuts:**
| Shortcut | Action |
|----------|--------|
| `G` | Toggle grid |
| `Cmd/Ctrl + D` | Duplicate object |
| `Cmd/Ctrl + G` | Group objects |
| `Cmd/Ctrl + Shift + G` | Ungroup |
| `Arrow keys` | Nudge 1px |
| `Shift + Arrow` | Nudge 10px |
| `Alt + Drag` | Duplicate while dragging |
| `Shift + Drag` | Constrain proportions |
| `Cmd/Ctrl + ]` | Bring forward |
| `Cmd/Ctrl + [` | Send backward |

**TODO: Discuss when implementing:**
- Canvas boundaries (infinite canvas vs page-sized)
- Export options (PNG, PDF, SVG)
- Object linking/connections (like flow charts)
- Animation between objects (presentations)
- Component/instance system (like Figma)

---

### 4.2 Inline Page References
**Priority: Medium | Status: Planned**
- `[[page name]]` syntax for inline page linking
- Hover preview of linked pages
- Click to navigate to linked page

### 4.2 Database Enhancements
- [ ] Multiple views (Calendar, Timeline, Kanban)
- [ ] Advanced filtering and sorting
- [ ] Rollup and formula properties
- [ ] Relation properties between databases

### 4.3 Collaboration Features
- [ ] Real-time collaborative editing
- [ ] Comments and mentions
- [ ] Page sharing and permissions
- [ ] Activity history

### 4.4 Templates
- [ ] Page templates
- [ ] Database templates
- [ ] Block templates
- [ ] Import/Export templates

### 4.5 Search & Navigation
- [ ] Full-text search
- [ ] Quick switcher (Cmd+K)
- [ ] Breadcrumbs
- [ ] Backlinks

### 4.6 Media & Embeds
- [ ] Image blocks with upload
- [ ] Video embeds (YouTube, Vimeo)
- [ ] File attachments
- [ ] Code snippets with syntax highlighting
- [ ] Bookmark/Link preview cards

---

## Design Decisions Log

### 2024-01 - Cover Image Implementation
- **Decision**: Cover images placed at full width above page content
- **Rationale**: Consistent with Notion's design, provides visual impact
- **Supports**: WebP, PNG, JPG, GIF, and all web image formats
- **Storage**: Base64 data URLs for uploaded images (consider cloud storage for production)

### 2024-01 - Page Embed Views
- **Decision**: Four view types - Card, Tag, List, Gallery
- **Rationale**: Provides flexibility for different content types and use cases
- **Future**: Custom view configurations per embed

---

## Technical Debt & Improvements

### Performance
- [ ] Implement virtual scrolling for large pages
- [ ] Optimize block re-renders
- [ ] Lazy load embedded pages
- [ ] Image optimization and CDN

### Accessibility
- [ ] Keyboard navigation improvements
- [ ] Screen reader support
- [ ] High contrast theme
- [ ] Reduced motion option

### Code Quality
- [ ] Add comprehensive tests
- [ ] Document component APIs
- [ ] Create Storybook components
- [ ] Performance monitoring

---

## Notes & Ideas

### Community Feedback Integration
- User-requested features should be tagged with `user-requested`
- Prioritize based on number of requests and alignment with product vision

### Experimental Features
- AI-powered content suggestions
- Voice-to-text for block creation
- Handwriting recognition
- 3D page transitions
