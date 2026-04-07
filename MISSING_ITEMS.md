# Absolute List of Missing Items

Based on thorough verification of the codebase against the chat log history.

---

## 🔴 COMPLETELY MISSING (Files/Features That Do Not Exist)

### 1. Unified Category System

| Item | Expected Location | Status |
|------|-------------------|--------|
| `/api/categories/` route | `src/app/api/categories/route.ts` | ❌ Does not exist |
| `/api/categories/pages/` route | `src/app/api/categories/pages/route.ts` | ❌ Does not exist |
| `categoryStore.ts` | `src/store/categoryStore.ts` | ❌ Does not exist |
| `CategorySection.tsx` | `src/components/layout/CategorySection.tsx` | ❌ Does not exist |

### 2. Page Reordering System

| Item | Expected Location | Status |
|------|-------------------|--------|
| `/api/pages/reorder/` route | `src/app/api/pages/reorder/route.ts` | ❌ Does not exist |

### 3. Requirements Document

| Item | Expected Location | Status |
|------|-------------------|--------|
| `requirements_2.md` | `/home/z/my-project/requirements_2.md` | ❌ Does not exist |

### 4. Prisma Schema Models

| Model | Status |
|-------|--------|
| `Category` | ❌ Missing from schema |
| `CategoryPage` (junction) | ❌ Missing from schema |

---

## 🟡 INCORRECT IMPLEMENTATION (Exists But Wrong)

### 1. SQLite Incompatibility

| File | Line | Issue |
|------|------|-------|
| `src/lib/graphSync.ts` | ~304 | Uses `mode: 'insensitive'` which SQLite doesn't support |

### 2. "Databases" Category Still Present (Should Be Removed)

| File | Issue |
|------|-------|
| `src/store/graphStore.ts` | `GraphCategory` type includes `'databases'` |
| `src/store/graphStore.ts` | `nodeTypeToCategory` maps `database: 'databases'` |
| `src/components/graph/KnowledgeGraphPanel.tsx` | `CATEGORY_INFO` includes `databases` |
| `src/components/graph/InteractiveKnowledgeGraph.tsx` | `CATEGORY_STYLES` includes `databases` |
| `src/components/graph/InteractiveKnowledgeGraph.tsx` | `nodeTypeToCategory` maps `database: 'databases'` |
| `src/components/graph/InteractiveKnowledgeGraph.tsx` | Has `case 'databases':` switch for pentagon rendering |
| `src/components/graph/KnowledgeGraphDropdown.tsx` | `CATEGORY_INFO` includes `databases` |

---

## 🟢 EXISTS AND CORRECT (No Changes Needed)

| Item | Location |
|------|----------|
| Old custom-categories API | `src/app/api/custom-categories/route.ts` ✅ |
| Pages API | `src/app/api/pages/route.ts` ✅ |
| Blocks API | `src/app/api/blocks/route.ts` ✅ |
| Graph API | `src/app/api/graph/route.ts` ✅ |
| graphStore.ts (basic) | `src/store/graphStore.ts` ✅ |
| editorStore.ts | `src/store/editorStore.ts` ✅ |
| PageTree.tsx | `src/components/layout/PageTree.tsx` ✅ |
| Sidebar.tsx | `src/components/layout/Sidebar.tsx` ✅ |
| Prisma schema (other models) | `prisma/schema.prisma` ✅ |

---

## Summary Counts

| Category | Count |
|----------|-------|
| Completely Missing Files | 5 |
| Missing Prisma Models | 2 |
| Files with SQLite Incompatibility | 1 |
| Files with "databases" Category | 5 |

---

## Phase-Wise Implementation Plan

### Phase 1: Prisma Schema Updates
**Goal**: Add unified Category models to database schema

**Tasks**:
1. Add `Category` model to `prisma/schema.prisma`
2. Add `CategoryPage` junction model
3. Add `categories` relation to `Workspace` model
4. Add `categories` relation to `Page` model
5. Run `bun run db:push` to update database

**Estimated Time**: 15 minutes

---

### Phase 2: Fix SQLite Incompatibility
**Goal**: Remove unsupported SQLite options

**Tasks**:
1. Fix `src/lib/graphSync.ts` - Remove `mode: 'insensitive'`
2. Implement manual case-insensitive comparison

**Estimated Time**: 10 minutes

---

### Phase 3: Remove "Databases" Category
**Goal**: Reduce knowledge graph categories from 4 to 3

