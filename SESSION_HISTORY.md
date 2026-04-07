# Session History - Notion Clone with Knowledge Graph

## Overview

This document summarizes the complete development history of the Notion clone application with knowledge graph features, based on available worklog entries, documentation, and code analysis.

---

## Part 1: Project Foundation

### Initial Architecture

The project was built as a Notion clone with:
- **Framework**: Next.js 16 with App Router
- **Database**: SQLite via Prisma ORM
- **State Management**: Zustand stores (graphStore, editorStore)
- **UI**: Tailwind CSS with shadcn/ui components

### Core Data Models

1. **Page Model**: Multi-purpose entities (content, folders, dashboards, tags)
2. **Block Model**: Content blocks with sharing and grouping capabilities
3. **Tag Model**: Categorization system for pages and objects
4. **GraphEdge Model**: Persistent knowledge graph edges

---

## Part 2: Knowledge Graph Implementation

### Phase 1: Graph Sync Mechanism Analysis

**Task ID: 2 - Comprehensive Codebase Analysis**

The graph sync mechanism was thoroughly analyzed:

#### Key Components:
- `rebuildFromPages()` - Main sync function that converts pages to graph nodes/edges
- `onBlocksSaved` callback - Triggers graph refresh when blocks change
- `refreshAllPages()` - Fetches all pages from API for graph rebuild

#### Data Flow:
```
App Mount → fetch pages → setAllPages() → useEffect → rebuildFromPages()
                                              ↓
                              Parse blocks for references:
                              - pageEmbed blocks → content.pageId → edges
                              - [[page name]] links → text match → edges
                                              ↓
                              set({ nodes, edges }) in graphStore
```

#### Edge Types:
| Type | Source | Description |
|------|--------|-------------|
| `embed` | pageEmbed block | Direct pageId reference from `content.pageId` |
| `wiki-link` | Block text | Wiki link `[[pageId|text]]` in any text block |
| `parent` | Page hierarchy | Parent-child relationship from `parentId` field |

---

### Phase 2: Edge Case Fixes (Task ID: 3)

#### Problem 1: Wiki Link Removal Not Syncing
**Issue**: When wiki links were removed from text, the graph still showed stale edges.

**Root Cause**: The sync trigger only detected when wiki links WERE PRESENT, not when removed.

**Fix Applied**:
```typescript
// BEFORE: Conditional trigger
if (block.type === 'pageEmbed' || /\[\[[^\]]+\]\]/.test(block.content.text)) {
  onBlocksSaved?.();
}

// AFTER: Always sync on block save
onBlocksSaved?.(); // rebuildFromPages handles everything
```

#### Problem 2: Block Deletion Race Condition
**Issue**: When a block was deleted during edit, local state differed from database state.

**Fix Applied**:
```typescript
// Always sync on block deletion - we can't reliably know database state
onBlocksSaved?.();
```

#### Problem 3: Page Property Changes Not Syncing
**Issue**: Only `title` changes triggered graph refresh, but `icon`, `type`, and `isFavorite` also affect the graph.

**Fix Applied**:
```typescript
const graphAffectingProps = ['title', 'type', 'icon', 'isFavorite'] as const;
const affectsGraph = graphAffectingProps.some(prop => updates[prop] !== undefined);

if (affectsGraph) {
  refreshAllPages();
}
```

---

### Phase 3: Event-Driven Architecture Upgrade

#### Problem with Previous Architecture:
1. Graph was **in-memory only** (Zustand store) - lost on page refresh
2. Wiki links used **page titles** - broke when pages were renamed
3. Full rebuild on every change - inefficient for large datasets
4. Not queryable by external systems

#### New Architecture:

```
┌─────────────────┐     ┌─────────────────┐
│   Page/Block    │     │   GraphEdge     │
│    Database     │────►│    Database     │
│   (SQLite)      │     │   (Same DB)     │
└─────────────────┘     └─────────────────┘
         │                       │
         │ Events                │ API
         │ (CRUD triggers)       │ queries
         ▼                       ▼
┌─────────────────────────────────────────┐
│           Graph Sync Service            │
│  - syncPageEdges(pageId, operation)     │
│  - syncBlockEdges(blockId, operation)   │
│  - rebuildGraphForWorkspace()           │
└─────────────────────────────────────────┘
```

#### GraphEdge Model (Added to Prisma Schema):
```prisma
model GraphEdge {
  id            String     @id @default(cuid())
  workspaceId   String     // Multi-tenant isolation
  sourcePageId  String     // Page containing the reference
  targetPageId  String     // Page being referenced
  sourceType    String     // "embed", "wiki-link", "parent"
  sourceBlockId String?    // Block containing the reference
  displayText   String?    // Display text for wiki links
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  @@unique([workspaceId, sourcePageId, targetPageId, sourceType])
  @@map("graph_edges")
}
```

