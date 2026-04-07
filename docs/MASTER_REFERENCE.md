# Knowledge Hub - Master Reference Document

> **Last Updated:** Current Session
> **Purpose:** Complete reference for all features, implementation status, development workflow, and future plans.

---

## Table of Contents

1. [Application Overview](#1-application-overview)
2. [Features & Implementation Status](#2-features--implementation-status)
3. [Technical Architecture](#3-technical-architecture)
4. [Development Workflow](#4-development-workflow)
5. [Git & Version Control](#5-git--version-control)
6. [What's Implemented](#6-whats-implemented)
7. [What's Pending](#7-whats-pending)
8. [How to Approach Changes](#8-how-to-approach-changes)

---

## 1. Application Overview

### What is Knowledge Hub?

**Knowledge Hub** is a Notion-like knowledge management workspace that provides:

- **Hierarchical Page Management** - Create, organize, and navigate pages in a tree structure
- **Rich Block Editor** - 20+ block types with slash commands, drag-drop, and formatting
- **Visual Knowledge Graph** - Interactive visualization of page relationships
- **Database System** - Notion-style databases with multiple views (Table, Board, List, Gallery)
- **Mobile Apps** - Native iOS and Android via Capacitor

### Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui |
| State | Zustand |
| Database | SQLite (Prisma ORM) |
| API | Next.js App Router |
| Mobile | Capacitor (iOS/Android) |
| PWA | Service Worker ready |

---

## 2. Features & Implementation Status

### Feature Summary Table

| # | Feature | Status | Priority |
|---|---------|--------|----------|
| 1 | Page Management | ✅ Complete | High |
| 2 | Block Editor (20+ types) | ✅ Complete | High |
| 3 | Knowledge Graph | ✅ Complete | High |
| 4 | Database System | ✅ Complete | High |
| 5 | Tags & Categories | ✅ Complete | High |
| 6 | Theme & Customization | ✅ Complete | Medium |
| 7 | Media Support | ✅ Complete | High |
| 8 | Version History | ✅ Complete | Medium |
| 9 | Mobile Apps (iOS/Android) | ✅ Complete | High |
| 10 | Mobile Responsiveness | ✅ Complete | High |
| 11 | Cover Images | ✅ Complete | Medium |
| 12 | Wiki Links (`[[page]]`) | ✅ Complete | High |
| 13 | Page Embedding | ✅ Complete | High |
| 14 | AI Cover Generation | ✅ Complete | Medium |
| 15 | Dynamic Charts | 🚧 Partial | Medium |
| 16 | Trigger Animations | 🚧 Partial | Medium |
| 17 | Real-time Collaboration | ❌ Planned | Low |
| 18 | Comments | ❌ Planned | Low |

### Detailed Feature Breakdown

#### ✅ Page Management (Complete)
- Create/delete/archive pages
- Hierarchical folder structure
- Drag-drop reordering
- Favorites system
- Cover images with AI generation
- Page icons (emojis)
- Responsive design

**Key Files:**
- `/src/app/api/pages/` - CRUD APIs
- `/src/components/layout/Sidebar.tsx` - Navigation
- `/src/components/layout/PageTree.tsx` - Tree component
- `/src/components/page/CoverHeader.tsx` - Cover/icon management

#### ✅ Block Editor (Complete)
- **20+ Block Types:**
  - Basic: paragraph, heading1-3, bullet/numbered/todo lists
  - Media: image, video, audio, bookmark
  - Advanced: pageEmbed, database, columnList, stickyNote, group
  - Formatting: callout, toggle, code, quote, divider

- **Features:**
  - Slash commands (`/` menu)
  - Drag-drop reordering
  - Multi-column layouts
  - Rich text formatting (bold, italic, colors, gradients)
  - Wiki links (`[[pageId|text]]`)
  - Block conversion

**Key Files:**
- `/src/components/editor/BlockEditor.tsx` - Main editor
- `/src/components/editor/Block.tsx` - Block wrapper
- `/src/components/editor/SlashCommand.tsx` - Command menu
- `/src/components/editor/blocks/*.tsx` - Block type components

#### ✅ Knowledge Graph (Complete)
- Force-directed layout
- Pan & zoom with touch gestures
- Node types: Pages (rectangles), Objects (circles), Tags (triangles)
- Edge types: embed, wiki-link, parent
- Category filtering (pages, tags, objects, custom)
- Saved subgraphs
- Node preview on click
- Double-click navigation

**Key Files:**
- `/src/components/graph/InteractiveKnowledgeGraph.tsx`
- `/src/store/graphStore.ts`
- `/src/lib/graphSync.ts`
- `/src/app/api/graph/route.ts`

#### ✅ Database System (Complete)
- Property types: title, text, number, select, multiSelect, date, checkbox, URL, email, phone, file, relation, formula
- Views: Table, Board (Kanban), List, Gallery
- Inline database creation

**Key Files:**
- `/src/components/database/DatabaseView.tsx`
- `/src/app/api/databases/` - CRUD APIs

#### ✅ Mobile Apps (Complete)
- iOS (Xcode project via Capacitor)
- Android (Android Studio project via Capacitor)
- PWA manifest with icons
- Service worker for offline support
- Responsive design with touch gestures

**Key Files:**
- `/ios/App/` - iOS native project
- `/android/app/` - Android native project
- `/capacitor.config.ts` - Capacitor config
- `/out/index.html` - App loader
- `/docs/MOBILE_DEVELOPMENT.md` - Build guide

#### ✅ Mobile Responsiveness (Complete)
Full mobile responsiveness implemented in 3 phases:

**Phase 1 - Essential Layout:**
- MobileDrawer component (Sheet-based sidebar drawer)
- MobileHeader component (Sticky top header with actions)
- Hamburger menu toggle for mobile navigation
- Desktop sidebar hidden on mobile (`hidden md:flex`)
- Responsive content padding (`px-4 md:px-8 lg:px-16`)
- CoverHeader responsive sizing (height, title, icon)

**Phase 2 - Touch Optimization:**
- 44px minimum touch targets on mobile
- PageTree larger touch areas on mobile
- TextFormatToolbar bottom-positioned on mobile
- DatabaseView scrollable tabs and larger buttons
- Always-visible action buttons on mobile (no hover dependency)

**Phase 3 - Advanced Touch:**
- Knowledge Graph pinch-to-zoom support
- Knowledge Graph touch pan/drag
- Swipe gesture hooks (`useSwipeGesture`, `useLongPress`, `usePullToRefresh`)
- SlashCommand bottom sheet on mobile
- Simplified mobile UI (hidden legends, badges)

**Key Files:**
- `/src/components/layout/MobileDrawer.tsx` - Sheet-based drawer
- `/src/components/layout/MobileHeader.tsx` - Mobile header with actions
- `/src/hooks/useSwipeGesture.ts` - Touch gesture hooks
- `/src/components/editor/TextFormatToolbar.tsx` - Mobile toolbar
- `/src/components/editor/SlashCommand.tsx` - Mobile command menu
- `/src/components/graph/InteractiveKnowledgeGraph.tsx` - Touch support

---

## 3. Technical Architecture

### Directory Structure

```
/home/z/my-project/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Main application entry
│   │   ├── layout.tsx        # Root layout with providers
│   │   ├── globals.css       # Global styles
│   │   └── api/              # API routes (25+ endpoints)
│   │       ├── pages/        # Page CRUD
│   │       ├── blocks/       # Block CRUD
│   │       ├── databases/    # Database CRUD
│   │       ├── graph/        # Knowledge graph API
│   │       ├── categories/   # Category management
│   │       ├── version/      # App version API
│   │       └── ...
│   ├── components/
│   │   ├── editor/           # Block editor components
│   │   ├── graph/            # Knowledge graph components
│   │   ├── database/         # Database views
│   │   ├── layout/           # Layout (Sidebar, Header)
│   │   ├── media/            # Media recorder
│   │   ├── navigation/       # Quick switcher
│   │   ├── page/             # Page cover/header
│   │   ├── settings/         # Settings panels
│   │   ├── tags/             # Tag management
│   │   ├── ui/               # shadcn/ui components (40+)
│   │   └── version/          # Version history
│   ├── store/
│   │   ├── editorStore.ts    # Workspace, pages, blocks state
│   │   ├── graphStore.ts     # Knowledge graph state
│   │   └── categoryStore.ts  # Category management
│   ├── lib/
│   │   ├── db.ts             # Prisma client
│   │   ├── utils.ts          # Utility functions
│   │   ├── graphSync.ts      # Graph edge synchronization
│   │   ├── offline-storage.ts # IndexedDB for versions
│   │   └── media-utils.ts    # Media handling
│   ├── hooks/                # Custom React hooks
│   └── types/                # TypeScript definitions
├── prisma/
│   └── schema.prisma         # Database schema
├── ios/                      # iOS Capacitor project
├── android/                  # Android Capacitor project
├── docs/                     # Documentation
├── public/
│   ├── icons/                # App icons
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service worker
└── resources/                # Source images for icons
```

### State Management

**Zustand Stores:**

1. **editorStore.ts**
   - `workspace`: Current workspace
   - `pages`: Page tree
   - `currentPage`: Active page
   - `blocks`: Current page blocks

2. **graphStore.ts**
   - `nodes`: Graph nodes
   - `edges`: Graph edges
   - `enabledCategories`: Visible categories
   - `customCategories`: User-defined categories
   - `savedSubgraphs`: Saved node selections

3. **categoryStore.ts**
   - Categories CRUD
   - Page-category associations

### API Routes

| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/pages` | GET, POST | List/create pages |
| `/api/pages/[id]` | GET, PUT, DELETE | Single page operations |
| `/api/pages/reorder` | POST | Drag-drop reordering |
| `/api/blocks` | GET, POST | List/create blocks |
| `/api/blocks/[id]` | PUT, DELETE | Block operations |
| `/api/databases` | GET, POST | Database CRUD |
| `/api/database-entries` | GET, POST | Entry management |
| `/api/graph` | GET, POST | Graph data/rebuild |
| `/api/categories` | GET, POST, PUT, DELETE | Category management |
| `/api/version` | GET | App version for updates |
| `/api/generate-image` | POST | AI image generation |
| `/api/transcribe` | POST | Audio transcription |

---

## 4. Development Workflow

### Available Scripts

```bash
# Development
bun run dev           # Start dev server (port 3000)
bun run lint          # Run ESLint

# Database
bun run db:push       # Push schema changes
bun run db:generate   # Generate Prisma client

# Mobile (Capacitor)
bun run cap:sync      # Sync web assets to native
bun run ios:open      # Open iOS in Xcode
bun run android:open  # Open Android in Android Studio
bun run mobile:sync   # Full mobile sync
```

### How to Make Changes

1. **Feature Development:**
   ```bash
   # 1. Create feature branch
   git checkout -b feature/your-feature
   
   # 2. Make changes, test locally
   bun run dev
   
   # 3. Run lint
   bun run lint
   
   # 4. Commit with conventional message
   git add .
   git commit -m "feat: add new feature"
   
   # 5. Merge to master
   git checkout master
   git merge feature/your-feature
   ```

2. **Database Changes:**
   ```bash
   # 1. Edit prisma/schema.prisma
   # 2. Push changes
   bun run db:push
   # 3. Update TypeScript types if needed
   ```

3. **Mobile App Updates:**
   ```bash
   # 1. Update out/index.html with server URL
   # 2. Sync to native projects
   bun run cap:sync
   # 3. Open in IDE and build
   bun run ios:open  # or android:open
   ```

---

## 5. Git & Version Control

### 🔧 SELF-REFERENCE COMMAND CHEAT SHEET

> **Read this section every time you start working on the project!**

#### How to Check Current Branch
```bash
git branch              # Shows all branches, * marks current
git status              # Shows current branch + uncommitted changes
git rev-parse --abbrev-ref HEAD   # Just the branch name
```

#### How to Change Current Branch
```bash
# Switch to existing branch
git checkout master
git checkout feature/some-feature

# Create and switch to new feature branch
git checkout -b feature/new-feature-name

# Create from specific branch
git checkout -b feature/new-feature master

# Switch to previous branch (toggle)
git checkout -
```

#### How to Start New Work
```bash
# STEP 1: Ensure you're on master
git checkout master
git pull origin master   # If remote exists

# STEP 2: Create feature branch
git checkout -b feature/descriptive-name

# STEP 3: Make your changes
# ... edit files ...

# STEP 4: Check what changed
git status               # See modified files
git diff                 # See detailed changes

# STEP 5: Stage and commit
git add .                # Stage all changes
git commit -m "feat: description of change"

# STEP 6: Merge to master when done
git checkout master
git merge feature/descriptive-name
```

#### How to Update Documentation After Changes
```bash
# After making code changes, ALWAYS update these files:

# 1. Update worklog.md (append your changes)
# Add new section with:
# ---
# Task ID: X
# Agent: Agent Name
# Task: What was done
# Work Log: - Step 1, - Step 2, ...
# Stage Summary: Key results

# 2. Update MASTER_REFERENCE.md if:
# - Added new feature → Update feature table
# - Fixed bug → Note in Known Issues if relevant
# - Changed architecture → Update Technical Architecture section
# - Added/changed API → Update API Routes table

# 3. Update MISSING_FUNCTIONALITIES.md if:
# - Completed a pending item → Mark as ✅
# - Found new missing feature → Add to list
```

#### Essential Git Commands Reference
```bash
# View history
git log --oneline -10     # Last 10 commits
git log --oneline --graph --all   # Full branch history

# View branches
git branch -a             # All branches (local + remote)
git branch -d name        # Delete local branch (safe)
git branch -D name        # Force delete local branch

# Undo mistakes
git checkout -- file.ts   # Discard changes to file
git reset HEAD~1          # Undo last commit (keep changes)
git reset --hard HEAD~1   # Undo last commit (discard changes)

# Update commit message
git commit --amend -m "New message"

# Check for issues
bun run lint              # Run ESLint before committing
```

---

### Branch Structure

```
master                      # Main production branch (CURRENT)
├── feature/capacitor-mobile-setup  # Mobile app setup (MERGED)
└── feature/*               # Future feature branches
```

### Current Branches

| Branch | Status | Purpose |
|--------|--------|---------|
| `master` | ✅ **CURRENT** | Production code - working branch |
| `feature/capacitor-mobile-setup` | Merged | iOS/Android native apps |

### Commit Convention

```
feat:     New feature
fix:      Bug fix
docs:     Documentation changes
style:    Code style (formatting)
refactor: Code refactoring
test:     Adding tests
chore:    Maintenance tasks
```

### Recent Commits

```
e922588 docs: create master reference document
a89dc69 docs: add UI consistency guide for web and mobile
5505409 Merge branch 'feature/capacitor-mobile-setup'
2514d96 docs: add mobile development documentation
57d1dc5 feat: add version API for mobile updates
24a45e9 feat: add app icons and resources
bd8c734 feat: add native iOS and Android projects
567541f feat: add Capacitor configuration
9bd08dd feat: add Capacitor dependencies
debf317 Initial commit
```

### Git Workflow Rules

1. **Always create feature branches** for new work
2. **Use conventional commits** (feat:, fix:, docs:, etc.)
3. **Make atomic commits** (one logical change per commit)
4. **Merge to master** when feature is complete
5. **Update documentation** after every significant change:
   - `worklog.md` - Detailed implementation log
   - `MASTER_REFERENCE.md` - Feature tables and status
   - `MISSING_FUNCTIONALITIES.md` - Completed items

---

## 6. What's Implemented

### ✅ Complete Features

| Feature | Details |
|---------|---------|
| Page Management | Full CRUD, hierarchy, favorites, drag-drop |
| Block Editor | 20+ block types, slash commands, formatting |
| Knowledge Graph | Interactive, categories, saved subgraphs |
| Database System | Multiple views, property types |
| Tags & Categories | Unified system, graph integration |
| Cover Images | Upload, URL, AI generation, repositioning |
| Wiki Links | `[[pageId\|text]]` syntax, survives renames |
| Page Embedding | Card, tag, list, gallery views |
| Theme System | Light/dark, custom colors, backgrounds |
| Mobile Apps | iOS/Android via Capacitor |
| Mobile Responsiveness | Mobile drawer, touch gestures, 44px targets |
| PWA Support | Manifest, service worker, offline |
| Responsive Design | Mobile-first, touch-friendly |

### 📝 Documentation Created

| Document | Purpose |
|----------|---------|
| `docs/REQUIREMENTS.md` | Full feature requirements |
| `docs/MOBILE_DEVELOPMENT.md` | iOS/Android build guide |
| `docs/MOBILE_UPDATES.md` | Update strategy for mobile |
| `docs/UI_CONSISTENCY.md` | Web/mobile UI sync |
| `docs/MISSING_FUNCTIONALITIES.md` | Gap tracking |
| `docs/DEPLOYMENT.md` | Deployment guide for Vercel/Netlify |
| `worklog.md` | Detailed implementation history |

### 🔄 CI/CD Pipeline

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `ci.yml` | Push to master | Lint, build, deploy to Vercel |
| `mobile.yml` | Version tags (v*) | Build iOS/Android apps |
| `preview.yml` | Pull requests | Deploy preview for PR review |

**CI/CD Status:** ✅ Configured and ready

**Required Secrets:**
- `VERCEL_TOKEN` - Vercel API token
- `VERCEL_ORG_ID` - Organization ID
- `VERCEL_PROJECT_ID` - Project ID

---

## 7. What's Pending

### 🚧 Partially Implemented

| Feature | Status | Notes |
|---------|--------|-------|
| Dynamic Charts | Partial | Basic charts work, animated themes pending |
| Trigger Animations | Partial | Schema ready, UI pending |
| Calendar View | Partial | Database schema ready |
| Timeline View | Planned | Database extension |

### ❌ Planned Features

| Feature | Priority | Notes |
|---------|----------|-------|
| Real-time Collaboration | Low | Needs WebSocket |
| Comments System | Low | Schema ready |
| AI Assistant | Low | SDK available |
| 3D Graph Layout | Low | Future enhancement |
| Calendar/Timeline Views | Medium | Database extension |
| YouTube/Social Embeds | Low | Stored for later |

### Known Issues

| Issue | Status | Notes |
|-------|--------|-------|
| Page reference click navigation | Pending | Click doesn't navigate in some cases |
| Wiki link in code blocks | Known | Creates edge (intentional for now) |

---

## 8. How to Approach Changes

### ⚡ QUICK START CHECKLIST

Before starting ANY work, run these commands:
```bash
# 1. Check current branch
git status

# 2. If not on master and want to start fresh
git checkout master

# 3. Create new feature branch
git checkout -b feature/your-feature-name
```

### Before Starting Any Work

1. **Read this document** to understand current state
2. **Check `worklog.md`** for recent changes
3. **Review `docs/MISSING_FUNCTIONALITIES.md`** for known gaps
4. **Create a feature branch** from `master`

### During Development

1. **Follow the existing patterns** in the codebase
2. **Use existing components** from `src/components/ui/`
3. **Update Zustand stores** if adding state
4. **Add API routes** if adding backend functionality
5. **Update TypeScript types** if changing data models
6. **Run `bun run lint`** before committing

### After Completing Work - MANDATORY STEPS

```bash
# STEP 1: Run lint check
bun run lint

# STEP 2: Update documentation
# - Add entry to worklog.md with Task ID, Agent, Work Log, Summary
# - Update MASTER_REFERENCE.md feature tables if needed
# - Mark completed items in MISSING_FUNCTIONALITIES.md

# STEP 3: Commit with proper message
git add .
git commit -m "feat: description of change"
# OR for bug fixes:
git commit -m "fix: description of fix"
# OR for documentation:
git commit -m "docs: description of doc update"

# STEP 4: Merge to master
git checkout master
git merge feature/your-feature-name

# STEP 5: Verify clean state
git status
git log --oneline -3
```

### Mobile App Deployment

1. **Update server URL** in `out/index.html`
2. **Run `bun run cap:sync`**
3. **Open in IDE and build**
4. **Submit to App Store/Play Store**

---

## Quick Reference

### Key Files to Know

| Need | File |
|------|------|
| Main page structure | `src/app/page.tsx` |
| Page state | `src/store/editorStore.ts` |
| Graph state | `src/store/graphStore.ts` |
| Database schema | `prisma/schema.prisma` |
| Types | `src/types/index.ts` |
| UI components | `src/components/ui/` |
| Block types | `src/components/editor/blocks/` |
| Mobile config | `capacitor.config.ts` |

### Common Tasks

| Task | Command/Action |
|------|----------------|
| Start dev server | `bun run dev` |
| Check code quality | `bun run lint` |
| Update database | `bun run db:push` |
| Sync mobile apps | `bun run cap:sync` |
| Create feature branch | `git checkout -b feature/name` |
| Commit changes | `git commit -m "feat: description"` |

---

## Document History

| Date | Changes |
|------|---------|
| Current | Created master reference document |
| Previous | Mobile app setup with Capacitor |
| Previous | Knowledge graph implementation |
| Previous | Block editor implementation |
| Initial | Project creation |

---

*This document should be updated whenever major changes are made to the application.*
