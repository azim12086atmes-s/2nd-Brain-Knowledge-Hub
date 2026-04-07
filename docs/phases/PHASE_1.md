# Phase 1: Foundation & Data Model

## Overview

This phase establishes the foundational data structures and types required for all subsequent features. We will update the Prisma schema and TypeScript types to support the new requirements.

---

## Pre-Task Checklist

```
I will check for errors and logical fallacies thoroughly.
```

**Potential Issues to Watch**:
1. Breaking existing data with schema changes
2. Type mismatches between Prisma and TypeScript
3. Missing indexes for performance
4. Circular dependencies in types

**Related Past Errors**:
- ERR-001: Font size execCommand issues
- ERR-002: Line-height with mixed font sizes

---

## Scope

### Systems Covered
- **Database Layer**: Prisma schema extensions
- **Types Layer**: TypeScript type definitions
- **API Layer**: Base API route structure

### Level
- **Low-Level**: Schema, types, API routes

---

## Implementation Steps

### Step 1: Backup Current State
- Document current schema state
- Ensure database can be recreated if needed

### Step 2: Extend Prisma Schema

#### 2.1: Add Object Reference Model
```prisma
// Object Reference Tracking
model ObjectReference {
  id            String   @id @default(cuid())
  objectId      String
  pageId        String   // Page containing the object
  isForked      Boolean  @default(false)
  forkedFromId  String?  // Original object if forked
  createdAt     DateTime @default(now())
  
  object        Block    @relation(fields: [objectId], references: [id], onDelete: Cascade)
  page          Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  
  @@unique([objectId, pageId])
  @@index([objectId])
  @@index([pageId])
  @@map("object_references")
}
```

#### 2.2: Add Object Group Model
```prisma
// Object Groups
model ObjectGroup {
  id            String   @id @default(cuid())
  pageId        String
  parentId      String?  // For nested groups
  background    String?  // null = transparent
  border        String?  // null = no border
  padding       String?  // null = default
  borderRadius  String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  page          Page     @relation(fields: [pageId], references: [id], onDelete: Cascade)
  parent        ObjectGroup? @relation("GroupHierarchy", fields: [parentId], references: [id], onDelete: Cascade)
  children      ObjectGroup[] @relation("GroupHierarchy")
  members       GroupMember[]
  
  @@index([pageId])
  @@index([parentId])
  @@map("object_groups")
}

model GroupMember {
  groupId       String
  blockId       String
  order         Int      @default(0)
  
  group         ObjectGroup @relation(fields: [groupId], references: [id], onDelete: Cascade)
  block         Block      @relation(fields: [blockId], references: [id], onDelete: Cascade)
  
  @@id([groupId, blockId])
  @@map("group_members")
}
```

#### 2.3: Add Page Reference Model
```prisma
// Page References (for embedding)
model PageReference {
  id            String   @id @default(cuid())
  sourcePageId  String   // Page containing the reference
  targetPageId  String   // Page being referenced
  viewType      String   @default("card") // card, tag, etc.
  position      Int      @default(0)
  config        String   @default("{}") // JSON config
  createdAt     DateTime @default(now())
  
  sourcePage    Page     @relation("PageReferences", fields: [sourcePageId], references: [id], onDelete: Cascade)
  targetPage    Page     @relation("PageReferenced", fields: [targetPageId], references: [id], onDelete: Cascade)
  
  @@unique([sourcePageId, targetPageId])
  @@index([sourcePageId])
  @@index([targetPageId])
  @@map("page_references")
}
```

#### 2.4: Add Saved Subgraph Model
```prisma
// Saved Subgraphs
model SavedSubgraph {
  id            String   @id @default(cuid())
  workspaceId   String
  name          String
  category      String?
  nodeIds       String   @default("[]") // JSON array
  filterConfig  String   @default("{}") // JSON config
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@unique([workspaceId, name])
  @@index([workspaceId])
  @@map("saved_subgraphs")
}
```

#### 2.5: Add Trigger Animation Model
```prisma
// Trigger Animations
model TriggerAnimation {
  id              String   @id @default(cuid())
  workspaceId     String
  triggerType     String   // hover, scroll, click, percentage, system
  triggerConfig   String   @default("{}")
  targetType      String   // object, sidebar, pageBackground, chart
  targetId        String?
  animationType   String
  animationConfig String   @default("{}")
  createdAt       DateTime @default(now())
  
  @@index([workspaceId])
  @@map("trigger_animations")
}
```

