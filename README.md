<div align="center">

# 🧠 Knowledge Hub - Second Brain

### Your Digital Second Brain for Connected Knowledge

A powerful, open-source knowledge management application with **knowledge graph visualization** for connected notes, ideas, and insights.

[![npm version](https://badge.fury.io/js/knowledge-hub-second-brain.svg)](https://badge.fury.io/js/knowledge-hub-second-brain)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)

</div>

---

## 📖 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Usage Guide](#usage-guide)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Knowledge Graph](#knowledge-graph)
- [Block Types](#block-types)
- [Slash Commands](#slash-commands)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Architecture](#architecture)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

**Knowledge Hub - Second Brain** is a Notion-inspired knowledge management system that helps you organize your thoughts, notes, and ideas in a connected way. With its powerful knowledge graph visualization, you can see and navigate the relationships between your notes, making it easier to discover insights and build upon your knowledge.

### Why Knowledge Hub?

- **🔗 Connected Notes** - Link pages together using `[[wiki-link]]` syntax
- **🕸️ Visual Graph** - See your knowledge as an interactive network
- **📝 Block Editor** - Notion-style rich text editing with slash commands
- **💾 Local-First** - Your data stays on your machine, always
- **🆓 Open Source** - Free forever, no subscriptions

---

## ✨ Features

### 📝 Block Editor
- Notion-style block-based editing
- Rich text formatting (bold, italic, underline, strikethrough)
- Drag and drop blocks to reorder
- Convert between block types
- Nested blocks support

### 🕸️ Knowledge Graph
- Interactive force-directed graph visualization
- Node clustering by categories
- Save and load subgraphs
- Custom categories with colors
- Preview nodes on hover
- Click to navigate to pages

### 🔗 Wiki-Style Linking
- `[[page-name]]` syntax for internal links
- Automatic backlinks detection
- Preview linked pages on hover
- Rename pages with automatic link updates

### 📁 Organization
- Hierarchical page structure
- Folders and sub-pages
- Favorites for quick access
- Archive for old pages
- Multi-workspace support

### 🎨 Customization
- Light and dark themes
- Custom page backgrounds
- Cover images for pages
- Custom fonts and sizes
- Workspace-level theming

### 💾 Data Management
- Local SQLite database
- Automatic backups before updates
- Export/import functionality
- Version rollback support

---

## 🚀 Quick Start

### Using npx (Recommended)

The fastest way to get started - no installation required:

```bash
# Start the application immediately
npx knowledge-hub-second-brain
```

The app will open at `http://localhost:3000` automatically.

### Global Installation

```bash
# Install globally
npm install -g knowledge-hub-second-brain

# Start the app
knowledge-hub
```

---

## 📦 Installation

### Option 1: npm Package (Production)

```bash
# Install globally
npm install -g knowledge-hub-second-brain

# Or use with npx (no installation)
npx knowledge-hub-second-brain
```

### Option 2: From Source (Development)

```bash
# Clone the repository
git clone https://github.com/yourusername/knowledge-hub-second-brain.git
cd knowledge-hub-second-brain

# Install dependencies
bun install

# Initialize the database
bun run db:push

# Start development server
bun run dev
```

### System Requirements

- **Node.js**: 18.0.0 or higher
- **npm**: 8.0.0 or higher
- **OS**: Windows, macOS, or Linux

---

## 📚 Usage Guide

### Creating Your First Page

1. Click the **"+"** button in the sidebar
2. Give your page a title
3. Start typing to add content
4. Use `/` to open the slash command menu

### Linking Pages Together

Use wiki-link syntax to create connections:

```
This idea relates to [[another-page]] and was inspired by [[some-concept]].
```

The linked pages will appear in:
- The knowledge graph as connected nodes
- The "Backlinks" section at the bottom of each page

### Organizing with Folders

1. Create a new page
2. Drag other pages onto it to nest them
3. Expand/collapse folders using the arrow icons

### Using the Knowledge Graph

1. Click the **graph icon** in the top navigation
2. See all your pages as nodes
3. Drag nodes to rearrange
4. Click a node to navigate to that page
5. Use the dropdown to:
   - Create custom categories
   - Save subgraphs
   - Filter by page type

---

## ⌨️ Keyboard Shortcuts

### Global Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Open quick switcher |
| `Ctrl/Cmd + N` | New page |
| `Ctrl/Cmd + S` | Save current page |
| `Ctrl/Cmd + \` | Toggle sidebar |
| `Ctrl/Cmd + G` | Open knowledge graph |
| `Escape` | Close modals / Deselect |

### Block Editor

| Shortcut | Action |
|----------|--------|
| `/` | Open slash command menu |
| `Enter` | Create new block |
| `Backspace` (empty block) | Delete block |
| `Double-click` | Enter/exit edit mode |
| `↑` / `↓` | Navigate between blocks |
| `Escape` | Close menus |

### Knowledge Graph

| Shortcut | Action |
|----------|--------|
| `Click` | Select node |
| `Double-click` | Open page |
| `Ctrl/Cmd + Click` | Multi-select |
| `Scroll` | Zoom |
| `Drag` | Pan canvas |
| `Right-click` | Context menu |
| `Delete` | Remove selected |

---

## 🕸️ Knowledge Graph

The knowledge graph is a powerful way to visualize and navigate your connected notes.

### Opening the Graph

Click the graph icon in the top navigation, or press `Ctrl/Cmd + G`.

### Graph Features

#### Node Types
- **📄 Page Nodes** - Regular pages (blue)
- **📁 Folder Nodes** - Pages with children
- **⭐ Favorite Nodes** - Marked pages (gold)
- **🗑️ Archived Nodes** - Archived pages (gray)

#### Graph Controls
- **Zoom** - Scroll wheel or pinch gesture
- **Pan** - Click and drag on empty space
- **Select** - Click on nodes
- **Multi-select** - Ctrl/Cmd + Click

### Custom Categories

Create custom categories to group related pages:

1. Open the graph dropdown menu
2. Select "Create Category"
3. Choose a name, color, and shape
4. Add pages to the category
5. Toggle category visibility

### Saved Subgraphs

Save a portion of the graph for later:

1. Select multiple nodes (Ctrl/Cmd + Click)
2. Click "Save Subgraph" in the dropdown
3. Give it a name and color
4. Load it anytime from the dropdown

---

## 📝 Block Types

### Text Blocks

| Block Type | Description | Slash Command |
|------------|-------------|---------------|
| `paragraph` | Plain text block | `/text` |
| `heading1` | Large heading | `/heading 1` |
| `heading2` | Medium heading | `/heading 2` |
| `heading3` | Small heading | `/heading 3` |
| `quote` | Blockquote | `/quote` |
| `code` | Code block | `/code` |
| `callout` | Highlighted box | `/callout` |

### List Blocks

| Block Type | Description | Slash Command |
|------------|-------------|---------------|
| `bulletList` | Unordered list | `/bulleted list` |
| `numberedList` | Ordered list | `/numbered list` |
| `todoList` | Checkbox list | `/to-do list` |
| `toggle` | Collapsible content | `/toggle` |

### Media Blocks

| Block Type | Description | Slash Command |
|------------|-------------|---------------|
| `image` | Upload or URL | `/image` |
| `video` | Video embed | - |
| `bookmark` | Web page bookmark | `/bookmark` |
| `divider` | Horizontal line | `/divider` |
| `pageEmbed` | Embed another page | Select from page list |

### Advanced Blocks

| Block Type | Description |
|------------|-------------|
| `database` | Database block |
| `table` | Table block |
| `column` | Column layout |
| `columnList` | Multi-column container |
| `stickyNote` | Sticky note |
| `dynamicChart` | Dynamic chart |
| `group` | Block group container |

---

## 🎯 Slash Commands

Type `/` in the editor to open the command menu:

### Basic Blocks
- `Text` - Plain text block (paragraph)
- `Heading 1`, `Heading 2`, `Heading 3` - Headings
- `Bulleted List` - Bullet list
- `Numbered List` - Numbered list
- `To-do List` - Todo checklist
- `Toggle` - Collapsible content

### Advanced Blocks
- `Quote` - Quote block
- `Code` - Code block
- `Callout` - Callout box
- `Divider` - Horizontal divider

### Media
- `Image` - Insert image
- `Bookmark` - Embed a web page

### Database
- `Database` - Create a database

### Embed Pages
- Type `/` and select any page from the list to embed it as a page block

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=3000

# Database
DATABASE_URL="file:./data/database.sqlite"

# Optional: Custom data directory
KNOWLEDGE_HUB_DATA=/custom/path
```

### Config File

Located at `~/.knowledge-hub/config.json`:

```json
{
  "version": "1.0.0",
  "port": 3000,
  "theme": "system",
  "autoUpdate": false,
  "language": "en",
  "fontSize": 16,
  "fontFamily": "Inter"
}
```

### Theme Options

| Value | Description |
|-------|-------------|
| `system` | Follow system preference |
| `light` | Light theme |
| `dark` | Dark theme |

---

## 🔌 API Reference

### Pages API

```typescript
// Get all pages
GET /api/pages?workspaceId={id}

// Get single page
GET /api/pages/{id}

// Create page
POST /api/pages
{
  "title": "New Page",
  "workspaceId": "xxx",
  "parentId": null // optional
}

// Update page
PUT /api/pages/{id}
{
  "title": "Updated Title",
  "content": "..."
}

// Delete page
DELETE /api/pages/{id}
```

### Blocks API

```typescript
// Get blocks for a page
GET /api/blocks?pageId={id}

// Create block
POST /api/blocks
{
  "pageId": "xxx",
  "type": "text",
  "content": "Block content"
}

// Update block
PUT /api/blocks/{id}
{
  "content": "Updated content"
}

// Delete block
DELETE /api/blocks/{id}
```

### Knowledge Graph API

```typescript
// Get graph data
GET /api/graph?workspaceId={id}

// Response
{
  "nodes": [
    { "id": "page-1", "label": "Page Title", "type": "page" }
  ],
  "edges": [
    { "source": "page-1", "target": "page-2" }
  ]
}
```

### Custom Categories API

```typescript
// Get categories
GET /api/custom-categories?workspaceId={id}

// Create category
POST /api/custom-categories
{
  "workspaceId": "xxx",
  "name": "Important",
  "color": "#ef4444",
  "nodeIds": ["page-1", "page-2"]
}

// Update category
PUT /api/custom-categories
{
  "id": "xxx",
  "name": "Updated Name"
}

// Delete category
DELETE /api/custom-categories?id={id}
```

---

## 🏗️ Architecture

### Technology Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript 5 |
| **Styling** | Tailwind CSS 4 + shadcn/ui |
| **Database** | SQLite + Prisma ORM |
| **State** | Zustand |
| **Animation** | Framer Motion |
| **Graph** | React Force Graph |

### Project Structure

```
knowledge-hub-second-brain/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # Main application page
│   │   ├── layout.tsx         # Root layout
│   │   └── api/               # API routes
│   │       ├── pages/         # Pages CRUD
│   │       ├── blocks/        # Blocks CRUD
│   │       ├── graph/         # Graph data
│   │       ├── workspaces/    # Workspaces
│   │       ├── custom-categories/
│   │       └── saved-subgraphs/
│   │
│   ├── components/
│   │   ├── editor/            # Block editor components
│   │   ├── graph/             # Knowledge graph
│   │   ├── layout/            # Layout components
│   │   ├── page/              # Page components
│   │   └── ui/                # shadcn/ui components
│   │
│   ├── store/                 # Zustand stores
│   │   ├── editorStore.ts     # Editor state
│   │   └── graphStore.ts      # Graph state
│   │
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utilities
│   └── types/                 # TypeScript types
│
├── prisma/
│   └── schema.prisma          # Database schema
│
├── cli/                       # NPM package
│   ├── bin/                   # CLI binaries
│   └── package.json
│
└── docs/                      # Documentation
```

### Database Schema

```prisma
model Workspace {
  id          String   @id @default(cuid())
  name        String
  pages       Page[]
  members     WorkspaceMember[]
}

model Page {
  id          String?   @id @default(cuid())
  title       String
  icon        String?
  parentId    String?
  workspaceId String
  blocks      Block[]
  children    Page[]   @relation("SubPages")
  parent      Page?    @relation("SubPages", fields: [parentId])
  workspace   Workspace @relation(fields: [workspaceId])
}

model Block {
  id          String   @id @default(cuid())
  type        String
  content     String
  pageId      String
  page        Page     @relation(fields: [pageId])
}

model CustomCategory {
  id              String   @id @default(cuid())
  workspaceId     String
  name            String
  color           String
  nodeIds         String   // JSON array
}
```

---

## 🛠️ Development

### Prerequisites

- Node.js 18+
- Bun (recommended) or npm

### Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/knowledge-hub-second-brain.git
cd knowledge-hub-second-brain

# Install dependencies
bun install

# Set up the database
bun run db:push

# Start development server
bun run dev
```

### Available Scripts

```bash
# Development
bun run dev          # Start dev server
bun run lint         # Run ESLint

# Database
bun run db:push      # Push schema changes
bun run db:studio    # Open Prisma Studio
bun run db:seed      # Seed database

# Build
bun run build        # Build for production
bun run start        # Start production server
```

### Debugging

```bash
# View database
bun run db:studio

# Check logs
tail -f dev.log
```

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Ways to Contribute

- 🐛 Report bugs
- 💡 Suggest features
- 📝 Improve documentation
- 🔧 Submit pull requests

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests and linting (`bun run lint`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📮 Support

- 🐛 [Report Bugs](https://github.com/yourusername/knowledge-hub-second-brain/issues)
- 💡 [Request Features](https://github.com/yourusername/knowledge-hub-second-brain/issues)
- 📖 [Documentation](https://github.com/yourusername/knowledge-hub-second-brain#readme)

---

## 🙏 Acknowledgments

- [Notion](https://notion.so) - Inspiration for the UI/UX
- [Obsidian](https://obsidian.md) - Inspiration for the knowledge graph
- [shadcn/ui](https://ui.shadcn.com) - Beautiful UI components
- [React Force Graph](https://github.com/vasturiano/react-force-graph) - Graph visualization

---

<div align="center">

**Made with ❤️ for knowledge enthusiasts**

[⬆ Back to Top](#-knowledge-hub---second-brain)

</div>
