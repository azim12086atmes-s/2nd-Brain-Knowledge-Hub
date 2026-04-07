# Requirements List - Notion Clone Enhancement

## Overview

This document contains the complete requirements list for enhancing the Notion clone application. Features are categorized by status and priority.

---

## Status Legend

| Status | Description |
|--------|-------------|
| ✓ Detailed | Requirements fully specified |
| Draft | Requirements outlined, may need refinement |
| Stored | Deferred for later exploration |

---

## Requirements Summary

| # | Feature | Status | Priority |
|---|---------|--------|----------|
| 1 | Pages as Folders/Dashboards | ✓ Detailed | High |
| 2 | Other Notion Functionalities | Stored | Low |
| 3 | Knowledge Graph | ✓ Detailed | High |
| 4 | Tags | ✓ Detailed | High |
| 5 | Theme & Customization | Draft | Medium |
| 6 | Theme Library | Part of #5 | Medium |
| 7 | Background Patterns/Art | ✓ Detailed (open) | Medium |
| 8 | Fonts Library | ✓ Detailed | Medium |
| 9 | Media Support | ✓ Detailed | High |
| 10 | Tables, Graphs, Calculations | Partial | High |
| 11 | Page Embedding & Views | ✓ Detailed | High |
| 12 | YouTube/Social Media Embedding | Stored | Low |
| 13 | AI Integration | Stored | Low |
| 14 | Dynamic Charts & Animated Visualization | ✓ Detailed | Medium |
| 15 | Objects (Content Blocks) | ✓ Detailed | High |
| 16 | Object Selection & Grouping | ✓ Detailed | High |
| 17 | Layout & Stacking System | ✓ Detailed | Medium |
| 18 | Trigger Animations | ✓ Detailed (open) | Medium |
| 19 | Dynamic Collections | ✓ Detailed | High |

---

## Feature 1: Pages as Folders/Dashboards

### Description
Pages can serve multiple purposes: content, folders, dashboards, or tags through referencing.

### Requirements
- All pages exist at **root level**
- Pages can be **linked/associated** with multiple "folder pages" via references
- Pages can **embed/reference** other pages with various view types
- Pages used as folders/dashboards provide navigation to linked content

### Dependencies
- Feature 4 (Tags) - for tag-based organization
- Feature 11 (Page Embedding) - for embedding views
- Feature 19 (Dynamic Collections) - for auto-populating dashboards

---

## Feature 2: Other Notion Functionalities

### Status
**Stored for later exploration**

---

## Feature 3: Knowledge Graph

### Description
Visual representation of pages, objects, and their relationships with filtering and navigation capabilities.

### Requirements

#### Node Representation
- **Pages** = one shape (rectangle)
- **Objects** = different shape (circle/diamond)
- Shapes distinguishable in the graph view

#### Node Interactions
- **Default click**: Preview hover popup
- **Second click**: Opens page/object
- **Relationship mode (toggle)**: Enables mapping features
  - Click node → color changes
  - Connected nodes get concentric rings

#### Concentric Rings System
- Each ring = different connection/tag
- Color-coded per reference
- Select nodes as "point of view"
- Connected nodes display rings matching selected node colors
- Multiple tags/connections = multiple concentric rings

#### Filtering & Display Controls
- **Objects**: Hidden by default (checkbox to show)
- **Tags subtree**: Hidden by default
- **Individual object type filters**: Check/uncheck which types to display
- **Tag-based filtering**: Select tag pages as POV → see all pages with that tag

#### Transparency Controls
- **Slider 1**: Transparency of selected nodes
- **Slider 2**: Transparency of non-selected nodes

#### Saved Subgraphs
- Save subgraph configuration as named category
- Click saved category → lights up all nodes in that subgraph
- **Operations**: Union, Intersection of multiple categories

### Dependencies
- Feature 1 (Pages) - page nodes
- Feature 4 (Tags) - tag filtering
- Feature 15 (Objects) - object nodes

---

## Feature 4: Tags

### Description
Tags are special pages used for categorization and connection.

### Requirements

#### Tag Properties
- Special pages with description
- Color-coded or symbol-denoted
- Have dedicated tag pages

#### Tag Display
- Displayed **inline** at bottom of pages
- **Tag view**: Round-edged box with tag name or symbol
- Clickable → navigates to tag's dedicated page

#### Tag Application
- Can be applied to **pages and objects**
- Multiple tags per page/object allowed