#### 2.6: Add Custom Font Model
```prisma
// Custom Fonts
model CustomFont {
  id            String   @id @default(cuid())
  workspaceId   String
  name          String
  family        String
  url           String
  weights       String   @default("400") // JSON array
  isShared      Boolean  @default(false)
  createdBy     String
  createdAt     DateTime @default(now())
  
  @@unique([workspaceId, name])
  @@index([workspaceId])
  @@map("custom_fonts")
}
```

#### 2.7: Add Custom Media Model
```prisma
// Custom Media
model CustomMedia {
  id            String   @id @default(cuid())
  workspaceId   String?  // null = shared globally
  name          String
  type          String   // emoji, sticker, gif, svg, image, video
  url           String
  thumbnail     String?
  isShared      Boolean  @default(false)
  createdBy     String
  createdAt     DateTime @default(now())
  
  @@index([workspaceId])
  @@index([type])
  @@map("custom_media")
}
```

#### 2.8: Extend Block Model
```prisma
model Block {
  // ... existing fields ...
  
  // NEW: Sharing & Grouping
  isSharedObject Boolean @default(false)
  forkedFromId   String?
  groupId        String?
  
  // ... existing relations ...
  
  // NEW Relations
  references     ObjectReference[]
  groupMember    GroupMember?
  group          ObjectGroup? @relation(fields: [groupId], references: [id], onDelete: SetNull)
}
```

#### 2.9: Extend Page Model
```prisma
model Page {
  // ... existing fields ...
  
  // NEW: View configuration
  defaultViewType String?
  viewConfig      String?
  
  // ... existing relations ...
  
  // NEW Relations
  sourceReferences  PageReference[] @relation("PageReferences")
  targetReferences  PageReference[] @relation("PageReferenced")
  objectReferences  ObjectReference[]
  groups            ObjectGroup[]
}
```

#### 2.10: Extend Tag Model
```prisma
model Tag {
  // ... existing fields ...
  
  // NEW
  description   String?
  symbol        String?
  pageId        String?  // Link to tag's dedicated page
  
  // NEW Relation
  tagPage       Page?    @relation(fields: [pageId], references: [id], onDelete: SetNull)
}
```

#### 2.11: Add Page Relation to Tag
```prisma
model Page {
  // ... existing fields ...
  
  // NEW: Tag page relation
  tagPage       Tag?
}
```

### Step 3: Update TypeScript Types

#### 3.1: Add New Types to `/src/types/index.ts`

