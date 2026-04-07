# File Structure & System Constraints

## Project Directory Layout

```
/home/z/my-project/
├── docs/                          # Documentation
│   ├── SYSTEM_DESIGN.md           # Overall system design
│   ├── FILE_STRUCTURE.md          # This file
│   ├── ERROR_LOG.md               # Error tracking
│   ├── REQUIREMENTS.md            # Requirements list
│   └── phases/                    # Phase-specific documentation
│       ├── PHASE_1.md
│       ├── PHASE_2.md
│       └── ...
│
├── prisma/                        # Database schema
│   └── schema.prisma              # Prisma schema definitions
│
├── db/                            # Database files
│   └── custom.db                  # SQLite database
│
├── public/                        # Static assets
│   ├── fonts/                     # Custom fonts (NEW)
│   ├── media/                     # Uploaded media (NEW)
│   ├── themes/                    # Theme presets (NEW)
│   └── logo.svg
│
├── src/
│   ├── app/                       # Next.js App Router
│   │   ├── layout.tsx             # Root layout
│   │   ├── page.tsx               # Main page
│   │   ├── globals.css            # Global styles
│   │   └── api/                   # API routes
│   │       ├── pages/             # Page CRUD
│   │       ├── blocks/            # Block CRUD
│   │       ├── tags/              # Tag CRUD
│   │       ├── embeds/            # Embed management (NEW)
│   │       ├── references/        # Object references (NEW)
│   │       ├── groups/            # Object groups (NEW)
│   │       ├── subgraphs/         # Saved subgraphs (NEW)
│   │       ├── animations/        # Trigger animations (NEW)
│   │       ├── fonts/             # Custom fonts (NEW)
│   │       ├── media/             # Custom media (NEW)
│   │       └── graph/             # Knowledge graph data (NEW)
│   │
│   ├── components/
│   │   ├── ui/                    # shadcn/ui components
│   │   ├── layout/                # Layout components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MainContent.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   └── PageTree.tsx
│   │   ├── editor/                # Editor components
│   │   │   ├── BlockEditor.tsx
│   │   │   ├── Block.tsx
│   │   │   ├── BlockHandle.tsx
│   │   │   ├── SlashCommand.tsx
│   │   │   ├── TextFormatToolbar.tsx
│   │   │   └── blocks/            # Block type components
│   │   │       ├── ParagraphBlock.tsx
│   │   │       ├── HeadingBlock.tsx
│   │   │       ├── ListBlock.tsx
│   │   │       └── ...
│   │   ├── tags/                  # Tag components (EXPAND)
│   │   │   ├── TagManager.tsx
│   │   │   ├── TagSelector.tsx
│   │   │   ├── TagView.tsx        # NEW: Round-edged tag display
│   │   │   └── TagPageView.tsx    # NEW: Tag as page view
│   │   ├── graph/                 # Knowledge graph (NEW)
│   │   │   ├── GraphCanvas.tsx
│   │   │   ├── GraphNode.tsx
│   │   │   ├── GraphEdge.tsx
│   │   │   ├── ConcentricRings.tsx
│   │   │   ├── GraphFilters.tsx
│   │   │   ├── SubgraphSaver.tsx
│   │   │   └── TransparencySliders.tsx
│   │   ├── objects/               # Object system (NEW)
│   │   │   ├── ObjectManager.tsx
│   │   │   ├── RadialMenu.tsx
│   │   │   ├── GroupContainer.tsx
│   │   │   ├── SelectionBox.tsx
│   │   │   ├── StickyNotePanel.tsx
│   │   │   └── LayoutGuides.tsx
│   │   ├── embeds/                # Page embedding (NEW)
│   │   │   ├── PageEmbed.tsx
│   │   │   ├── CardView.tsx
│   │   │   ├── TagViewEmbed.tsx
│   │   │   └── DynamicCollection.tsx
│   │   ├── theme/                 # Theme system (NEW)
│   │   │   ├── ThemeManager.tsx
│   │   │   ├── ThemeLibrary.tsx
│   │   │   ├── BackgroundPicker.tsx
│   │   │   ├── FontPicker.tsx
│   │   │   ├── CustomThemeBuilder.tsx
│   │   │   └── backgrounds/       # Background components
│   │   │       ├── AnimatedBackground.tsx
│   │   │       ├── PatternBackground.tsx
│   │   │       ├── FresnelBackground.tsx
│   │   │       └── InteractiveBackground.tsx
│   │   ├── animations/            # Animation system (NEW)
│   │   │   ├── TriggerEngine.tsx
│   │   │   ├── ChartAnimations.tsx
│   │   │   └── AnimationConfig.tsx
│   │   ├── media/                 # Media system (NEW)
│   │   │   ├── MediaLibrary.tsx
│   │   │   ├── EmojiPicker.tsx
│   │   │   ├── GifPicker.tsx
│   │   │   ├── InlineMedia.tsx
│   │   │   └── MediaUploader.tsx
│   │   └── database/              # Database components (EXPAND)
│   │       ├── DatabaseView.tsx
│   │       ├── TableView.tsx
│   │       ├── BoardView.tsx
│   │       ├── CalendarView.tsx
│   │       └── FormulaInput.tsx
│   │
│   ├── store/                     # Zustand stores
│   │   ├── editorStore.ts
│   │   ├── graphStore.ts          # NEW
│   │   ├── themeStore.ts          # NEW
│   │   ├── animationStore.ts      # NEW
│   │   └── mediaStore.ts          # NEW
│   │
│   ├── hooks/                     # Custom hooks
│   │   ├── use-mobile.ts
│   │   ├── use-toast.ts
│   │   ├── useGraph.ts            # NEW
│   │   ├── useTheme.ts            # NEW
│   │   ├── useAnimation.ts        # NEW
│   │   ├── useSelection.ts        # NEW
│   │   └── useMedia.ts            # NEW
│   │
│   ├── lib/                       # Utility libraries
│   │   ├── db.ts                  # Prisma client
│   │   ├── utils.ts               # General utilities
│   │   ├── graphUtils.ts          # NEW: Graph algorithms
│   │   ├── animationUtils.ts      # NEW: Animation helpers
│   │   └── mediaUtils.ts          # NEW: Media processing
│   │
│   └── types/                     # TypeScript types
│       └── index.ts               # All type definitions
│
├── mini-services/                 # Mini services (if needed)
│   └── ...
│
├── research/                      # Research notes
│   └── ...
│
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── Caddyfile
└── bun.lock
```

