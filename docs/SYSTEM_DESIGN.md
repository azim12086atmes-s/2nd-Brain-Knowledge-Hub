# System Design - Notion Clone Enhancement

## Overview

This document outlines the comprehensive system design for enhancing the Notion clone with 19 major features. The design focuses on modularity, scalability, and efficient interconnection between systems and subsystems.

---

## System Architecture

### Core Philosophy
- **Everything is a Page**: Pages serve as content, folders, dashboards, and tags
- **Objects are First-Class Citizens**: Content blocks can be shared, referenced, and grouped
- **Reference-Based Relationships**: Links create structure without hierarchy
- **Event-Driven Animations**: Trigger system for dynamic visualizations

---

## High-Level System Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER INTERFACE LAYER                           │
├─────────────┬─────────────┬─────────────┬─────────────┬─────────────────────┤
│   Sidebar   │  Page View  │  Knowledge  │   Theme     │    Media            │
│   System    │   System    │   Graph     │   System    │    Manager          │
└──────┬──────┴──────┬──────┴──────┬──────┴──────┬──────┴──────────┬──────────┘
       │             │             │             │                 │
       ▼             ▼             ▼             ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            APPLICATION STATE LAYER                          │
├─────────────┬─────────────┬─────────────┬─────────────┬─────────────────────┤
│  Workspace  │   Editor    │   Graph     │    Tag      │    Animation        │
│   Store     │   Store     │   Store     │   Store     │    Store            │
└──────┬──────┴──────┬──────┴──────┬──────┴──────┬──────┴──────────┬──────────┘
       │             │             │             │                 │
       ▼             ▼             ▼             ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BUSINESS LOGIC LAYER                           │
├─────────────┬─────────────┬─────────────┬─────────────┬─────────────────────┤
│   Object    │   Page      │    Tag      │   Graph     │    Trigger          │
│   Manager   │  Reference  │   Engine    │   Engine    │    Engine           │
└──────┬──────┴──────┬──────┴──────┬──────┴──────┬──────┴──────────┬──────────┘
       │             │             │             │                 │
       ▼             ▼             ▼             ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATA ACCESS LAYER                              │
├─────────────┬─────────────┬─────────────┬─────────────┬─────────────────────┤
│   Page      │   Block     │    Tag      │   Relation  │    Media            │
│    API      │    API      │    API      │    API      │    API              │
└──────┬──────┴──────┬──────┴──────┬──────┴──────┬──────┴──────────┬──────────┘
       │             │             │             │                 │
       ▼             ▼             ▼             ▼                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DATABASE LAYER                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                        Prisma ORM (SQLite)                                  │
│  Pages | Blocks | Tags | Relations | Embeds | Media | Workspaces           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## System Breakdown

### 1. Page System (Core)

**Purpose**: Manage pages as multi-purpose entities (content, folders, dashboards, tags)

**Subsystems**:
```
PageSystem/
├── PageManager          - CRUD operations, hierarchy
├── PageReferenceManager - Links between pages, embedding
├── PageViewManager      - Different view modes (card, tag, etc.)
├── DynamicCollection    - Tag-based auto-population
└── PageThemeAdapter     - Theme inheritance and override
```

**Key Responsibilities**:
- Page creation, update, deletion
- Reference management (not hierarchy)
- View mode selection and rendering
- Dynamic collection population

**Data Flow**:
```
User Action → PageManager → PageReferenceManager → PageViewManager → Render
                    ↓
            Prisma API → Database
```

**Dependencies**:
- TagSystem (for dynamic collections)
- ThemeSystem (for styling)
- ObjectSystem (for embedded content)

---

### 2. Object System

**Purpose**: Manage reusable content blocks with sharing, forking, and grouping capabilities

**Subsystems**:
```
ObjectSystem/
├── ObjectManager        - CRUD, forking, sharing
├── ObjectReferenceTracker - Track which pages contain/refer to objects
├── RadialMenuManager    - Hover ball interaction system
├── GroupManager         - Selection, grouping, ungrouping
├── LayoutManager        - Stacking, alignment, grid positioning
└── StickyNoteManager    - Independent sticky note objects
```