```typescript
// ============================================
// OBJECT REFERENCE TYPES
// ============================================

export interface ObjectReference {
  id: string;
  objectId: string;
  pageId: string;
  isForked: boolean;
  forkedFromId: string | null;
  createdAt: Date;
}

// ============================================
// OBJECT GROUP TYPES
// ============================================

export interface ObjectGroup {
  id: string;
  pageId: string;
  parentId: string | null;
  background: string | null;
  border: string | null;
  padding: string | null;
  borderRadius: string | null;
  memberIds: string[];
  createdAt: Date;
  updatedAt: Date;
  children?: ObjectGroup[];
}

export interface GroupMember {
  groupId: string;
  blockId: string;
  order: number;
}

// ============================================
// PAGE REFERENCE TYPES
// ============================================

export type EmbeddedViewType = 'card' | 'tag' | 'list' | 'gallery';

export interface PageReference {
  id: string;
  sourcePageId: string;
  targetPageId: string;
  viewType: EmbeddedViewType;
  position: number;
  config: ReferenceConfig;
  createdAt: Date;
}

export interface ReferenceConfig {
  showCover?: boolean;
  showIcon?: boolean;
  showDescription?: boolean;
  customWidth?: string;
  filterTags?: string[];
}

// ============================================
// SAVED SUBGRAPH TYPES
// ============================================

export interface SavedSubgraph {
  id: string;
  workspaceId: string;
  name: string;
  category: string | null;
  nodeIds: string[];
  filterConfig: SubgraphFilterConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubgraphFilterConfig {
  showObjects: boolean;
  showTags: boolean;
  selectedTypes: string[];
  transparencySelected: number;
  transparencyNonSelected: number;
  selectedNodeIds?: string[];
}

// ============================================
// TRIGGER ANIMATION TYPES
// ============================================

export type TriggerType = 'hover' | 'scroll' | 'click' | 'percentage' | 'system';

export type AnimationTarget = 'object' | 'sidebar' | 'pageBackground' | 'chart' | 'block';

export interface TriggerAnimation {
  id: string;
  workspaceId: string;
  triggerType: TriggerType;
  triggerConfig: TriggerConfig;
  targetType: AnimationTarget;
  targetId: string | null;
  animationType: string;
  animationConfig: AnimationConfig;
}

export interface TriggerConfig {
  threshold?: number;
  delay?: number;
  repeat?: boolean;
  event?: string;
}

export interface AnimationConfig {
  duration: number;
  easing: string;
  properties: Record<string, unknown>;
}

// ============================================
// CUSTOM FONT TYPES
// ============================================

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
// CUSTOM MEDIA TYPES
// ============================================

export type MediaType = 'emoji' | 'sticker' | 'gif' | 'svg' | 'image' | 'video';

export interface CustomMedia {
  id: string;
  workspaceId: string | null;
  name: string;
  type: MediaType;
  url: string;
  thumbnail: string | null;
  isShared: boolean;
  createdBy: string;
  createdAt: Date;
}

// ============================================
// EXTENDED BLOCK TYPE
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
  | 'stickyNote'
  | 'pageEmbed'
  | 'dynamicChart'
  | 'group';

// ============================================
// EXTENDED PAGE TYPE
// ============================================

export type PageType = 'page' | 'folder' | 'database' | 'tag';

// ============================================
// EXTENDED BACKGROUND TYPE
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
```

### Step 4: Create Base API Routes

#### 4.1: Object References API
```typescript
// /src/app/api/object-references/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const objectId = searchParams.get('objectId');
  const pageId = searchParams.get('pageId');
  
  try {
    const where: any = {};
    if (objectId) where.objectId = objectId;
    if (pageId) where.pageId = pageId;
    
    const references = await db.objectReference.findMany({ where });
    return NextResponse.json({ data: references });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch references' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const reference = await db.objectReference.create({ data: body });
    return NextResponse.json({ data: reference });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create reference' }, { status: 500 });
  }
}
```

#### 4.2: Object Groups API
```typescript
// /src/app/api/object-groups/route.ts
// Similar structure for groups
```

#### 4.3: Page References API
```typescript
// /src/app/api/page-references/route.ts
// Similar structure for page references
```

#### 4.4: Saved Subgraphs API
```typescript
// /src/app/api/saved-subgraphs/route.ts
// Similar structure for saved subgraphs
```

#### 4.5: Custom Fonts API
```typescript
// /src/app/api/custom-fonts/route.ts
// Similar structure for custom fonts
```

#### 4.6: Custom Media API
```typescript
// /src/app/api/custom-media/route.ts
// Similar structure for custom media
```

### Step 5: Run Database Migration

```bash
bun run db:push
```

### Step 6: Verify

- [ ] Prisma schema compiles without errors
- [ ] TypeScript types compile without errors
- [ ] Database migration successful
- [ ] API routes respond correctly
- [ ] Existing functionality still works

---

## Post-Task Checklist

### Task: Phase 1 - Foundation & Data Model
**Completion Status**: [To be filled after implementation]

**Errors Found**: [Yes/No]

**Issues**:
- [Issue 1 - how resolved]
- [Issue 2 - how resolved]

**New Errors Logged**:
- [ERR-XXX if any]

---

## What Could Be Wrong / What Am I Missing

### Potential Issues
1. **Breaking changes**: Existing blocks/pages may not have new fields
2. **Type safety**: JSON fields need runtime validation
3. **Index performance**: Missing indexes on frequently queried fields
4. **Cascade deletes**: Ensure proper cleanup when parent is deleted
5. **Null handling**: New nullable fields need proper defaults

### Missing Considerations
1. **Migration strategy**: How to handle existing data
2. **API authentication**: Not implemented yet
3. **Validation**: Input validation on API routes
4. **Error handling**: Consistent error response format

---

## Next Phase

After completing Phase 1, proceed to [PHASE_2.md](./PHASE_2.md) for the Page Reference System implementation.