#### ID-Based Wiki Links:
**Old format:** `[[Meeting Notes]]` - breaks on rename
**New format:** `[[cm5x12345|Meeting Notes]]` - survives renames

Benefits:
- Links survive page renames
- Handles duplicate page names correctly
- Faster lookup (direct ID instead of name search)

---

## Part 4: Graph Sync Service (`lib/graphSync.ts`)

### Functions Implemented:

#### `syncPageEdges(pageId, operation, data?)`
Called on page create/update/delete:
- Creates parent edge if `parentId` exists
- Removes all edges when page is deleted

#### `syncBlockEdges(blockId, operation, data?)`
Called on block create/update/delete:
- Parses `pageEmbed` blocks for direct references
- Extracts wiki links from text content
- Creates edges with proper source types

#### `rebuildGraphForWorkspace(workspaceId)`
Full rebuild for repair/initial sync:
1. Clears existing edges
2. Gets all pages with blocks
3. Processes each page and block
4. Creates all edges from scratch

#### `getGraphForWorkspace(workspaceId)`
Query API for external systems:
```json
{
  "nodes": [{ "id": "...", "type": "page", "label": "Title", "icon": "📄" }],
  "edges": [{ "id": "...", "source": "id1", "target": "id2", "type": "embed" }]
}
```

---

## Part 5: SQLite Compatibility Issues

### Problem: `mode: 'insensitive'` Not Supported
SQLite doesn't support Prisma's `mode: 'insensitive'` filter option (PostgreSQL/MySQL only).

**Location**: `/src/lib/graphSync.ts` line 304

**Code with Issue**:
```typescript
const targetPage = await db.page.findFirst({
  where: {
    title: { equals: link.displayText, mode: 'insensitive' }, // ERROR
    workspaceId,
  },
});
```

**Fix Required**:
```typescript
// SQLite doesn't support mode: 'insensitive'
// Manual case-insensitive comparison needed
const pages = await db.page.findMany({
  where: { workspaceId },
});
const targetPage = pages.find(p => 
  p.title.toLowerCase() === link.displayText.toLowerCase()
);
```

### Problem: `skipDuplicates` Not Supported
SQLite doesn't support `skipDuplicates: true` in Prisma's `createMany`.

---

## Part 6: Category System (In Progress)

### Original Category System:
```typescript
type GraphCategory = 'pages' | 'tags' | 'databases' | 'objects';
```

### Proposed Universal Category System:

Based on user requirements (from conversation summary):

1. **Pages** - Default category, cannot be changed by user
   - Nodes represent pages
   - Pages reference other pages

2. **Objects** - Default category, cannot be changed by user
   - Nodes represent blocks within pages
   - Objects reference blocks

3. **Tags** - Default category, user can add pages/objects into it
   - User-defined groupings
   - Can contain pages and objects

### Key Points:
- **Databases removed as a category** (databases are pages with type='database')
- **Pages and Objects are fixed** - user cannot modify these
- **Tags are user-configurable** - user can assign pages/objects to tags

### Current State (graphStore.ts):
The store still has the old category system with databases included:
```typescript
export type GraphCategory = 'pages' | 'tags' | 'databases' | 'objects';
```

This needs to be updated to the new universal category system.

---

## Part 7: Files and Their Responsibilities

| File | Responsibility |
|------|----------------|
| `/src/app/page.tsx` | Main entry, orchestrates all data flow, calls rebuildFromPages |
| `/src/store/graphStore.ts` | Knowledge graph state, rebuildFromPages logic |
| `/src/store/editorStore.ts` | Editor/workspace state management |
| `/src/lib/graphSync.ts` | Graph sync service for event-driven updates |
| `/src/components/graph/InteractiveKnowledgeGraph.tsx` | Renders knowledge graph SVG |
| `/src/components/graph/KnowledgeGraphPanel.tsx` | Category/filter controls |
| `/src/components/editor/BlockEditor.tsx` | Block editing, triggers onBlocksSaved |
| `/src/app/api/graph/route.ts` | Graph API for external queries |
| `/src/app/api/custom-categories/route.ts` | Custom category persistence |

---

## Part 8: Edge Cases Summary