---

## Data Types Reference

### Core Types (Existing + Extensions)

```typescript
// ============================================
// PAGE TYPES
// ============================================

export type PageType = 'page' | 'folder' | 'database' | 'tag'; // Added 'tag'

export interface Page {
  id: string;
  title: string;
  icon: string | null;
  coverImage: string | null;
  parentId: string | null;
  workspaceId: string;
  creatorId: string;
  type: PageType;
  isArchived: boolean;
  isLocked: boolean;
  isFavorite: boolean;
  isPublished: boolean;
  order: number;
  // Theme override
  theme?: string | null;
  backgroundType?: BackgroundType | null;
  backgroundValue?: string | null;
  fontFamily?: string | null;
  // NEW: View configuration
  defaultViewType?: ViewType;
  viewConfig?: Record<string, unknown>;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  // Relations
  children?: Page[];
  blocks?: Block[];
  databases?: Database[];
  tags?: Tag[];
  embeds?: Embed[];
  references?: PageReference[];  // NEW
}

// NEW: Page Reference (for embedding)
export interface PageReference {
  id: string;
  sourcePageId: string;      // Page containing the reference
  targetPageId: string;      // Page being referenced
  viewType: ViewType;        // How to display the referenced page
  position: number;          // Order in source page
  config?: ReferenceConfig;  // View-specific config
  createdAt: Date;
}

export interface ReferenceConfig {
  showCover?: boolean;
  showIcon?: boolean;
  showDescription?: boolean;
  customWidth?: string;
  filterTags?: string[];     // For dynamic collections
}

// ============================================
// BLOCK/OBJECT TYPES
// ============================================

export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'todoList'
  | 'toggle'
  | 'code'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'image'
  | 'video'
  | 'file'
  | 'bookmark'
  | 'embed'
  | 'database'
  | 'column'
  | 'columnList'
  | 'table'
  | 'stickyNote'       // NEW
  | 'pageEmbed'        // NEW
  | 'dynamicChart'     // NEW
  | 'group';           // NEW

export interface Block {
  id: string;
  pageId: string;
  type: BlockType;
  content: BlockContent;
  properties: BlockProperties;
  parentId: string | null;
  order: number;
  isDeleted: boolean;
  // NEW: Sharing
  isSharedObject: boolean;
  forkedFromId: string | null;
  // NEW: Grouping
  groupId: string | null;
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  // Relations
  children?: Block[];
  tags?: Tag[];
  references?: ObjectReference[];  // NEW
}

// NEW: Object Reference (tracking which pages contain this object)
export interface ObjectReference {
  id: string;
  objectId: string;
  pageId: string;
  isForked: boolean;
  forkedFromId: string | null;
  createdAt: Date;
}

// NEW: Object Group
export interface ObjectGroup {
  id: string;
  pageId: string;
  parentId: string | null;  // For nested groups
  properties: GroupProperties;
  memberIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GroupProperties {
  background: string | null;   // null = transparent/inherit
  border: string | null;       // null = no border
  padding: string | null;      // null = default
  borderRadius?: string;
}

// ============================================
// TAG TYPES
// ============================================

export interface Tag {
  id: string;
  name: string;
  color: string;
  symbol?: string;           // NEW: Optional symbol/icon
  description?: string;      // NEW: Tag description
  pageId?: string;           // NEW: Link to tag's dedicated page
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// VIEW TYPES
// ============================================

export type ViewType = 
  | 'table' 
  | 'board' 
  | 'calendar' 
  | 'gallery' 
  | 'list' 
  | 'timeline'
  | 'card'      // NEW: For page embedding
  | 'tag';      // NEW: Tag view for embedded pages

// ============================================
// KNOWLEDGE GRAPH TYPES
// ============================================

export interface KnowledgeGraphNode {
  id: string;
  type: 'page' | 'block' | 'tag' | 'database';
  label: string;
  icon?: string;
  color?: string;
  shape: 'rectangle' | 'circle' | 'diamond' | 'hexagon';
  position?: { x: number; y: number };
  tags?: string[];
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'parent' | 'link' | 'tag' | 'relation' | 'reference';
  color?: string;
}

export interface ConcentricRing {
  tagId: string;
  color: string;
  radius: number;
}

export interface SavedSubgraph {
  id: string;
  workspaceId: string;
  name: string;
  category?: string;
  nodeIds: string[];
  filterConfig: SubgraphFilterConfig;
  createdAt: Date;
}

export interface SubgraphFilterConfig {
  showObjects: boolean;
  showTags: boolean;
  selectedTypes: string[];
  transparencySelected: number;
  transparencyNonSelected: number;
}

// ============================================
// ANIMATION TYPES
// ============================================

export type TriggerType = 
  | 'hover' 
  | 'scroll' 
  | 'click' 
  | 'percentage' 
  | 'system';

export type AnimationTarget = 
  | 'object' 
  | 'sidebar' 
  | 'pageBackground' 
  | 'chart'
  | 'block';

export interface TriggerAnimation {
  id: string;
  triggerType: TriggerType;
  triggerConfig: TriggerConfig;
  targetType: AnimationTarget;
  targetId?: string;
  animationType: string;
  animationConfig: AnimationConfig;
}

export interface TriggerConfig {
  threshold?: number;         // For percentage triggers
  delay?: number;
  repeat?: boolean;
  event?: string;             // For system triggers
}

export interface AnimationConfig {
  duration: number;
  easing: string;
  properties: Record<string, unknown>;
}

// ============================================
// THEME TYPES
// ============================================

export type BackgroundType = 
  | 'color' 
  | 'gradient' 
  | 'pattern' 
  | 'image' 
  | 'svg'
  | 'fresnel'
  | 'animated'
  | 'interactive';

export interface ThemePreset {
  id: string;
  name: string;
  mode: 'light' | 'dark' | 'system';
  colors: ThemeColors;
  fonts: ThemeFonts;
  backgrounds: ThemeBackgrounds;
  isBuiltIn: boolean;
  isShared: boolean;
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  foreground: string;
  accent: string;
  border: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
  code: string;
  sizes: Record<string, string>;
}

export interface ThemeBackgrounds {
  sidebar: BackgroundConfig;
  page: BackgroundConfig;
  block: BackgroundConfig;
}

export interface BackgroundConfig {
  type: BackgroundType;
  value: string;
  animated?: boolean;
  interactive?: boolean;
}

// ============================================
// MEDIA TYPES
// ============================================

export type MediaType = 'emoji' | 'sticker' | 'gif' | 'svg' | 'image' | 'video';

export interface CustomMedia {
  id: string;
  workspaceId?: string;  // null = shared globally
  name: string;
  type: MediaType;
  url: string;
  isShared: boolean;
  createdBy: string;
  createdAt: Date;
}

export interface CustomFont {
  id: string;
  workspaceId: string;
  name: string;
  family: string;
  url: string;
  weights: number[];
  isShared: boolean;
  createdBy: string;
  createdAt: Date;
}

// ============================================
// DATABASE TYPES (Extended)
// ============================================

export type PropertyType =
  | 'title'
  | 'text'
  | 'number'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'phone'
  | 'file'
  | 'image'
  | 'person'
  | 'relation'
  | 'rollup'
  | 'formula'
  | 'createdTime'
  | 'lastEditedTime'
  | 'rating'        // NEW
  | 'progress';     // NEW
```

