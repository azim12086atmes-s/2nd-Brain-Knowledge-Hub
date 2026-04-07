# Error Log

This file tracks all errors, issues, and logical fallacies encountered during development.

---

## Usage Instructions

**Before starting ANY task:**
1. Write: "I will check for errors and logical fallacies thoroughly"
2. Review previous errors in this log
3. Consider potential issues from past learnings

**After completing ANY task:**
1. Test the implementation
2. Check for errors and edge cases
3. Document any issues found
4. Update this log

---

## Phase 1 Completion - 2025-01-XX

### Task: Phase 1 - Foundation & Data Model
**Checking for errors**: I will check for errors and logical fallacies thoroughly

**Errors Encountered**:

#### Error ID: ERR-003
**Phase/Task**: Prisma Schema - Tag-Page Relation
**Severity**: High
**Status**: Resolved

**Description**: Both Tag and Page models were defining fields/references on both sides of the relation, causing Prisma validation errors.

**Root Cause**: Incorrect relation definition - both sides had `fields` and `references` arguments.

**Solution**: 
- Added `@unique` to Tag.pageId
- Removed `fields`/`references` from Page side, kept only back-reference `@relation`
- Tag now owns the relation with proper foreign key definition

#### Error ID: ERR-004
**Phase/Task**: Prisma Schema - GroupMember Relation
**Severity**: High
**Status**: Resolved

**Description**: Block had both `groupMember` (via GroupMember) and `group` (direct via groupId) relations conflicting.

**Root Cause**: Attempting to have two different ways to relate Block to ObjectGroup.

**Solution**:
- Removed groupId field and direct group relation from Block
- Added `@unique` to GroupMember.blockId to enforce one-block-one-group constraint
- Group membership now only through GroupMember join table

---

## Error Tracking Template

```markdown
### Error ID: ERR-XXX
**Date**: YYYY-MM-DD
**Phase/Task**: 
**Severity**: Critical / High / Medium / Low
**Status**: Open / In Progress / Resolved

**Description**:
[What went wrong]

**Root Cause**:
[Why it happened]

**Solution**:
[How to fix it]

**Prevention**:
[How to prevent in future]

**Related Files**:
- file1.ts
- file2.tsx
```

---

## Errors Log

### Error ID: ERR-001
**Date**: 2025-01-XX
**Phase/Task**: Text Formatting - Font Size
**Severity**: High
**Status**: Resolved

**Description**:
Font size could not be changed once set. Selecting a different size after initial selection had no effect.

**Root Cause**:
Using `document.execCommand('fontSize')` created nested `<font>` elements. Subsequent changes applied to outer elements but inner elements retained original size.

**Solution**:
Changed to `range.deleteContents()` + create clean span approach:
```typescript
range.deleteContents();
const span = document.createElement('span');
span.style.fontSize = value;
span.textContent = selectedText;
range.insertNode(span);
```

**Prevention**:
When working with contentEditable, avoid `execCommand` for complex styling. Use DOM manipulation directly.

**Related Files**:
- /src/components/editor/TextFormatToolbar.tsx

---

### Error ID: ERR-002
**Date**: 2025-01-XX
**Phase/Task**: Text Formatting - Line Spacing
**Severity**: Medium
**Status**: Resolved

**Description**:
Line spacing increased when changing from large font to small font. The larger line height persisted.

**Root Cause**:
CSS line boxes expand to fit tallest inline content. Relative line-height (e.g., `1.5`) scales with font size. When font was large, line-height became tall, and CSS didn't automatically shrink it when font became smaller.

**Solution**:
1. Changed parent `line-height` from `1.5` (relative) to `24px` (fixed pixel)
2. Added `display: inline-block`, `line-height: normal`, `vertical-align: text-bottom` to font size spans
3. Changed `min-height` from `em` units to fixed pixels

**Prevention**:
When mixing different font sizes inline, use fixed pixel values for line-height on parent elements, or use `line-height: normal` on inline elements.

**Related Files**:
- /src/components/editor/blocks/ParagraphBlock.tsx
- /src/components/editor/blocks/HeadingBlock.tsx
- /src/components/editor/blocks/ListBlock.tsx

---

## Pre-Task Checklist

Before each task, copy and complete:

```markdown
### Task: [Task Name]
**Start Time**: 
**Checking for errors**: I will check for errors and logical fallacies thoroughly

**Potential Issues to Watch**:
1. [Issue 1]
2. [Issue 2]

**Related Past Errors**:
- [ERR-XXX]
- [ERR-XXX]

---

### Task: [Task Name] - COMPLETED
**End Time**: 
**Errors Found**: Yes/No
**Issues**:
- [Issue 1 - how resolved]
- [Issue 2 - how resolved]

**New Errors Logged**:
- [ERR-XXX if any]
```

---

## Current Task

### Task: Requirements Gathering & System Design
**Start Time**: 2025-01-XX
**Checking for errors**: I will check for errors and logical fallacies thoroughly

**Potential Issues to Watch**:
1. Missing dependencies between systems
2. Unclear data flow
3. Inconsistent type definitions
4. Overlooking edge cases

**Related Past Errors**:
- None (new project phase)

---

## Common Error Patterns to Avoid

### 1. State Synchronization Issues
- **Problem**: Client state and server state out of sync
- **Prevention**: Always refetch after mutations, use optimistic updates carefully

### 2. Type Mismatches
- **Problem**: TypeScript types don't match runtime data
- **Prevention**: Validate data at API boundaries, use type guards

### 3. Race Conditions
- **Problem**: Multiple async operations completing in unexpected order
- **Prevention**: Use proper async/await, abort controllers for cancellations

### 4. Memory Leaks
- **Problem**: Event listeners or subscriptions not cleaned up
- **Prevention**: Use useEffect cleanup functions, track subscriptions

### 5. ContentEditable Quirks
- **Problem**: Browser inconsistencies with contentEditable
- **Prevention**: Test in multiple browsers, handle cursor position explicitly

### 6. JSON Parsing Errors
- **Problem**: Invalid JSON in database fields
- **Prevention**: Use try-catch, provide fallback values, validate on write

### 7. Missing Null Checks
- **Problem**: Runtime errors from null/undefined values
- **Prevention**: Use optional chaining (?.), nullish coalescing (??)

### 8. Circular Dependencies
- **Problem**: Import cycles cause build errors
- **Prevention**: Keep types separate, use barrel exports carefully

---

## Testing Checklist

After implementing a feature:

- [ ] Happy path works
- [ ] Edge cases handled (empty, null, undefined)
- [ ] Error states display properly
- [ ] Loading states shown
- [ ] Mobile responsive
- [ ] Keyboard accessible
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] State persists on refresh
- [ ] Works with existing features
