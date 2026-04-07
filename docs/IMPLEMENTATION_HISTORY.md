# Knowledge Hub - Implementation History & Block Features

## Summary of Previous Sessions

### 1. Categories System (Implemented)

#### What Was Done:
- **Removed "databases" as a separate category** - Database pages now fall under "pages" category
- **Created unified Category system** - Shared between Page Tree and Knowledge Graph
- **Built-in categories**: `pages`, `tags`, `objects` (immutable, determined by node type)
- **Custom categories**: User-created, stored in database

#### Database Schema:
```prisma
model Category {
  id          String   @id @default(cuid())
  workspaceId String
  name        String
  color       String   @default("#6366f1")
  type        String   @default("custom") // "custom" or "tag"
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  workspace   Workspace     @relation(...)
  pages       CategoryPage[]
}

model CategoryPage {
  categoryId  String
  pageId      String
  addedAt     DateTime @default(now())

  category    Category @relation(...)
  page        Page     @relation(...)

  @@id([categoryId, pageId])
}
```

#### How Categories Work:
| Category | Type | How Determined |
|----------|------|----------------|
| pages | Built-in | Automatic by node type (page, folder, database) |
| tags | Built-in | User assigns pages to this category |
| objects | Built-in | Automatic by node type (block) |
| Custom | User-defined | User creates and assigns pages |

#### API Endpoints Created:
- `GET/POST /api/categories` - List/Create categories
- `GET/PUT/DELETE /api/categories/[id]` - CRUD for category
- `POST/DELETE /api/categories/[id]/pages` - Add/Remove pages from category

---

### 2. Block Features Discussed (Pending Implementation)

#### Feature 1: Sync Objects with Page Blocks
**Status**: Needs Investigation

**What it means**:
- Blocks (objects) in the Knowledge Graph should reference the same data as blocks in pages
- When a block is edited in a page, it should update in the graph
- When a block is selected in the graph, it should link to the containing page

**Current Implementation**:
- `rebuildFromPages()` in graphStore.ts creates block nodes from page data
- Block nodes have `parentPageId` property to track which page contains them
- "Contains" edges are created: `page -> block`

**What's Missing**:
- Clicking a block node in graph should scroll to that block in the page
- Real-time sync when block content changes
- Block preview popup when hovering block nodes

---

#### Feature 2: Common/Shared Blocks Between Pages
**Status**: Schema Ready, UI Missing

**Schema Already Exists**:
```prisma
model Block {
  isSharedObject  Boolean   @default(false)
  forkedFromId    String?   // Original block ID if this is a fork
  // ...
}

model ObjectReference {
  id            String   @id @default(cuid())
  objectId      String   // The block being referenced
  pageId        String   // Page containing the object
  isForked      Boolean  @default(false)
  forkedFromId  String?  // Original object ID if forked
  // ...
}
```

**What's Missing**:
- UI to mark a block as "shared object"
- UI to insert a shared block into another page
- Fork vs Reference distinction
- Sync mechanism when original block changes

---

#### Feature 3: Video & Audio Embedding Blocks
**Status**: Type Defined, Rendering Missing

**Current Block Types (from schema)**:
```
paragraph, heading1, heading2, heading3, bulletList, numberedList, 
todoList, toggle, code, quote, callout, divider, image, video, file, 
bookmark, embed, database, column, columnList, table, stickyNote, 
pageEmbed, dynamicChart, group
```

**Actually Rendered**:
- paragraph (ParagraphBlock)
- heading1-3 (HeadingBlock)
- bulletList, numberedList, todoList (ListBlock)
- quote (inline blockquote)
- code (inline pre)
- divider (hr)
- callout (inline callout)
- pageEmbed (PageEmbedBlock)

**NOT Rendered (fall through to paragraph)**:
- video, audio, file, image, bookmark, embed
- toggle, database, table, column, columnList
- stickyNote, dynamicChart, group