---

## Function Call Patterns

### API Route Pattern

```typescript
// Standard API route structure
// /src/app/api/[resource]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch resources
export async function GET(request: NextRequest) {
  try {
    // 1. Parse query parameters
    // 2. Validate access
    // 3. Fetch from database
    // 4. Return response
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json({ error: 'Message' }, { status: 500 });
  }
}

// POST - Create resource
export async function POST(request: NextRequest) {
  try {
    // 1. Parse body
    // 2. Validate input
    // 3. Create in database
    // 4. Return created resource
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json({ error: 'Message' }, { status: 500 });
  }
}
```

### Store Action Pattern

```typescript
// Zustand store pattern
interface StoreState {
  // State
  items: Item[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setItems: (items: Item[]) => void;
  addItem: (item: Item) => void;
  updateItem: (id: string, updates: Partial<Item>) => void;
  removeItem: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  items: [],
  isLoading: false,
  error: null,
  
  setItems: (items) => set({ items }),
  
  addItem: (item) => set((state) => ({ 
    items: [...state.items, item] 
  })),
  
  updateItem: (id, updates) => set((state) => ({
    items: state.items.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    ),
  })),
  
  removeItem: (id) => set((state) => ({
    items: state.items.filter((item) => item.id !== id),
  })),
  
  setLoading: (loading) => set({ isLoading: loading }),
  
  setError: (error) => set({ error }),
}));
```

