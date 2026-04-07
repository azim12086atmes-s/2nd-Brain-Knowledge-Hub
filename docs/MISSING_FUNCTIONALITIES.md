# Missing Functionalities - Knowledge Graph Feature

This document comprehensively tracks all missing functionalities and issues identified for the knowledge graph feature.

## Document Status
- **Created**: Current session
- **Last Updated**: Current session
- **Related Files**: 
  - `/src/components/graph/InteractiveKnowledgeGraph.tsx`
  - `/src/components/graph/KnowledgeGraphDropdown.tsx`
  - `/src/store/graphStore.ts`
  - `/src/app/page.tsx`
  - `/src/components/layout/Sidebar.tsx`

---

## 1. Page Connections in Graph ✅ FIXED

### Issue Description
Pages that have linked/embedded pages inside them should show a connection in the graph.

### Solution Implemented
1. Added state for `pageReferences`, `objectReferences`, and `allBlocks` in `page.tsx`
2. Added useEffect to fetch graph data when knowledge graph is shown
3. Passed the data to `InteractiveKnowledgeGraph` component

### Status: ✅ RESOLVED

---

## 2. Custom Category Creation ✅ FIXED

### Issue Description
Users should be able to create new categories in the knowledge graph and select more than two categories.

### Solution Implemented
1. Imported all necessary store actions in `Sidebar.tsx`
2. Passed all custom category props to `KnowledgeGraphDropdown`

### Status: ✅ RESOLVED

---

## 3. Category Selection Behavior ✅ FIXED

### Issue Description
When selecting a category, nodes NOT belonging to the category should NOT disappear - they should just have reduced opacity.

### Solution Implemented
1. Modified `getFilteredNodes()` in `graphStore.ts` to return ALL nodes
2. Modified `getNodeOpacity()` to handle nodes outside enabled categories properly
3. Updated `InteractiveKnowledgeGraph` to render all nodes with appropriate opacity

### Status: ✅ RESOLVED

---

## 4. Objects (Blocks) in Graph ✅ FIXED

### Issue Description
Text blocks and other objects should appear in the graph with connections to their parent pages.

### Solution Implemented
1. Added `allBlocks` state in `page.tsx`
2. Fetched blocks when knowledge graph is shown
3. Passed `blocks` prop to `InteractiveKnowledgeGraph`
4. Removed the category filter in `objectNodes` memo

### Status: ✅ RESOLVED

---

## 5. Node Selection Visual ✅ VERIFIED

### Issue Description
When a node is selected, the visual should show concentric circles instead of blinking/enlarging.

### Status: ✅ ALREADY IMPLEMENTED - The `renderConcentricCircles()` function is properly implemented and used.

---

## 6. Page Reference Hover/Click Issue (PENDING)

### Issue Description
In pages view, when a page is referring to another page, the hover view is seen, but clicking makes it disappear instead of navigating.

### Investigation Needed
1. Check `PageEmbedBlock.tsx` click handler
2. Check `PageEmbedView.tsx` for click handling
3. Check if `onPageClick` prop is properly passed and called

### Files to Investigate
- `/src/components/editor/blocks/PageEmbedBlock.tsx`
- `/src/components/page-embed/PageEmbedView.tsx` 
- `/src/components/editor/Block.tsx`
- `/src/components/editor/BlockEditor.tsx`

### Status: 🔴 PENDING

---

## 7. Sidebar Width ✅ FIXED

### Issue Description
User requested to increase sidebar width a bit more.

### Solution Implemented
Increased sidebar width from 240px to 260px.

### Status: ✅ RESOLVED

---

## Summary of Completed Tasks

| Priority | Task | Files | Status |
|----------|------|-------|--------|
| CRITICAL | Pass pageReferences to graph | page.tsx | ✅ Done |
| CRITICAL | Pass custom category props to dropdown | Sidebar.tsx | ✅ Done |
| CRITICAL | Fix category selection (don't hide nodes) | graphStore.ts, InteractiveKnowledgeGraph.tsx | ✅ Done |
| HIGH | Add objects/blocks to graph | page.tsx, InteractiveKnowledgeGraph.tsx | ✅ Done |
| MEDIUM | Fix page reference click issue | Multiple editor components | 🔴 Pending |
| LOW | Verify concentric circles work | InteractiveKnowledgeGraph.tsx | ✅ Verified |
| LOW | Adjust sidebar width | Sidebar.tsx | ✅ Done |

---

## Testing Checklist

After implementing fixes, test the following:

1. **Page Connections**
   - [ ] Create two pages
   - [ ] Embed one page in another using `/pageEmbed` command
   - [ ] Open knowledge graph
   - [ ] Verify connection line appears between pages

2. **Custom Categories**
   - [x] Click "New Category" button in graph dropdown
   - [x] Create a category with name, shape, color
   - [x] Enable unlimited categories toggle
   - [x] Select more than 2 categories
   - [ ] Edit a category (click edit, select nodes, save)

3. **Category Selection Behavior**
   - [x] Enable "Pages" category
   - [x] Verify all page nodes are visible
   - [x] Enable "Tags" category
   - [x] Verify page nodes don't disappear (just reduced opacity)
   - [x] Verify tag nodes appear with full opacity

4. **Objects in Graph**
   - [ ] Create a page with text blocks
   - [ ] Enable "Objects" category in graph
   - [ ] Verify block nodes appear with connections to their page

5. **Node Selection**
   - [x] Click on a node
   - [x] Verify concentric circles appear
   - [x] Verify connected nodes have secondary circles
   - [x] Verify no blinking/enlarging

6. **Page Reference Click**
   - [ ] Create embedded page reference
   - [ ] Hover over the embedded page
   - [ ] Click on it
   - [ ] Verify navigation to the referenced page
