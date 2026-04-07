# Independent Blocks Architecture Plan

## Overview

This document outlines the plan to transform blocks from page-owned entities to independent objects that pages can reference. This is a fundamental architectural shift that enables blocks to be:
- Shared across multiple pages
- Displayed in the knowledge graph as first-class nodes
- Managed independently from pages

---

## Current Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      CURRENT MODEL                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Page (1) ──── owns ────► Block (N)                           │
│        │                                                        │
│        │ cascade delete                                         │
│        └──────────────────► When page deleted, blocks deleted  │
│                                                                 │
│   ObjectReference: Additional page references to a block       │
│   isSharedObject: Flag indicating block can be shared          │
│   forkedFromId: Tracks if block was copied from another        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Current Block Schema
```prisma
model Block {
  id            String     @id @default(cuid())
  pageId        String     // REQUIRED - block belongs to one page
  type          String
  content       String
  properties    String
  parentId      String?    // For nested blocks
  order         Int        // Order within the page
  isDeleted     Boolean
  isSharedObject Boolean   // Can be referenced by other pages
  forkedFromId  String?    // Original block if forked
  
  page          Page       @relation(fields: [pageId], onDelete: Cascade)
  references    ObjectReference[]  // Additional page references
}
```

### Problems with Current Model
1. Blocks are deleted when their "owning" page is deleted
2. `ObjectReference` is a workaround, not a first-class relationship
3. Order is global to the block, not per-page
4. Knowledge graph can't properly represent block relationships
5. Forking creates duplicate blocks, not references

---

## Proposed Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      NEW MODEL                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Page (N) ◄─── references ───► Block (N)                      │
│        │                              │                         │
│        │                              │                         │
│   PageBlockReference            Block is independent            │
│   (junction table)              Can exist without pages         │
│   - pageId                      Can be referenced by            │
│   - blockId                     multiple pages                  │
│   - order (per-page!)                                          │
│   - addedAt                                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### New Block Schema
```prisma
model Block {
  id            String     @id @default(cuid())
  type          String
  content       String
  properties    String
  parentId      String?    // For nested blocks within the same hierarchy
  isDeleted     Boolean    @default(false)
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt
  
  // Relations
  parent        Block?     @relation("BlockHierarchy", fields: [parentId], onDelete: Cascade)
  children      Block[]    @relation("BlockHierarchy")
  pageReferences PageBlockReference[]  // Pages that reference this block
  comments      Comment[]
  tags          BlockTag[]
}

// New junction table
model PageBlockReference {
  pageId        String
  blockId       String
  order         Int        @default(0)  // Order within THIS page
  isPrimary     Boolean    @default(false) // Is this the "original" page?
  addedAt       DateTime   @default(now())
  addedBy       String?    // User who added this reference
  
  page          Page       @relation(fields: [pageId], references: [id], onDelete: Cascade)
  block         Block      @relation(fields: [blockId], references: [id], onDelete: Cascade)
  
  @@id([pageId, blockId])
  @@index([pageId])
  @@index([blockId])
  @@index([order])
  @@map("page_block_references")
}
```

---

## Edge Cases Analysis

### 1. Block Lifecycle

**Scenario**: Block is added to Page A, then referenced by Page B
```
Page A ──── creates ────► Block X
Page B ──── references ────► Block X
```

**Edge Cases**:
- When Block X is removed from Page A, what happens?
  - Option A: Block deleted if no more references (garbage collection)
  - Option B: Block kept as "orphan" (can be discovered in graph)
  - **Recommendation**: Option A with "orphan period" - block kept for 30 days

- When Block X is edited in Page A, Page B sees changes?
  - **Default**: Yes, shared content
  - **Alternative**: Fork on edit (copy block, create new reference)

### 2. Order Management

**Scenario**: Same block appears in different positions in different pages
```
Page A: [Block 1, Block X, Block 2]
Page B: [Block 3, Block X, Block 4, Block 5]
```

**Solution**: Order stored in `PageBlockReference`, not in `Block`
- Page A has order=1 for Block X
- Page B has order=1 for Block X
- Different orders for same block in different pages

### 3. Nested Blocks (Parent-Child)

**Scenario**: Block has children (columns in columnList, toggle content)
```
ColumnList Block
├── Column Block 1
│   ├── Text Block A
│   └── Text Block B
└── Column Block 2
    └── Text Block C
```

**Edge Cases**:
- When Column Block 1 is referenced in another page, do children come with it?
  - **Recommendation**: No, parent-child is structural, not reference-based
  - Children maintain `parentId` relationship
  - If parent is referenced, children are implicitly visible in that context

### 4. Block Deletion

**Scenario**: User "deletes" a block from a page
```
Page A has Block X (also referenced by Page B)
User deletes Block X from Page A
```