**Key Responsibilities**:
- Object creation and embedding in multiple pages
- Fork detection and independent copy creation
- Radial menu display and interaction
- Group creation with nested support
- Layout orchestration (horizontal, vertical, mixed stacks)

**Data Flow**:
```
Object Interaction → RadialMenuManager → ObjectReferenceTracker
                            ↓
                      ObjectManager → GroupManager → LayoutManager
                            ↓
                        Prisma API
```

**Dependencies**:
- TagSystem (for object tagging)
- PageSystem (for embedding context)
- AnimationSystem (for trigger events)

---

### 3. Tag System

**Purpose**: Categorization and connection system for pages and objects

**Subsystems**:
```
TagSystem/
├── TagManager           - CRUD for tags
├── TagPageManager       - Tags as special pages
├── TagAssociationManager - Apply tags to pages/objects
├── TagViewRenderer      - Round-edged box display
└── TagSearchEngine      - Tag-based filtering and search
```

**Key Responsibilities**:
- Tag creation (as special pages)
- Tag application to pages and objects
- Inline tag display at page bottom
- Tag-based filtering

**Data Flow**:
```
Tag Creation → TagPageManager → TagManager
                     ↓
Tag Application → TagAssociationManager
                     ↓
              TagViewRenderer → Display
```

**Dependencies**:
- PageSystem (tags are pages)
- ObjectSystem (objects can be tagged)
- GraphSystem (tag-based filtering)

---

### 4. Knowledge Graph System

**Purpose**: Visual representation of all entities and their relationships

**Subsystems**:
```
KnowledgeGraphSystem/
├── GraphNodeManager     - Node creation, shapes, display
├── GraphEdgeManager     - Relationship edges
├── ConcentricRingEngine - Ring calculation and rendering
├── FilterManager        - Type filters, tag filters
├── SubgraphManager      - Save, load, set operations
├── TransparencyManager  - Slider controls
└── GraphInteraction     - Click, preview, navigation
```

**Key Responsibilities**:
- Node representation (pages = shape A, objects = shape B)
- Concentric ring calculation based on connections
- Filtering by type and tags
- Subgraph saving and operations (union, intersection)
- Transparency control

**Data Flow**:
```
Data Load → GraphNodeManager → GraphEdgeManager
                  ↓
           FilterManager → SubgraphManager
                  ↓
          ConcentricRingEngine → TransparencyManager → Render
```

**Dependencies**:
- PageSystem (page nodes)
- ObjectSystem (object nodes)
- TagSystem (tag-based filtering)

---

### 5. Theme System

**Purpose**: Comprehensive theming for workspace, pages, and components

**Subsystems**:
```
ThemeSystem/
├── ThemeManager         - Global theme management
├── ThemeLibrary         - Pre-built themes
├── CustomThemeBuilder   - User theme creation
├── BackgroundManager    - All background types
├── FontManager          - Font library and application
└── StyleInheritance     - Parent-child style propagation
```

**Key Responsibilities**:
- Workspace-level theming
- Page-level theme overrides
- Background management (interactive, animated, patterns, etc.)
- Font library (Google Fonts, custom)
- Theme export/import

**Data Flow**:
```
Theme Selection → ThemeManager → StyleInheritance
                        ↓
                BackgroundManager + FontManager
                        ↓
                    Apply Styles
```

**Dependencies**:
- AnimationSystem (for animated backgrounds)
- PageSystem (for page-specific themes)

---

### 6. Animation System

**Purpose**: Trigger-based animation system for dynamic visualizations

**Subsystems**:
```
AnimationSystem/
├── TriggerEngine        - Event detection and dispatch
├── AnimationRegistry    - Available animations
├── ChartAnimationManager - Dynamic chart themes
├── BackgroundAnimation  - Animated backgrounds
└── CrossComponentLinker - Trigger one → animate many
```

