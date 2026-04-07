# Consolidated Implementation Plan

## Phase 1: Database Foundation
**Scope**: Prisma schema updates for unified category system

**Tasks**:
1. Add `Category` model to `prisma/schema.prisma`
2. Add `CategoryPage` junction model
3. Add `categories` relation to `Workspace` model
4. Add `categories` relation to `Page` model
5. Run `bun run db:push`

**Files Modified**: `prisma/schema.prisma`

**Estimated Time**: 15 minutes

---

## Phase 2: Graph Cleanup & Fixes
**Scope**: Remove "databases" category and fix SQLite compatibility

**Tasks**:
1. Fix `src/lib/graphSync.ts` - Remove `mode: 'insensitive'` (SQLite incompatible)
2. Fix `src/store/graphStore.ts`:
   - Remove `'databases'` from `GraphCategory` type
   - Change `database: 'databases'` to `database: 'pages'`
3. Fix `src/components/graph/KnowledgeGraphPanel.tsx`:
   - Remove `databases` from `CATEGORY_INFO`
4. Fix `src/components/graph/InteractiveKnowledgeGraph.tsx`:
   - Remove `databases` from `CATEGORY_STYLES`
   - Change `database: 'databases'` to `database: 'pages'`
   - Remove `case 'databases':` pentagon rendering
5. Fix `src/components/graph/KnowledgeGraphDropdown.tsx`:
   - Remove `databases` from `CATEGORY_INFO`

**Files Modified**: 
- `src/lib/graphSync.ts`
- `src/store/graphStore.ts`
- `src/components/graph/KnowledgeGraphPanel.tsx`
- `src/components/graph/InteractiveKnowledgeGraph.tsx`
- `src/components/graph/KnowledgeGraphDropdown.tsx`

**Estimated Time**: 25 minutes

---

## Phase 3: Unified Category System
**Scope**: Complete implementation - Backend API, Store, UI, and Integration

### 3A. Backend API
**Tasks**:
1. Create `src/app/api/categories/route.ts`:
   - GET: List all categories for workspace
   - POST: Create new category
   - PUT: Update category
   - DELETE: Delete category
2. Create `src/app/api/categories/pages/route.ts`:
   - POST: Add pages to category
   - DELETE: Remove pages from category

### 3B. State Management
**Tasks**:
1. Create `src/store/categoryStore.ts`:
   - State: categories, loading, error
   - Actions: loadCategories, createCategory, updateCategory, deleteCategory
   - Actions: addPagesToCategory, removePagesFromCategory
   - Built-in categories computed from type

### 3C. UI Components
**Tasks**:
1. Create `src/components/layout/CategorySection.tsx`:
   - Display built-in categories (Pages, Tags, Objects)
   - Display custom categories
   - Add "New Category" button
   - Category context menu (edit, delete)
2. Update `src/components/layout/Sidebar.tsx`:
   - Import and render CategorySection
   - Pass workspaceId prop

### 3D. Graph Integration
**Tasks**:
1. Update `src/store/graphStore.ts`:
   - Import and use categoryStore
   - Update `loadPersistedData` to use unified categories
   - Update `isNodeInEnabledCategory` to check both built-in and custom
   - Update custom category actions to call unified API

**Files Created**:
- `src/app/api/categories/route.ts`
- `src/app/api/categories/pages/route.ts`
- `src/store/categoryStore.ts`
- `src/components/layout/CategorySection.tsx`

**Files Modified**:
- `src/store/graphStore.ts`
- `src/components/layout/Sidebar.tsx`

**Estimated Time**: 90 minutes

---

## Phase 4: Page Reordering System
**Scope**: Complete drag-drop reordering - Backend API and Frontend

### 4A. Backend API
**Tasks**:
1. Create `src/app/api/pages/reorder/route.ts`:
   - PATCH: Accept array of `{ id, order, parentId }`
   - Use Prisma transaction for atomic updates
   - Return updated count

### 4B. Frontend Implementation
**Tasks**:
1. Update `src/components/layout/PageTree.tsx`:
   - Add `DropPosition` type ('before' | 'after' | 'inside')
   - Add `ReorderEvent` interface
   - Add `onPageReorder` callback prop
   - Implement drop position detection
   - Add visual drop indicators (lines, rings)
   - Implement `handleDrop` function
2. Update `src/components/layout/Sidebar.tsx`:
   - Add `onPageReorder` prop
   - Import `ReorderEvent` type
3. Update `src/app/page.tsx`:
   - Add `handleReorderPage` function
   - Prevent circular references
   - Call reorder API
   - Refresh data after success

**Files Created**:
- `src/app/api/pages/reorder/route.ts`

**Files Modified**:
- `src/components/layout/PageTree.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/app/page.tsx`

**Estimated Time**: 50 minutes

---

## Phase 5: Documentation
**Scope**: Create requirements document for future features

**Tasks**:
1. Create `requirements_2.md` with:
   - Feature 1: Sync Objects (Blocks) with Page Blocks
   - Feature 2: Unified Categories (reference implementation)
   - Feature 3: Common/Shared Blocks Between Pages
   - Feature 4: Video & Audio Embedding Blocks
   - Feature 5: 3D Clustered Graph Layout

**Files Created**: `requirements_2.md`

**Estimated Time**: 15 minutes

---

## Summary

| Phase | Scope | Files Created | Files Modified | Est. Time |
|-------|-------|---------------|----------------|-----------|
| **1** | Database Foundation | 0 | 1 | 15 min |
| **2** | Graph Cleanup & Fixes | 0 | 5 | 25 min |
| **3** | Unified Category System | 4 | 2 | 90 min |
| **4** | Page Reordering System | 1 | 3 | 50 min |
| **5** | Documentation | 1 | 0 | 15 min |

**Total Estimated Time**: ~3 hours 15 minutes

---

## Dependency Flow

```
Phase 1 (Database)
    ↓
Phase 2 (Cleanup) ← Can run in parallel with Phase 1
    ↓
Phase 3 (Categories) ← Requires Phase 1
    ↓
Phase 4 (Reordering) ← Independent
    ↓
Phase 5 (Documentation) ← Can run anytime
```

---

## Ready for Execution

Type **"Execute Phase X"** to begin.

- **"Execute Phase 1"** → Start with database schema
- **"Execute Phase 2"** → Fix graph issues
- **"Execute Phase 3"** → Complete category system
- **"Execute Phase 4"** → Page reordering
- **"Execute Phase 5"** → Documentation