| # | Edge Case | Status | How Handled |
|---|-----------|--------|-------------|
| 1 | pageEmbed created | ✅ Fixed | Always syncs on block save |
| 2 | pageEmbed deleted | ✅ Fixed | Always syncs on block delete |
| 3 | pageEmbed target changed | ✅ Fixed | Always syncs on block save |
| 4 | Wiki link added | ✅ Fixed | Always syncs on block save |
| 5 | Wiki link removed | ✅ Fixed | Always syncs on block save |
| 6 | Block with wiki link deleted | ✅ Fixed | Always syncs on block delete |
| 7 | Block type changed | ✅ Fixed | Always syncs on block save |
| 8 | Block deleted during edit | ✅ Fixed | Always syncs on block delete |
| 9 | Page created | ✅ Fixed | `refreshAllPages()` called |
| 10 | Page deleted | ✅ Fixed | `refreshAllPages()` called |
| 11 | Page title renamed | ✅ Fixed | `refreshAllPages()` on title change |
| 12 | Page icon changed | ✅ Fixed | `refreshAllPages()` on icon change |
| 13 | Page type changed | ✅ Fixed | `refreshAllPages()` on type change |
| 14 | Page favorite status changed | ✅ Fixed | `refreshAllPages()` on isFavorite change |
| 15 | Code blocks with `[[text]]` | ⚠️ Known | Creates edge (intentional for now) |
| 16 | SQLite `mode: 'insensitive'` | ❌ Not Fixed | Still in code at graphSync.ts:304 |

---

## Part 9: Known Issues (Unresolved from Previous Session)

### 1. SQLite Compatibility in graphSync.ts
**File**: `/src/lib/graphSync.ts` line 304
**Issue**: `mode: 'insensitive'` not supported by SQLite
**Required Fix**: Implement manual case-insensitive comparison

### 2. Missing Type Properties
**File**: `/src/components/layout/Sidebar.tsx`
**Issue**: Sample pages missing `type` property and theme settings
**Required Fix**: Add `type: 'page'` and theme properties to sample data

### 3. Missing BlockContent Properties
**File**: `/src/types/index.ts`
**Issue**: `BlockContent` interface missing `pageId`, `viewType`, `config` for pageEmbed blocks

---

## Part 10: Requirements Documents

### requirements.md
Contains detailed specifications for:
- Phase 1: Core Editor (Completed)
- Phase 2: Page Reference System (Completed)
- Phase 3: Theme & Visual Customization (In Progress)
- Phase 4: Advanced Features (Planned)

### docs/REQUIREMENTS.md
Contains 19 feature requirements with priorities:
1. Pages as Folders/Dashboards
2. Other Notion Functionalities (Stored)
3. Knowledge Graph
4. Tags
5. Theme & Customization
6. Theme Library
7. Background Patterns/Art
8. Fonts Library
9. Media Support
10. Tables, Graphs, Calculations
11. Page Embedding & Views
12. YouTube/Social Media Embedding (Stored)
13. AI Integration (Stored)
14. Dynamic Charts & Animated Visualization
15. Objects (Content Blocks)
16. Object Selection & Grouping
17. Layout & Stacking System
18. Trigger Animations
19. Dynamic Collections

### requirements_2.md (Mentioned but not found)
User mentioned this document was created for the universal category system, but it was not found in the codebase. This may have been lost during the session context overflow.

---

## Part 11: Implementation Phases

### Phase 1: Foundation & Data Model
- Extended Prisma schema with new models
- Added TypeScript type definitions
- Created base API routes

### Phase 2: Page Reference System
- Page reference CRUD operations
- Embedded page view components
- Page embed block type

### Phase 3: Tag System
- Tag creation and management
- Tag application to pages/objects

### Phase 4: Object System Enhancement
- Object sharing and forking
- Object grouping
- Layout orchestration

### Phase 5: Knowledge Graph
- Graph visualization
- Filtering and categories
- Saved subgraphs

### Phase 6+: Theme, Animation, Media Systems
- Background customization
- Trigger animations
- Custom fonts and media

---

## Summary

This Notion clone has evolved into a comprehensive knowledge management system with:

1. **Event-Driven Graph Sync**: Real-time knowledge graph updates
2. **Persistent Graph Edges**: Database-backed graph storage
3. **ID-Based Wiki Links**: Links that survive page renames
4. **Custom Categories**: User-defined graph groupings
5. **SQLite Compatibility Issues**: Some fixes still pending

The architecture follows a full rebuild strategy for graph synchronization, ensuring consistency at the cost of efficiency for large datasets.

---

## Next Steps Required

1. **Fix SQLite compatibility** in `graphSync.ts`
2. **Implement universal category system**:
   - Remove 'databases' from GraphCategory
   - Make 'pages' and 'objects' immutable
   - Make 'tags' user-configurable
3. **Create requirements_2.md** with detailed universal category specifications
4. **Fix missing properties** in sample data and types