**Key Responsibilities**:
- Detect triggers (hover, scroll, click, percentage, system events)
- Dispatch animations to target components
- Dynamic chart themes (fire, electric, etc.)
- Cross-component animation linking

**Data Flow**:
```
Event Occurs → TriggerEngine → CrossComponentLinker
                                       ↓
                              AnimationRegistry → Execute Animation
```

**Dependencies**:
- ObjectSystem (animation targets)
- ThemeSystem (animated backgrounds)

---

### 7. Media System

**Purpose**: Handle all media types (emojis, SVG, GIF, images, videos)

**Subsystems**:
```
MediaSystem/
├── MediaLibrary         - Central media management
├── EmojiManager         - Standard and custom emojis
├── InlineMediaRenderer  - Media as text characters
├── MediaUploader        - File upload handling
└── MediaSharingManager  - Workspace vs shared media
```

**Key Responsibilities**:
- Inline emoji/GIF rendering
- Custom emoji upload
- Media library management
- Workspace-specific vs shared media

**Dependencies**:
- PageSystem (media in pages)
- ObjectSystem (media in objects)

---

### 8. Database System

**Purpose**: Relational database functionality with tables

**Subsystems**:
```
DatabaseSystem/
├── TableManager         - Table CRUD
├── ColumnManager        - Column definitions, data types
├── RelationManager      - Cross-table relations
├── FormulaEngine        - Calculated fields
├── ViewManager          - Table, board, calendar, etc.
└── EntryManager         - Row-level operations
```

**Key Responsibilities**:
- Table creation with custom columns
- Data type management
- Cross-table relations
- Formula calculations
- Multiple view modes

**Dependencies**:
- PageSystem (tables can be pages)
- TagSystem (entries can be tagged)

---

## Inter-System Communication

### Event Bus Pattern

```
┌─────────────────────────────────────────────────────────────────┐
│                        EVENT BUS                                 │
├─────────────────────────────────────────────────────────────────┤
│  Events:                                                         │
│  - page:created, page:updated, page:deleted                     │
│  - object:created, object:forked, object:grouped                │
│  - tag:applied, tag:removed                                      │
│  - graph:node:selected, graph:filter:changed                    │
│  - theme:changed, background:updated                             │
│  - animation:triggered                                           │
│  - media:uploaded, media:deleted                                 │
└─────────────────────────────────────────────────────────────────┘
         ↓              ↓              ↓              ↓
    PageSystem     ObjectSystem    TagSystem    GraphSystem
```

### State Synchronization

```
┌─────────────────┐     ┌─────────────────┐
│  Zustand Store  │────▶│  React Components│
│  (Client State) │     │  (UI Update)     │
└────────┬────────┘     └─────────────────┘
         │
         │ Sync
         ▼
┌─────────────────┐     ┌─────────────────┐
│  Prisma Database│◀────│  API Routes     │
│  (Server State) │     │  (CRUD Ops)     │
└─────────────────┘     └─────────────────┘
```

---

## Data Model Extensions

### New Models Required