**Tasks**:
1. Update `src/store/graphStore.ts`:
   - Remove `'databases'` from `GraphCategory` type
   - Change `database: 'databases'` to `database: 'pages'`
2. Update `src/components/graph/KnowledgeGraphPanel.tsx`:
   - Remove `databases` from `CATEGORY_INFO`
3. Update `src/components/graph/InteractiveKnowledgeGraph.tsx`:
   - Remove `databases` from `CATEGORY_STYLES`
   - Change `database: 'databases'` to `database: 'pages'`
   - Remove `case 'databases':` switch case
4. Update `src/components/graph/KnowledgeGraphDropdown.tsx`:
   - Remove `databases` from `CATEGORY_INFO`

**Estimated Time**: 20 minutes

---

### Phase 4: Create Unified Category API
**Goal**: Backend API for category management

**Tasks**:
1. Create `src/app/api/categories/route.ts`:
   - GET: List all categories for workspace
   - POST: Create new category
   - PUT: Update category
   - DELETE: Delete category
2. Create `src/app/api/categories/pages/route.ts`:
   - POST: Add pages to category
   - DELETE: Remove pages from category
   - Use SQLite-compatible queries (no `skipDuplicates`)

**Estimated Time**: 30 minutes

---

### Phase 5: Create Category Store
**Goal**: Shared Zustand state for categories

**Tasks**:
1. Create `src/store/categoryStore.ts`:
   - State: categories, loading, error
   - Actions: loadCategories, createCategory, updateCategory, deleteCategory
   - Actions: addPagesToCategory, removePagesFromCategory
   - Built-in categories (pages, tags, objects) computed from type
   - Custom categories from API

**Estimated Time**: 25 minutes

---

### Phase 6: Create CategorySection Component
**Goal**: UI for categories in sidebar

**Tasks**:
1. Create `src/components/layout/CategorySection.tsx`:
   - Display built-in categories (Pages, Tags, Objects)
   - Display custom categories
   - Add "New Category" button
   - Category context menu (edit, delete)
   - Drag-drop pages into categories
2. Update `src/components/layout/Sidebar.tsx`:
   - Import and render CategorySection
   - Pass workspaceId prop

**Estimated Time**: 40 minutes

---

### Phase 7: Integrate Category Store with Graph Store
**Goal**: Make graph use unified categories

**Tasks**:
1. Update `src/store/graphStore.ts`:
   - Import and use categoryStore
   - Update `loadPersistedData` to use unified categories
   - Update `isNodeInEnabledCategory` to check both built-in and custom
   - Update custom category actions to call unified API

**Estimated Time**: 30 minutes

---

### Phase 8: Page Reordering API
**Goal**: Backend API for drag-drop reordering

**Tasks**:
1. Create `src/app/api/pages/reorder/route.ts`:
   - PATCH: Accept array of `{ id, order, parentId }`
   - Use Prisma transaction for atomic updates
   - Return updated count

**Estimated Time**: 20 minutes

---

### Phase 9: Page Reordering Frontend
**Goal**: Drag-drop functionality in PageTree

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
   - Prevent circular references (dropping into descendant)
   - Call reorder API
   - Refresh data after success

**Estimated Time**: 45 minutes

---

### Phase 10: Create Requirements_2 Document
**Goal**: Document planned features

**Tasks**:
1. Create `requirements_2.md` with:
   - Feature 1: Sync Objects with Page Blocks
   - Feature 2: Unified Categories (reference to implementation)
   - Feature 3: Common/Shared Blocks Between Pages
   - Feature 4: Video & Audio Embedding Blocks
   - Feature 5: 3D Clustered Graph Layout

**Estimated Time**: 15 minutes

---

## Execution Order

```
Phase 1  → Prisma Schema (foundation)
Phase 2  → SQLite Fix (quick win)
Phase 3  → Remove Databases Category (cleanup)
Phase 4  → Category API (backend)
Phase 5  → Category Store (state)
Phase 6  → CategorySection UI (frontend)
Phase 7  → Graph Integration (connect)
Phase 8  → Reorder API (backend)
Phase 9  → Reorder Frontend (frontend)
Phase 10 → Documentation (reference)
```

**Total Estimated Time**: ~4 hours

---

## Ready for Execution

Type **"Execute Phase X"** where X is the phase number to begin implementation.

Example: **"Execute Phase 1"** to start with Prisma schema updates.