### Dependencies
- Feature 1 (Pages) - tags are pages
- Feature 15 (Objects) - objects can be tagged
- Feature 3 (Graph) - tag-based filtering

---

## Feature 5 & 6: Theme & Customization / Theme Library

### Status
**Draft - To be finalized last**

### Current Scope
- Sidebar, page background, fonts, accent colors, block styles, backgrounds for blocks
- Background types: interactive, animated interactive, animated, pattern, color, image, SVG, fresnel
- Sidebar: custom backgrounds, round page button styling, trigger animations
- Features: pre-built themes, custom themes, share/export, add fonts, dark/light modes

### Dependencies
- All other features (finalized last)

---

## Feature 7: Background Patterns/Art

### Description
Various background options for pages, blocks, and components.

### Requirements

#### Background Types
- Interactive backgrounds
- Animated interactive backgrounds
- Animated backgrounds
- Patterns (geometric, organic, noise, gradients)
- Solid colors
- Images
- SVG
- Fresnel (blur lens-like distortion with smoothness)

#### Open For
- New background types discovered during development

### Dependencies
- Feature 5 (Themes) - integration
- Feature 18 (Animations) - for animated types

---

## Feature 8: Fonts Library

### Description
Comprehensive font management system.

### Requirements

#### Font Sources
- Global font repository (user can add)
- Google Fonts integration
- Local font upload

#### Font Application Levels
- Individual object
- Selected objects
- Grouped objects
- Whole page

### Dependencies
- Feature 5 (Themes) - font themes

---

## Feature 9: Media Support (Emojis, SVG, GIF, Image, Video)

### Description
Rich media support for content creation.

### Requirements

#### Inline Media (Character-like)
- Emojis inline with text
- GIFs inline with text
- Custom emojis/stickers

#### Custom Media
- Users can upload their own emojis/stickers
- Per-workspace or shared storage

#### Media Types
- Emojis (standard + custom)
- SVG vectors
- GIFs
- Images
- Videos

### Dependencies
- Feature 15 (Objects) - media as objects

---

## Feature 10: Tables, Graphs, Calculations, Relational Database

### Status
**Partially detailed - stored for later exploration**

### Current Understanding

#### Table Object
- Collection of pages/objects
- Custom columns with data types
- Tables can link to each other (relational)

#### Data Types
- Text
- Number
- Date
- Select
- Multi-select
- Relation (to other pages/objects)
- Checkbox/Boolean
- URL/Link
- Email
- Phone
- File attachment
- Formula (calculated field)
- Created time
- Last edited time
- Person/User
- Rating
- Progress bar

### Dependencies
- Feature 1 (Pages) - tables can be pages
- Feature 4 (Tags) - entries can be tagged

---

## Feature 11: Page Embedding & Views

### Description
Pages can embed other pages with customizable view modes.

### Requirements

#### View Types
- **Card View**: Header image at top, icon + name at bottom
- **Tag View**: Round-edged box with name/symbol
- Open to creating additional views as needed

#### Embedding Behavior
- Page referenced by another page is contained in that page
- View mode selected at time of embedding
- Reference-based (not copy) - changes reflect across

### Dependencies
- Feature 1 (Pages) - page references
- Feature 4 (Tags) - tag view

---

## Feature 12: YouTube/Social Media Embedding

### Status
**Stored for later exploration**

---

## Feature 13: AI Integration for Navigation

### Status
**Stored for later exploration**

---

## Feature 14: Dynamic Charts & Animated Visualization

### Description
Interactive charts and progress indicators with animated themes.

### Requirements

#### Dynamic Elements
- Taskbars, progress bars, chart elements
- Update in real-time based on progress/metrics (percentage-based)

#### Animated Chart Themes
- Fire effects flowing around pie charts
- Electric symbols with liquid flow for battery indicators
- Other interactive visual effects
- Customizable animated themes for visualizations

#### Interactivity
- Charts respond to user interaction
- Charts respond to data changes

### Dependencies
- Feature 18 (Animations) - animated themes
- Feature 10 (Tables) - data source

---

## Feature 15: Objects (Content Blocks)

### Description
Reusable content blocks that can be shared across pages.

### Requirements

#### Core Behavior
- Objects can be embedded in multiple pages
- **Default**: Same object (changes reflect everywhere)
- **Fork option**: Create independent copy