```prisma
// Object Reference Tracking
model ObjectReference {
  id            String   @id @default(cuid())
  objectId      String
  pageId        String   // Page containing the object
  isForked      Boolean  @default(false)
  forkedFromId  String?  // Original object if forked
  createdAt     DateTime @default(now())
  
  object        Block    @relation(fields: [objectId], references: [id])
  page          Page     @relation(fields: [pageId], references: [id])
  
  @@map("object_references")
}

// Object Groups
model ObjectGroup {
  id            String   @id @default(cuid())
  pageId        String
  parentId      String?  // For nested groups
  properties    String   @default("{}") // background, border, padding
  createdAt     DateTime @default(now())
  
  page          Page     @relation(fields: [pageId], references: [id])
  parent        ObjectGroup? @relation("GroupHierarchy", fields: [parentId], references: [id])
  children      ObjectGroup[] @relation("GroupHierarchy")
  members       GroupMember[]
  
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

// Saved Subgraphs
model SavedSubgraph {
  id            String   @id @default(cuid())
  workspaceId   String
  name          String
  category      String?
  nodeIds       String   // JSON array of node IDs
  filterConfig  String   @default("{}") // JSON filter config
  createdAt     DateTime @default(now())
  
  @@map("saved_subgraphs")
}

// Trigger Animations
model TriggerAnimation {
  id            String   @id @default(cuid())
  triggerType   String   // hover, scroll, click, percentage, system
  triggerConfig String   @default("{}") // JSON config
  targetType    String   // object, sidebar, page-background
  targetId      String?  // Specific target if applicable
  animationType String
  animationConfig String @default("{}")
  createdAt     DateTime @default(now())
  
  @@map("trigger_animations")
}

// Custom Fonts
model CustomFont {
  id            String   @id @default(cuid())
  workspaceId   String
  name          String
  family        String
  url           String   // Font file URL
  isShared      Boolean  @default(false)
  createdBy     String
  createdAt     DateTime @default(now())
  
  @@map("custom_fonts")
}

// Custom Emojis/Media
model CustomMedia {
  id            String   @id @default(cuid())
  workspaceId   String?
  name          String
  type          String   // emoji, sticker, gif, svg
  url           String
  isShared      Boolean  @default(false)
  createdBy     String
  createdAt     DateTime @default(now())
  
  @@map("custom_media")
}
```

### Extended Block Type

```typescript
// Extended BlockType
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
  | 'stickyNote'      // NEW
  | 'pageEmbed'       // NEW
  | 'dynamicChart'    // NEW
  | 'group';          // NEW - Higher-order object
```

---

## Implementation Phases

See individual phase documents in `/docs/phases/`:
- [PHASE_1.md](./phases/PHASE_1.md) - Foundation & Data Model
- [PHASE_2.md](./phases/PHASE_2.md) - Page Reference System
- [PHASE_3.md](./phases/PHASE_3.md) - Tag System
- [PHASE_4.md](./phases/PHASE_4.md) - Object System Enhancement
- [PHASE_5.md](./phases/PHASE_5.md) - Knowledge Graph
- [PHASE_6.md](./phases/PHASE_6.md) - Theme System
- [PHASE_7.md](./phases/PHASE_7.md) - Animation System
- [PHASE_8.md](./phases/PHASE_8.md) - Media System
- [PHASE_9.md](./phases/PHASE_9.md) - Database Enhancement
- [PHASE_10.md](./phases/PHASE_10.md) - Integration & Polish

---

## Testing Strategy

### Unit Testing
- Each manager/function tested in isolation
- Mock dependencies
- Test edge cases

### Integration Testing
- Test inter-system communication
- Event bus functionality
- State synchronization

### E2E Testing
- User workflows
- Cross-feature interactions
- Performance under load

---

## Error Handling

See [ERROR_LOG.md](./ERROR_LOG.md) for tracking errors during development.

### Error Categories
1. **Data Errors** - Invalid data, missing fields
2. **State Errors** - Inconsistent state, race conditions
3. **UI Errors** - Rendering issues, interaction problems
4. **API Errors** - Network failures, validation errors
5. **Integration Errors** - Cross-system failures

---

## Performance Considerations

1. **Lazy Loading** - Load graph nodes on demand
2. **Virtualization** - Virtual scrolling for large lists
3. **Caching** - Cache frequently accessed data
4. **Debouncing** - Debounce rapid state updates
5. **Web Workers** - Offload heavy computations

---

## Security Considerations

1. **Input Validation** - Sanitize all user input
2. **Access Control** - Workspace-level permissions
3. **File Upload** - Validate file types and sizes
4. **XSS Prevention** - Escape rendered content
5. **CSRF Protection** - Token-based protection for mutations

---

## Maintenance Notes

- Each phase file contains detailed implementation steps
- Update this document when adding new systems
- Keep ERROR_LOG.md updated during development
- Review FILE_STRUCTURE.md for code organization