### Component Pattern

```typescript
// Standard component structure
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store/...';
import { Button } from '@/components/ui/button';
import type { ComponentProps } from '@/types';

interface Props {
  // Props definition
}

export function Component({ }: Props) {
  // 1. State hooks
  const [localState, setLocalState] = useState();
  
  // 2. Store hooks
  const { items, addItem, updateItem } = useStore();
  
  // 3. Effects
  useEffect(() => {
    // Initialization
  }, []);
  
  // 4. Callbacks
  const handleClick = useCallback(() => {
    // Action
  }, [dependencies]);
  
  // 5. Render
  return (
    <div className="...">
      {/* Content */}
    </div>
  );
}
```

---

## Parsing Strategies

### JSON Property Parsing

```typescript
// In Prisma schema, complex objects stored as JSON strings
// Parse in TypeScript:

// Block properties
const properties: BlockProperties = JSON.parse(block.properties);

// Database property definitions
const propertyDefs: DatabaseProperty[] = JSON.parse(database.properties);

// Filter/sort conditions
const filters: FilterCondition[] = JSON.parse(view.filters);

// Safe parsing with fallback
function safeParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}
```

### Content Parsing (Rich Text)

```typescript
// Parse block content
interface BlockContent {
  text?: string;
  richText?: RichTextSegment[];
  // ...
}

// Render rich text
function renderRichText(segments: RichTextSegment[]): ReactNode {
  return segments.map((segment, index) => {
    let element: ReactNode = segment.text;
    
    if (segment.bold) element = <strong key={index}>{element}</strong>;
    if (segment.italic) element = <em key={index}>{element}</em>;
    if (segment.underline) element = <u key={index}>{element}</u>;
    // ... more formatting
    
    return <span key={index} style={{ color: segment.color }}>{element}</span>;
  });
}
```