**Edge Cases**:
- Does Block X get deleted entirely?
  - **No**: Only the `PageBlockReference` is removed
  - Block X still exists, visible in Page B
  - If no more references, block becomes orphan

- What if Block X is a parent with children?
  - Children remain attached to parent
  - Entire hierarchy becomes orphan together

### 5. Fork/Copy Behavior

**Scenario**: User wants to copy a block but keep it independent
```
Page A has Block X
User copies Block X to Page B, wants independent copy
```

**Solution**: 
- "Copy" creates a new block with same content
- "Reference" creates a reference to the same block
- UI should offer both options

### 6. Knowledge Graph Representation

**Scenario**: Block X referenced by Page A and Page B
```
Knowledge Graph:
  Page A ──── references ────► Block X
  Page B ──── references ────► Block X
```

**Edge Cases**:
- Block X creates wiki-link to Page C
  - Edge: Block X ──── links ────► Page C
  - Should this also show: Page A ──── links ────► Page C?
  - **Recommendation**: Both edges shown, with different types

- Block X is deleted but still in graph as orphan
  - Show with special styling (dashed, grayed)
  - Can be "adopted" by adding to a page

### 7. Permissions

**Scenario**: User has edit access to Page A but not Page B
```
User edits Block X in Page A
Block X is also in Page B
```

**Edge Cases**:
- Can user edit Block X?
  - **Recommendation**: Yes, if user has edit access to ANY page containing the block
  - Or: Block-level permissions separate from page permissions

### 8. Backward Compatibility

**Scenario**: Existing data with `pageId` on blocks

**Migration Strategy**:
1. Create `PageBlockReference` table
2. For each existing block, create reference from its `pageId`
3. Set `isPrimary = true` for migrated references
4. Keep `pageId` column temporarily for rollback
5. After verification, make `pageId` optional/removed

---

## Implementation Phases

### Phase 1: Schema Changes (Non-Breaking)
1. Add `PageBlockReference` model to Prisma schema
2. Keep `Block.pageId` as optional (nullable)
3. Add migration to populate junction table from existing data
4. Run `bun run db:push`

### Phase 2: API Updates
1. Update `/api/blocks` to work with references
2. Update `/api/pages` to include referenced blocks
3. Add new endpoints:
   - `POST /api/blocks/[id]/reference` - Add block to page
   - `DELETE /api/blocks/[id]/reference` - Remove block from page
   - `POST /api/blocks/[id]/fork` - Create independent copy

### Phase 3: Graph Integration
1. Update `graphStore.ts` to create block nodes
2. Update `graphSync.ts` for block reference edges
3. Add block-to-block edges
4. Update `InteractiveKnowledgeGraph.tsx` for block rendering

### Phase 4: UI Updates
1. Update BlockEditor to handle references
2. Add "Reference Block" option in slash menu
3. Add "Copy vs Reference" modal when dragging blocks
4. Update block handle menu with reference options

### Phase 5: Cleanup
1. Remove `Block.pageId` column (after data migration verified)
2. Remove `ObjectReference` model (replaced by `PageBlockReference`)
3. Update documentation

---

## Knowledge Graph Impact

### Node Types
```typescript
interface KnowledgeGraphNode {
  id: string;
  type: 'page' | 'folder' | 'database' | 'tag' | 'block';
  label: string;
  icon?: string;
  color?: string;
  
  // For blocks
  blockType?: string;        // paragraph, heading1, etc.
  parentPageId?: string;     // Pages containing this block
  referenceCount?: number;   // How many pages reference this block
}
```

### Edge Types
```typescript
interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'reference' | 'wiki-link' | 'embed' | 'parent' | 'contains';
  // reference: Page references Block
  // wiki-link: Block/Page links to Block/Page via [[id|text]]
  // embed: PageEmbed block
  // parent: Page parent-child hierarchy
  // contains: Block contains child block (nested)
}
```

### Graph Visualization
- Block nodes shown as circles (objects)
- Different colors based on block type
- Show reference count on node
- Click to open containing page(s)
- Hover to see preview

---

## Risk Assessment

### High Risk
1. **Data Migration**: Complex migration of existing block-page relationships
2. **Performance**: Junction table queries may be slower than direct foreign key
3. **Breaking Changes**: Frontend code assumes block ownership

### Medium Risk
1. **User Confusion**: "Copy vs Reference" distinction may confuse users
2. **Permission Complexity**: Block-level permissions add complexity
3. **Orphan Management**: Need strategy for unreferenced blocks

### Low Risk
1. **Graph Performance**: More nodes, but same rendering approach
2. **Backward Compatibility**: Migration can maintain old relationships

---

## Next Steps

1. Review and approve this plan
2. Create Prisma schema migration
3. Implement API changes
4. Update knowledge graph
5. Test with sample data
6. Update UI components