#### Object Types
- Standard content blocks
- Sticky Notes (independent object)
  - Opens in **side panel**
  - Simple page - cannot contain other objects
- List Object (collection display)
- Table Object (relational database building)

#### Radial Menu (Object Interaction)
- Small ball indicator appears on hover
- When pressed: Radial menu around the ball shows:
  - Tags
  - Sticky notes
  - References (pages/objects this object links to)
  - Pages referencing this object
- Click to navigate to linked content

#### Object References
- **Page referencing object**: Page CONTAINS the object
- **Page referred by object**: Page does NOT contain object (e.g., tags assigned to objects)

### Dependencies
- Feature 4 (Tags) - object tagging
- Feature 16 (Grouping) - object groups

---

## Feature 16: Object Selection & Grouping

### Description
Select and group objects for collective manipulation.

### Requirements

#### Selection
- Select multiple objects in a page
- Apply formatting/font to selection without grouping

#### Grouping
- Group selected objects → creates higher-order object
- **Nested groups**: Groups within groups allowed
- **Ungrouping**: Supported
- Drag-and-drop reordering respects group boundaries
- Objects can be moved between groups via drag

#### Group Properties (null by default)
- **Background**: null (inherits from children)
- **Border**: null (inherits from children)
- **Padding**: null (can be set)

### Dependencies
- Feature 15 (Objects) - grouping objects
- Feature 17 (Layout) - group layout

---

## Feature 17: Layout & Stacking System

### Description
Freeform layout with alignment guides and flexible stacking.

### Requirements

#### Current Capabilities
- Horizontal stacking
- Vertical segmenting
- Horizontal stacking of vertical segments

#### New Capability Needed
- Vertical segmenting of horizontal stacks
- Column of n rows beside column of m rows

#### Layout Behavior
- Freeform with alignment guides
- Snapping for cleaner layouts

### Dependencies
- Feature 15 (Objects) - object positioning
- Feature 16 (Grouping) - group layouts

---

## Feature 18: Trigger Animations

### Description
Animation system triggered by various events.

### Requirements

#### Trigger Types
- Hover
- Scroll
- Click
- Percentage increase
- System events (open for exploration)

#### Animation Targets
- Objects
- Sidebar
- Page background
- Any component

#### Cross-Component Triggering
- One event can trigger animation in any component
- Event builder interface (open for future development)

### Dependencies
- Feature 5 (Themes) - animated backgrounds
- Feature 14 (Charts) - chart animations

---

## Feature 19: Dynamic Collections (Tag-based Dashboards)

### Description
Auto-populating pages based on tag criteria.

### Requirements

- Special page type that auto-populates based on tag(s)
- Creates dynamic dashboards/lists
- Filter conditions (tag = X AND tag = Y)
- Example: "Action Plan" tag → all pages with this tag appear in Action Plan dashboard

### Dependencies
- Feature 1 (Pages) - page type
- Feature 4 (Tags) - tag filtering
- Feature 11 (Embedding) - embedded views

---

## Implementation Order (Suggested)

### Phase 1: Foundation & Data Model
- Update Prisma schema with new models
- Update TypeScript types
- Create base API routes

### Phase 2: Page Reference System
- Feature 1: Pages as Folders/Dashboards
- Feature 11: Page Embedding & Views

### Phase 3: Tag System
- Feature 4: Tags

### Phase 4: Object System Enhancement
- Feature 15: Objects
- Feature 16: Object Selection & Grouping
- Feature 17: Layout & Stacking System

### Phase 5: Knowledge Graph
- Feature 3: Knowledge Graph
- Feature 19: Dynamic Collections

### Phase 6: Theme System
- Feature 5 & 6: Theme & Customization
- Feature 7: Background Patterns/Art
- Feature 8: Fonts Library

### Phase 7: Animation System
- Feature 18: Trigger Animations
- Feature 14: Dynamic Charts

### Phase 8: Media System
- Feature 9: Media Support

### Phase 9: Database Enhancement
- Feature 10: Tables, Graphs, Calculations

### Phase 10: Integration & Polish
- Feature 2, 12, 13: Stored features
- Cross-feature integration
- Performance optimization
- Testing

---

## Notes

- Theme system (Feature 5 & 6) to be finalized after understanding all components
- Stored features (2, 12, 13) will be explored after core functionality is complete
- Each phase should be fully tested before proceeding to the next
- Update this document as requirements evolve
