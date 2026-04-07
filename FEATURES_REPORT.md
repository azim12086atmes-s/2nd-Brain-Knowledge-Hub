# Knowledge Hub - Comprehensive Features Report

This document provides a thorough overview of all implemented features in the Knowledge Hub application.

---

## Table of Contents

1. [Pages System](#1-pages-system)
2. [Blocks System](#2-blocks-system)
3. [Knowledge Graph System](#3-knowledge-graph-system)
4. [Database System](#4-database-system)
5. [Navigation & Search](#5-navigation--search)
6. [Tags System](#6-tags-system)
7. [Workspace & Customization](#7-workspace--customization)
8. [Data Models & Schema](#8-data-models--schema)

---

## 1. Pages System

### 1.1 Page Types

| Type | Description | Icon Color |
|------|-------------|------------|
| `page` | Standard content page | Default |
| `folder` | Container for child pages | Amber/Yellow |
| `database` | Database page with entries | Purple |
| `tag` | Tag-specific page | Orange |

**File:** `prisma/schema.prisma` (lines 146-201)

### 1.2 Page Properties

Each page has the following properties:

| Property | Type | Description |
|----------|------|-------------|
| `id` | string (cuid) | Unique identifier |
| `title` | string | Page title (default: "Untitled") |
| `icon` | string? | Emoji or custom icon URL |
| `coverImage` | string? | Cover image URL |
| `parentId` | string? | Parent page ID for hierarchy |
| `workspaceId` | string | Workspace reference |
| `creatorId` | string | User who created the page |
| `type` | string | Page type (page/folder/database/tag) |
| `isArchived` | boolean | Soft delete flag |
| `isLocked` | boolean | Lock editing flag |
| `isFavorite` | boolean | Favorite/starred flag |
| `isPublished` | boolean | Publication status |
| `order` | int | Position among siblings |
| `theme` | string? | Theme override (light/dark/inherit) |
| `backgroundType` | string? | Background style type |
| `backgroundValue` | string? | Background value (color/gradient/image) |
| `backgroundOpacity` | float | Background transparency |
| `headerBackground` | string? | Header area background |
| `fontFamily` | string? | Custom font family |
| `defaultViewType` | string? | Default view for page embeds |
| `viewConfig` | string (JSON) | View configuration |

### 1.3 Page Hierarchy

- Pages can have a `parentId` to form a tree structure
- The `order` field determines position among siblings
- Recursive tree is built in `page.tsx` via `transformPagesToTree()` function
- PageTree component renders the hierarchy with proper indentation

### 1.4 Page CRUD Operations

**API Routes:** `src/app/api/pages/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/pages?workspaceId=xxx` | Get all pages for workspace |
| GET | `/api/pages?workspaceId=xxx&parentId=yyy` | Get children of a page |
| GET | `/api/pages?workspaceId=xxx&includeChildren=true` | Get pages with nested children |
| POST | `/api/pages` | Create new page |
| GET | `/api/pages/[id]` | Get single page with blocks/databases |
| PUT | `/api/pages/[id]` | Update page properties |
| DELETE | `/api/pages/[id]` | Delete page (cascades to children) |
| POST | `/api/pages/reorder` | Reorder/move a single page |
| PUT | `/api/pages/reorder` | Batch reorder multiple pages |

### 1.5 Page Features

#### Cover Image System
**File:** `src/components/page/CoverHeader.tsx`

- **Add Cover:** Upload image, paste URL, or generate with AI
- **Reposition:** Drag to adjust image position (vertical)
- **Change:** Replace with new image
- **Remove:** Delete cover entirely
- **Header Background:** Customize header area background (transparent, white, gray, black)

#### Icon System
- Click icon to change via emoji input
- Icons are displayed in sidebar, knowledge graph, and page header
- Remove icon option available

#### Title Editing
- Inline editing with `contentEditable`
- Save on blur or Enter key

#### Favorite System
- Pages can be marked as favorite (`isFavorite: true`)
- Favorites show in dedicated section in sidebar
- Favorite pages get amber color (`#f59e0b`) in knowledge graph

### 1.6 Page Reordering (Drag & Drop)

**Implemented in Phase 4:**

- Drag pages to reorder within same parent
- Drag pages into folders to change parent
- Visual feedback: drop position indicator ('before', 'after', 'inside')
- Optimistic UI update with rollback on error
- Backend: `POST /api/pages/reorder` with transaction

**Files:**
- `src/components/layout/PageTree.tsx` - Drag handlers
- `src/components/layout/Sidebar.tsx` - Prop forwarding
- `src/app/page.tsx` - `handleReorderPage` callback

---

## 2. Blocks System

### 2.1 Block Types (26 Defined)

**File:** `src/types/index.ts` (lines 5-30)

| Type | Status | Description |
|------|--------|-------------|
| `paragraph` | ✅ Implemented | Basic text paragraph |
| `heading1` | ✅ Implemented | Large heading (H1) |
| `heading2` | ✅ Implemented | Medium heading (H2) |
| `heading3` | ✅ Implemented | Small heading (H3) |
| `bulletList` | ✅ Implemented | Bulleted list item |
| `numberedList` | ✅ Implemented | Numbered list item |
| `todoList` | ✅ Implemented | Checkbox list item |
| `toggle` | 📝 Type Only | Collapsible content |
| `code` | ✅ Implemented | Code block with styling |
| `quote` | ✅ Implemented | Blockquote with border |
| `callout` | 📝 Type Only | Highlighted info box |
| `divider` | ✅ Implemented | Horizontal rule |
| `image` | 📝 Type Only | Image block |
| `video` | 📝 Type Only | Video block |
| `file` | 📝 Type Only | File attachment |
| `bookmark` | 📝 Type Only | Web page bookmark |
| `embed` | 📝 Type Only | Generic embed |
| `database` | 📝 Type Only | Inline database |
| `column` | 📝 Type Only | Column layout block |
| `columnList` | 📝 Type Only | Column container |
| `table` | 📝 Type Only | Table block |
| `stickyNote` | 📝 Type Only | Sticky note block |
| `pageEmbed` | ✅ Implemented | Embedded page view |
| `dynamicChart` | 📝 Type Only | Dynamic chart |
| `group` | 📝 Type Only | Block group |

### 2.2 Block Data Structure

**File:** `src/types/index.ts` (lines 73-92)

```typescript
interface Block {
  id: string;
  pageId: string;
  type: BlockType;
  content: BlockContent;
  properties: BlockProperties;
  parentId: string | null;  // For nested blocks
  order: number;
  isDeleted: boolean;
  isSharedObject: boolean;
  forkedFromId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: Block[];
  tags?: Tag[];
  references?: ObjectReference[];
  groupMember?: GroupMember;
}
```

### 2.3 BlockContent Structure

```typescript
interface BlockContent {
  text?: string;
  richText?: RichTextSegment[];
  url?: string;
  caption?: string;
  language?: string;     // For code blocks
  checked?: boolean;     // For todoList
  collapsed?: boolean;   // For toggle
  emoji?: string;        // For callout
  color?: string;
  backgroundColor?: string;
}
```

### 2.4 Rich Text Formatting

**File:** `src/types/index.ts` (lines 45-57)

```typescript
interface RichTextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
  link?: string;
  color?: string;
  backgroundColor?: string;
  fontSize?: string;
  gradient?: string;
}
```

### 2.5 Block Properties

```typescript
interface BlockProperties {
  width?: string;
  alignment?: 'left' | 'center' | 'right' | 'justify';
  color?: string;
  backgroundColor?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  gradient?: string;
  columnGroupId?: string;  // For column layout
  columnOrder?: number;    // For column layout
}
```

### 2.6 Block CRUD Operations

**API Routes:** `src/app/api/blocks/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blocks?pageId=xxx` | Get all blocks for page |
| POST | `/api/blocks` | Create new block |
| GET | `/api/blocks/[id]` | Get single block with children |
| PUT | `/api/blocks/[id]` | Update block (type, content, properties, order) |
| DELETE | `/api/blocks/[id]` | Soft delete (sets `isDeleted: true`) |

### 2.7 Block Editing Features

**File:** `src/components/editor/Block.tsx`

#### Edit Mode System
- **Double-click** enters edit mode (disables drag)
- **Single click** + drag for reordering
- Edit mode enables `contentEditable` for text editing

#### Drag and Drop
- Drag blocks to reorder
- Drag to left/right edge of block to create columns
- Visual drop indicators

#### Block Handle Menu
**File:** `src/components/editor/BlockHandle.tsx`

- Add block below
- Delete block
- Duplicate block
- Convert to different type
- Convert to page embed
- Alignment options
- Text formatting options

### 2.8 Text Formatting Toolbar

**File:** `src/components/editor/TextFormatToolbar.tsx`

Floating toolbar on text selection:
- **Bold, Italic, Underline, Strikethrough**
- **Text Color:** 10 preset colors
- **Background/Highlight Color:** 10 preset colors
- **Font Size:** 8 options (xs, sm, base, lg, xl, 2xl, 3xl, 4xl)
- **Gradient Text:** 7 presets
- **Case Transform:** uppercase, lowercase, title case, swap case

### 2.9 Slash Commands

**File:** `src/components/editor/SlashCommand.tsx`

- Triggered by typing `/`
- Categories: Pages (for embedding), Basic, Advanced, Media, Database
- Page selection for creating `pageEmbed` blocks

### 2.10 Page Embed Block

**File:** `src/components/editor/blocks/PageEmbedBlock.tsx`

Displays embedded pages with 4 view types:

| View Type | Description |
|-----------|-------------|
| `card` | Card-style preview with cover and icon |
| `tag` | Compact tag-style display |
| `list` | List item style |
| `gallery` | Gallery card style |

Features:
- Fetches embedded page data
- Dropdown to change view type
- Navigate to source page
- Remove embed

### 2.11 Wiki Links

**File:** `src/lib/graphSync.ts`

Internal linking format:
- **ID-based (recommended):** `[[pageId|display text]]` - survives renames
- **Name-based (legacy):** `[[page name]]` - backward compatible

Parsing functions:
- `extractWikiLinks(text)` - Find all wiki links in content
- `parseWikiLinkContent(linkContent)` - Parse individual link
- `createWikiLink(pageId, displayText)` - Create wiki link string

### 2.12 Column Layout

- Detected via `columnGroupId` in block properties
- Blocks with same `columnGroupId` rendered side-by-side
- `columnOrder` determines left-to-right position
- Created by dragging to left/right edge of existing block

---

## 3. Knowledge Graph System

### 3.1 Core Files

| File | Purpose |
|------|---------|
| `src/store/graphStore.ts` | Zustand state management |
| `src/components/graph/InteractiveKnowledgeGraph.tsx` | SVG visualization |
| `src/components/graph/KnowledgeGraphPanel.tsx` | Control panel UI |
| `src/components/graph/KnowledgeGraphDropdown.tsx` | Dropdown menu |
| `src/components/graph/NodePreviewPopup.tsx` | Node preview on hover |
| `src/lib/graphSync.ts` | Sync service for edges |

### 3.2 Node Types and Shapes

| Category | Shape | Color | Size |
|----------|-------|-------|------|
| Pages | Rectangle (rounded) | `#6366f1` (Indigo) | 24px |
| Tags | Triangle | `#f59e0b` (Amber) | 18px |
| Objects | Circle | `#22c55e` (Green) | 16px |

**Node Type Mapping:**
- `page` → pages
- `folder` → pages
- `database` → pages
- `tag` → tags
- `block` → objects

### 3.3 Edge Types (Graph Relationships)

| Source Type | Description | Created By |
|-------------|-------------|------------|
| `embed` | Page embed block | `pageEmbed` block with `content.pageId` |
| `wiki-link` | Wiki link syntax | `[[pageId|text]]` in block content |
| `parent` | Page hierarchy | Page's `parentId` field |

### 3.4 Category System

#### Built-in Categories
| Category | Description | Computed From |
|----------|-------------|---------------|
| `pages` | All pages, folders, databases | Node type |
| `tags` | Tag pages | Node type |
| `objects` | Content blocks | Node type |

#### Custom Categories

**Database Model:** `Category` and `CategoryPage`

```prisma
model Category {
  id          String   @id @default(cuid())
  workspaceId String
  name        String
  color       String   @default("#6366f1")
  type        String   @default("custom") // "custom" or "tag"
  pages       CategoryPage[]
}

model CategoryPage {
  categoryId  String
  pageId      String
  addedAt     DateTime @default(now())
}
```

**API Routes:** `src/app/api/categories/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories?workspaceId=xxx` | List all categories |
| POST | `/api/categories` | Create category |
| GET | `/api/categories/[id]` | Get single category |
| PUT | `/api/categories/[id]` | Update category |
| DELETE | `/api/categories/[id]` | Delete (custom only) |
| GET | `/api/categories/[id]/pages` | Get pages in category |
| POST | `/api/categories/[id]/pages` | Add pages to category |
| PUT | `/api/categories/[id]/pages` | Replace all pages (for editing) |
| DELETE | `/api/categories/[id]/pages?pageId=xxx` | Remove page from category |

### 3.5 Category Editing with Node Selection

**Workflow:**
1. Click Edit on a category in Knowledge Graph panel
2. Graph opens with existing nodes **pre-selected** (green ring)
3. Click nodes to toggle selection (add/remove)
4. Click Save to persist changes
5. Click X to cancel

**Implementation:**
- `startEditingCategory(id)` - Pre-populates with existing pageIds
- `toggleNodeForCategory(nodeId)` - Toggle selection
- `saveCustomCategoryNodes()` - Uses PUT to replace all pages

### 3.6 Graph Filtering and Opacity

**Controls in Knowledge Graph Panel:**

| Control | Range | Description |
|---------|-------|-------------|
| Active Opacity | 20% - 100% | Opacity for nodes in enabled categories |
| Inactive Opacity | 5% - 80% | Opacity for nodes not in enabled categories |

**Category Toggle:**
- Toggle built-in categories (pages, tags, objects)
- Toggle custom categories
- Multiple categories can be enabled simultaneously

### 3.7 Saved Subgraphs

**Interface:**
```typescript
interface SavedSubgraph {
  id: string;
  name: string;
  nodeIds: string[];
  color: string;
  createdAt: Date;
}
```

**Features:**
- Create from selected nodes + connected nodes
- Toggle active/inactive
- Union or Intersection operations for multiple active subgraphs

### 3.8 Multi-Selection Visualization

**Selection Ring Colors:**
```typescript
const SELECTION_RING_COLORS = [
  '#22c55e', // Green - 1st
  '#ef4444', // Red - 2nd
  '#3b82f6', // Blue - 3rd
  '#f59e0b', // Amber - 4th
  '#8b5cf6', // Purple - 5th
  '#ec4899', // Pink - 6th
  '#06b6d4', // Cyan - 7th
  '#84cc16', // Lime - 8th
];
```

- Ctrl/Cmd + click for multi-select
- Connected nodes show stacked colored rings
- Each ring corresponds to a selected node it's connected to

### 3.9 Graph Persistence

**Database Model:** `GraphEdge`

```prisma
model GraphEdge {
  id            String   @id @default(cuid())
  workspaceId   String
  sourcePageId  String
  targetPageId  String
  sourceType    String   // embed, wiki-link, parent
  sourceBlockId String?  // Block ID (null for parent edges)
  displayText   String?  // Display text for wiki links
}
```

### 3.10 Graph Sync Service

**Functions:**
- `syncPageEdges()` - Handle page create/update/delete
- `syncBlockEdges()` - Handle block content changes
- `rebuildGraphForWorkspace()` - Full graph rebuild
- `getGraphForWorkspace()` - Query full graph
- `getEdgesForPage()` - Get connections for a page

---

## 4. Database System

### 4.1 Database Model

**File:** `prisma/schema.prisma` (lines 268-323)

```prisma
model Database {
  id          String   @id @default(cuid())
  pageId      String
  name        String   @default("Untitled Database")
  description String?
  properties  String   @default("[]") // JSON array
  views       DatabaseView[]
  entries     DatabaseEntry[]
}

model DatabaseView {
  id            String   @id @default(cuid())
  databaseId    String
  name          String
  type          String   // table, board, calendar, gallery, list, timeline
  filters       String   @default("[]")
  sorts         String   @default("[]")
  groupBy       String?
  visibleProperties String @default("[]")
  isDefault     Boolean  @default(false)
}

model DatabaseEntry {
  id            String   @id @default(cuid())
  databaseId    String
  pageId        String?
  title         String   @default("Untitled")
  properties    String   @default("{}")
  order         Int      @default(0)
  createdById   String?
}
```

### 4.2 Property Types

**File:** `src/types/index.ts` (lines 200-218)

| Type | Description |
|------|-------------|
| `title` | Title property |
| `text` | Plain text |
| `number` | Numeric value |
| `select` | Single select |
| `multiSelect` | Multiple select |
| `date` | Date picker |
| `checkbox` | Boolean checkbox |
| `url` | URL field |
| `email` | Email field |
| `phone` | Phone number |
| `file` | File attachment |
| `image` | Image field |
| `person` | User reference |
| `relation` | Relation to another database |
| `rollup` | Rollup from relation |
| `formula` | Formula field |
| `createdTime` | Creation timestamp |
| `lastEditedTime` | Last edit timestamp |

### 4.3 View Types

| View | Status | Description |
|------|--------|-------------|
| `table` | ✅ Implemented | Spreadsheet-style table |
| `board` | ✅ Implemented | Kanban board (grouped by status) |
| `calendar` | 📝 UI Only | Calendar view |
| `gallery` | ✅ Implemented | Card gallery |
| `list` | ✅ Implemented | Simple list |
| `timeline` | 📝 UI Only | Timeline/Gantt view |

### 4.4 Database View Component

**File:** `src/components/database/DatabaseView.tsx`

Features:
- Tab-based view switching
- Filter button (UI only)
- Sort button (UI only)
- Add new entry
- Inline cell editing
- Select dropdown for select properties
- Date picker for date properties
- Checkbox for boolean properties

---

## 5. Navigation & Search

### 5.1 Quick Switcher

**File:** `src/components/navigation/QuickSwitcher.tsx`

**Keyboard Shortcut:** `Cmd/Ctrl + K`

**Features:**
- Search all pages by title
- Fuzzy matching with scoring
- Recent pages section (last 10)
- Favorite pages section
- Keyboard navigation (↑↓, Enter, Esc)
- Create new page from search query

**Search Scoring:**
- Exact match: 200 points
- Starts with query: 150 points
- Contains query: 100 points
- Fuzzy match: 50 points
- Recent/favorite bonus: +10/+5 points

### 5.2 Sidebar

**File:** `src/components/layout/Sidebar.tsx`

**Sections:**
1. **Workspace Header** - Name, icon, settings dropdown
2. **Search Bar** - Quick search
3. **Favorites** - Starred pages
4. **Categories** - Built-in + custom categories with enable/disable
5. **Pages** - Hierarchical page tree

**Page Tree Features:**
- Expand/collapse folders
- Hover actions (add subpage, delete, more options)
- Drag and drop reordering
- Active page highlighting
- Folder icon with child count

### 5.3 Page Tree

**File:** `src/components/layout/PageTree.tsx`

**Features:**
- Recursive rendering with depth indentation
- Drag and drop for reordering
- Drop into folders
- Hover actions:
  - Add subpage (for folders: page or folder)
  - Delete with confirmation dialog
  - More options menu

---

## 6. Tags System

### 6.1 Tag Model

**File:** `prisma/schema.prisma` (lines 94-114)

```prisma
model Tag {
  id          String   @id @default(cuid())
  name        String
  color       String   @default("#6b7280")
  symbol      String?  // Optional symbol/icon
  description String?
  pageId      String?  @unique // Link to tag's dedicated page
  workspaceId String
  pageTags    PageTag[]
  blockTags   BlockTag[]
}
```

### 6.2 Tag Relations

**PageTag Junction:**
```prisma
model PageTag {
  pageId      String
  tagId       String
  createdAt   DateTime @default(now())
}
```

**BlockTag Junction:**
```prisma
model BlockTag {
  blockId     String
  tagId       String
  createdAt   DateTime @default(now())
}
```

### 6.3 Features
- Tags can be applied to pages and blocks
- Each tag can have a dedicated page (`pageId`)
- Unique constraint on tag name per workspace

---

## 7. Workspace & Customization

### 7.1 Workspace Model

**File:** `prisma/schema.prisma` (lines 36-73)

```prisma
model Workspace {
  id          String   @id @default(cuid())
  name        String
  icon        String?
  description String?
  ownerId     String
  // Theme settings
  theme       String   @default("system") // light, dark, system
  primaryColor String  @default("#2563eb")
  // Page Background
  backgroundType String @default("color")
  backgroundValue String?
  // Sidebar Background
  sidebarBackgroundType String @default("color")
  sidebarBackgroundValue String?
  sidebarBackgroundOpacity Float @default(0.95)
  // Font settings
  fontFamily  String   @default("inter")
  fontSize    String   @default("medium") // small, medium, large
}
```

### 7.2 Background Types

**For Main Content:**
- `color` - Solid color
- `gradient` - CSS gradient
- `pattern` - Pattern image
- `image` - Background image
- `svg` - SVG background
- `fresnel` - Fresnel effect
- `animated` - Animated background
- `interactive` - Interactive background

**For Sidebar:**
- `color` - Solid color
- `gradient` - CSS gradient
- `pattern` - Pattern image
- `image` - Background image
- `svg` - SVG background
- `frosted` - Frosted glass effect
- `transparent` - Transparent

### 7.3 Workspace Members

**File:** `prisma/schema.prisma` (lines 75-88)

```prisma
model WorkspaceMember {
  id          String   @id @default(cuid())
  workspaceId String
  userId      String
  role        String   @default("member") // owner, admin, member, guest
  joinedAt    DateTime @default(now())
}
```

### 7.4 Theme Settings

**Theme Modes:**
- `light` - Light mode
- `dark` - Dark mode
- `system` - Follow system preference

**Font Sizes:**
- `small`
- `medium`
- `large`

---

## 8. Data Models & Schema

### 8.1 Core Models

| Model | Description |
|-------|-------------|
| `User` | User accounts with email, name, avatar |
| `Workspace` | Workspace container with settings |
| `WorkspaceMember` | User-workspace membership |
| `Page` | Content pages with hierarchy |
| `Block` | Content blocks within pages |
| `Tag` | Tags for pages and blocks |
| `PageTag` | Page-tag junction |
| `BlockTag` | Block-tag junction |
| `Database` | Database definition |
| `DatabaseView` | Saved database views |
| `DatabaseEntry` | Database row entries |
| `Embed` | External embeds (YouTube, etc.) |
| `Comment` | Comments on pages/blocks |
| `Category` | Knowledge graph categories |
| `CategoryPage` | Category-page junction |
| `SavedSubgraph` | Saved graph selections |
| `GraphEdge` | Knowledge graph edges |
| `ObjectReference` | Object (block) references |
| `ObjectGroup` | Block groups |
| `GroupMember` | Group-block junction |
| `PageReference` | Page-to-page references |
| `TriggerAnimation` | Animation triggers |
| `CustomFont` | Custom fonts |
| `CustomMedia` | Custom media assets |

### 8.2 Junction Tables

| Table | Connects |
|-------|----------|
| `PageTag` | Pages ↔ Tags |
| `BlockTag` | Blocks ↔ Tags |
| `CategoryPage` | Categories ↔ Pages |
| `GroupMember` | Groups ↔ Blocks |
| `WorkspaceMember` | Workspaces ↔ Users |

### 8.3 Hierarchy Relations

**Page Hierarchy:**
- `Page.parentId` → `Page` (self-referential)
- `Page.children` → `Page[]`

**Block Hierarchy:**
- `Block.parentId` → `Block` (self-referential)
- `Block.children` → `Block[]`

**Group Hierarchy:**
- `ObjectGroup.parentId` → `ObjectGroup`
- `ObjectGroup.children` → `ObjectGroup[]`

**Comment Threading:**
- `Comment.parentId` → `Comment`
- `Comment.replies` → `Comment[]`

---

## Summary

### Fully Implemented Features

1. **Pages:** CRUD, hierarchy, types, favorites, covers, icons, reordering
2. **Blocks:** 8 fully implemented types, rich text formatting, drag-drop, columns
3. **Knowledge Graph:** Visualization, categories, editing, saved subgraphs, multi-select
4. **Database:** Table, board, list, gallery views, property types, inline editing
5. **Navigation:** Quick switcher, sidebar, page tree, search
6. **Tags:** Page/block tagging, tag pages
7. **Workspace:** Theme settings, backgrounds, members

### Partially Implemented (Type Defined, UI Missing)

- Toggle blocks
- Callout blocks
- Image/video/file blocks
- Bookmark blocks
- Calendar view for databases
- Timeline view for databases
- Custom fonts/media
- Trigger animations

---

*Report generated from codebase analysis*
*Last updated: Current session*
