# Phase 2: Page Reference System

## Overview

This phase implements the Page Reference System, enabling pages to reference other pages with various view types (Feature 1 and Feature 11 from requirements).

---

## Pre-Task Checklist

```
I will check for errors and logical fallacies thoroughly.
```

**Potential Issues to Watch**:
1. Circular references between pages
2. Performance with deeply nested page references
3. Memory leaks in recursive component rendering
4. Missing reference cleanup on page deletion

**Related Past Errors**:
- ERR-001: Font size execCommand issues
- ERR-002: Line-height with mixed font sizes

---

## Scope

### Systems Covered
- **API Layer**: Page reference CRUD operations
- **Components Layer**: Embedded page view components
- **Editor Layer**: Page embed block type

### Level
- **Mid-Level**: API routes, components, editor integration

---

## Requirements Coverage

### Feature 1: Pages as Folders/Dashboards
- [ ] Pages can be linked to multiple "folder pages" via references
- [ ] Pages can embed/reference other pages
- [ ] Folder pages provide navigation to linked content

### Feature 11: Page Embedding & Views
- [ ] Card View: Header image at top, icon + name at bottom
- [ ] Tag View: Round-edged box with name/symbol
- [ ] List View: Simple list display
- [ ] Gallery View: Grid of cards
- [ ] Reference-based embedding (changes reflect across)

---

## Implementation Steps

### Step 1: Create Page References API Routes

#### 1.1: `/api/page-references/route.ts`
- GET: List page references (filter by sourcePageId or targetPageId)
- POST: Create new page reference

#### 1.2: `/api/page-references/[id]/route.ts`
- GET: Get single reference
- PUT: Update reference
- DELETE: Remove reference

### Step 2: Create Embedded Page View Components

#### 2.1: CardView Component
```
┌────────────────────────┐
│    [Cover Image]       │
│                        │
│  [Icon] Page Title     │
└────────────────────────┘
```

#### 2.2: TagView Component
```
╭──────────────────╮
│ [Symbol] TagName │
╰──────────────────╯
```

#### 2.3: ListView Component
```
[Icon] Page Title
[Icon] Page Title 2
[Icon] Page Title 3
```

#### 2.4: GalleryView Component
```
┌─────────┐ ┌─────────┐ ┌─────────┐
│ Cover   │ │ Cover   │ │ Cover   │
│ Title   │ │ Title   │ │ Title   │
└─────────┘ └─────────┘ └─────────┘
```

### Step 3: Create PageEmbedBlock Component

A block type that embeds another page with a specified view type.

### Step 4: Update Slash Commands

Add "Page Embed" to the slash command menu for quick insertion.

### Step 5: Update Sidebar Page Tree

Support showing pages that are referenced in folders.

---

## Post-Task Checklist

### Task: Phase 2 - Page Reference System
**Completion Status**: [To be filled after implementation]

**Errors Found**: [Yes/No]

**Issues**:
- [Issue 1 - how resolved]
- [Issue 2 - how resolved]

**New Errors Logged**:
- [ERR-XXX if any]

**Requirements Tested**:
- [ ] Feature 1: Pages as Folders/Dashboards
- [ ] Feature 11: Page Embedding & Views

---

## What Could Be Wrong / What Am I Missing

### Potential Issues
1. **Circular references**: Page A references Page B, Page B references Page A
2. **Deletion cascade**: What happens when a referenced page is deleted?
3. **Permission checks**: Should references respect page permissions?
4. **Performance**: Loading many embedded pages

### Missing Considerations
1. **Real-time updates**: When referenced page changes, update all views
2. **Optimistic updates**: Update UI before API response
3. **Error boundaries**: Handle failed page loads gracefully

---

## Next Phase

After completing Phase 2, proceed to Phase 3 for the Tag System implementation.