**What Needs to Be Built**:
1. VideoBlock component (YouTube, Vimeo embeds)
2. AudioBlock component (audio file playback)
3. ImageBlock component (with upload support)
4. FileBlock component (file attachments)
5. BookmarkBlock component (link preview cards)
6. EmbedBlock component (generic embeds)

---

#### Feature 4: 3D Clustered Graph Layout
**Status**: Not Implemented

**Current State**:
- Nodes arranged in a ring pattern
- Uses D3 force simulation (basic)

**Desired State**:
- Clusters of related nodes grouped together
- 3D or pseudo-3D visualization
- Similar to Obsidian's graph view

**What Needs to Be Done**:
- Implement force-directed clustering
- Add node grouping by category
- Add 3D perspective or depth effect
- Add camera controls (zoom, pan, rotate)

---

### 3. Page Reordering (Implemented)

#### What Was Built:
- Drag-and-drop page reordering in sidebar
- Drop position detection (before, after, inside folder)
- Visual indicators for drop positions
- API endpoint: `PATCH /api/pages/reorder`

#### Files Modified:
- `/src/components/layout/PageTree.tsx` - Drop logic
- `/src/components/layout/Sidebar.tsx` - Pass-through
- `/src/app/page.tsx` - Reorder handler
- `/src/app/api/pages/reorder/route.ts` - API

---

### 4. Wiki Links (Partially Implemented)

#### Current State:
- Wiki link syntax: `[[pageId|displayText]]`
- Links stored in block content as text
- Graph edges created from wiki links

**What's Working**:
- Parsing wiki links in content
- Creating edges in knowledge graph
- Resolving page IDs

**What's Missing**:
- Clickable wiki links in editor
- Autocomplete for wiki links
- Backlinks display
- Hover preview

---

## Files Structure Summary

### Key Files:

| File | Purpose |
|------|---------|
| `prisma/schema.prisma` | Database models |
| `src/store/graphStore.ts` | Graph state management |
| `src/store/categoryStore.ts` | Category state management |
| `src/components/graph/InteractiveKnowledgeGraph.tsx` | Graph visualization |
| `src/components/layout/PageTree.tsx` | Sidebar page tree |
| `src/components/layout/Sidebar.tsx` | Main sidebar |
| `src/app/page.tsx` | Main application page |

### API Routes:

| Route | Purpose |
|-------|---------|
| `/api/pages` | Pages CRUD |
| `/api/pages/reorder` | Batch page reordering |
| `/api/blocks` | Blocks CRUD |
| `/api/categories` | Unified categories |
| `/api/categories/[id]/pages` | Category-page relations |
| `/api/graph` | Knowledge graph data |
| `/api/saved-subgraphs` | Saved graph views |

---

## Outstanding Tasks

### High Priority:
1. **Implement VideoBlock component** - YouTube/Vimeo embeds
2. **Implement AudioBlock component** - Audio playback
3. **Block click navigation from graph** - Click block node → scroll to block in page
4. **Shared blocks UI** - Mark block as shared, insert in other pages

### Medium Priority:
5. **Wiki link clickability** - Make [[links]] clickable in editor
6. **Backlinks display** - Show pages that reference current page
7. **3D graph layout** - Clustered visualization

### Low Priority:
8. **Image upload** - Upload and store images
9. **File attachments** - Upload and link files
10. **Bookmark previews** - Fetch and display link previews

---

## Technical Decisions Made

### Categories:
- Built-in categories computed from node type (no DB storage needed)
- Custom categories stored with many-to-many relation to pages
- Single source of truth for both page tree and graph

### Blocks:
- Blocks belong to exactly one page (pageId foreign key)
- Shared blocks use ObjectReference junction table
- Forking creates a copy with reference to original

### Graph:
- Nodes: pages, folders, databases, tags, blocks
- Edges: contains, wiki-link, embed
- Visibility controlled by opacity (not filtering)
