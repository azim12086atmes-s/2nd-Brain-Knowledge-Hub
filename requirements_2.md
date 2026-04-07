# Knowledge Hub - Phase 2 Requirements

> **Status**: Planning phase - NOT to be implemented yet. Wait for command before making any schema changes.

---

## Feature 1: Sync Objects (Blocks) in Knowledge Graph with Page Blocks

**Description**: 
The "Objects" category in the knowledge graph should reference actual blocks from pages. Currently, blocks are stored as part of page content, but the knowledge graph may not be properly synced with them.

**Questions to investigate**:
- [ ] Is there a separate storage for blocks in the knowledge graph?
- [ ] How are blocks currently represented in the graph?
- [ ] Do changes to page blocks reflect in the knowledge graph?

**Implementation considerations**:
- Blocks table already exists (`blocks` in Prisma schema)
- Need to ensure knowledge graph pulls block data from the same source
- Consider block-level visibility in graph (show/hide individual blocks)

---

## Feature 2: Unified Categories for Pages and Knowledge Graph

**Description**: 
Categories should be shared between the page tree (folders) and the knowledge graph. A page/node can belong to multiple categories. Built-in categories should be the same and immutable.

**Current state**:
- Knowledge graph has: `pages`, `tags`, `objects` (built-in) + custom categories
- Pages have folders but no explicit category system
- These two systems are independent

**Requirements**:
- [ ] Create a unified category system
- [ ] Pages can belong to multiple categories
- [ ] Built-in categories (`pages`, `tags`, `objects`) are fixed and cannot be changed
- [ ] Custom categories can be created and shared between page tree and graph
- [ ] Changing category membership in one view reflects in the other

**Schema changes needed**:
- New `Category` model for custom categories
- Many-to-many relation between `Page` and `Category`
- Migrate existing `CustomCategory` to unified system

---

## Feature 3: Common/Shared Blocks Between Pages

**Description**: 
Implement the ability to share blocks between multiple pages. A single block can be referenced by multiple pages, similar to database foreign key relationships.

**Questions to investigate**:
- [ ] Does the current schema support shared blocks?
- [ ] Check `Block` model for `isSharedObject` or similar field
- [ ] How are shared blocks currently handled (if at all)?

**Implementation considerations**:
- Independent `Block` table (already exists)
- Junction table or reference system for page-block relationships
- Changes to shared block reflect in all parent pages
- Consider permissions/ownership of shared blocks

**Current schema check**:
```
blocks table has:
- isSharedObject (boolean)
- forkedFromId (reference to original block)
```

**Actions needed**:
- Verify if shared blocks are fully implemented
- Test if editing shared block updates all references
- UI for creating/inserting shared blocks

---

## Feature 4: Video and Audio Embedding Blocks

**Description**: 
Add new block types for embedding video and audio content.

**Block types to add**:
- `video` - Embed videos from URLs (YouTube, Vimeo, direct links)
- `audio` - Embed audio files and streaming links

**Implementation considerations**:
- Add to block type enum in schema
- Create editor components for video/audio blocks
- Support for:
  - URL input and validation
  - Embed preview
  - Playback controls
  - Responsive sizing

**Existing related blocks**:
- `embed` block exists but may need enhancement
- `video` block type is defined but not fully rendered

---

## Feature 5: 3D Clustered Graph Layout (Obsidian-style)

**Description**: 
Change the knowledge graph visualization from a ring layout to a 3D clustered space layout, similar to Obsidian's graph view.

**Current state**:
- Nodes arranged in a circular/ring pattern
- 2D only
- No clustering based on relationships

**Requirements**:
- [ ] Implement force-directed layout algorithm
- [ ] Cluster related nodes together
- [ ] 3D perspective (optional, or advanced 2D clustering)
- [ ] Zoom and pan in 3D space
- [ ] Node distance based on connection strength

**Technical approach**:
- Use D3.js force simulation or similar library
- Consider `react-force-graph` for 3D support
- Physics-based node positioning
- Connected nodes attract, all nodes repel slightly

---

## Schema Changes Summary

> **DO NOT IMPLEMENT YET** - Wait for explicit command

### New Models Needed:
```prisma
// Unified Category system
model Category {
  id          String   @id @default(cuid())
  workspaceId String
  name        String
  color       String
  isBuiltIn   Boolean  @default(false)  // For pages, tags, objects
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  workspace   Workspace @relation(fields: [workspaceId], references: [id])
  pages       PageCategory[]
  
  @@unique([workspaceId, name])
}

// Many-to-many for pages and categories
model PageCategory {
  pageId     String
  categoryId String
  
  page       Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  
  @@id([pageId, categoryId])
}
```

### Block Model Enhancements:
- Ensure `isSharedObject` is properly used
- Add `parentPageIds` for shared blocks (array or junction table)
- Add `video` and `audio` to block type handling

---

## Implementation Order (When Commanded)

1. **Investigate current state** - Check existing implementations
2. **Schema changes** - Add new models and relations
3. **Run migrations** - Update database
4. **Backend APIs** - Create/update endpoints
5. **Frontend components** - UI for each feature
6. **Testing** - Verify all features work together

---

## Notes

- All features are interconnected
- Feature 2 (categories) affects both pages and graph
- Feature 3 (shared blocks) may require rethinking block ownership
- Feature 5 (graph layout) is independent UI change
- Wait for explicit "implement" command before proceeding