---

## File System Operations

### Upload Handling

```typescript
// File upload utility
export async function uploadFile(
  file: File,
  type: 'media' | 'font' | 'theme',
  workspaceId?: string
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  if (workspaceId) {
    formData.append('workspaceId', workspaceId);
  }
  
  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) throw new Error('Upload failed');
  
  const { url } = await response.json();
  return url;
}
```

### Font Loading

```typescript
// Dynamic font loading
export async function loadCustomFont(font: CustomFont): Promise<void> {
  const fontFace = new FontFace(
    font.family,
    `url(${font.url})`,
    { weight: font.weights.join(',') }
  );
  
  await fontFace.load();
  document.fonts.add(fontFace);
}
```

---

## Constraints

### Database Constraints (SQLite)

1. **No native array type** - Use JSON strings
2. **No native enum type** - Use string with validation
3. **Foreign keys** - Must use `onDelete: Cascade` for cleanup
4. **Indexing** - Add indexes for frequently queried fields
5. **JSON queries** - Limited JSON query support, prefer structure data

### Frontend Constraints

1. **Bundle size** - Lazy load heavy components (graph, media)
2. **Re-renders** - Use `useMemo`, `useCallback` for expensive operations
3. **Content editable** - Handle cursor position on updates
4. **Drag and drop** - Must handle touch events for mobile
5. **Memory** - Cleanup event listeners and subscriptions

### Performance Constraints

1. **Graph nodes** - Virtualize for > 100 nodes
2. **Large documents** - Paginate or virtualize blocks
3. **Media** - Compress images, lazy load below fold
4. **Animations** - Use `requestAnimationFrame`, CSS transforms
5. **Real-time updates** - Debounce rapid state changes

### Browser Compatibility

1. **ContentEditable** - Handle browser inconsistencies
2. **File API** - Check for File/FormData support
3. **WebGL** - Check for graph rendering support
4. **Fonts** - Use WOFF2 format for best support
5. **CSS Features** - Fallbacks for newer properties

---

## Naming Conventions

### Files
- Components: PascalCase (e.g., `GraphCanvas.tsx`)
- Utilities: camelCase (e.g., `graphUtils.ts`)
- API routes: kebab-case (e.g., `object-references/`)

### TypeScript
- Interfaces: PascalCase (e.g., `KnowledgeGraphNode`)
- Types: PascalCase (e.g., `BlockType`)
- Functions: camelCase (e.g., `calculateRings`)
- Constants: SCREAMING_SNAKE_CASE (e.g., `MAX_NODES`)

### Database
- Tables: snake_case, plural (e.g., `object_references`)
- Columns: camelCase (e.g., `workspaceId`)
- Relations: descriptive names (e.g., `WorkspaceOwner`)

### CSS/Tailwind
- Use Tailwind utility classes
- Custom classes: kebab-case in globals.css
- CSS variables: kebab-case (e.g., `--background-primary`)

---

## Code Quality Checklist

Before committing code, ensure:

- [ ] TypeScript strict mode passes
- [ ] No `any` types without justification
- [ ] All props have TypeScript interfaces
- [ ] Error boundaries for components
- [ ] Loading states for async operations
- [ ] Accessible (ARIA labels, keyboard navigation)
- [ ] Responsive (mobile-first approach)
- [ ] No console.log in production code
- [ ] No hardcoded values (use constants)
- [ ] Functions have single responsibility
- [ ] Components are testable
