# 📡 API Documentation

Complete API reference for Knowledge Hub - Second Brain.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Authentication](#authentication)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Pages API](#pages-api)
- [Blocks API](#blocks-api)
- [Workspaces API](#workspaces-api)
- [Knowledge Graph API](#knowledge-graph-api)
- [Custom Categories API](#custom-categories-api)
- [Saved Subgraphs API](#saved-subgraphs-api)
- [Database API](#database-api)
- [Database Entries API](#database-entries-api)
- [Page References API](#page-references-api)
- [Object References API](#object-references-api)
- [Object Groups API](#object-groups-api)
- [Custom Fonts API](#custom-fonts-api)
- [Custom Media API](#custom-media-api)
- [Generate Image API](#generate-image-api)
- [Seed API](#seed-api)
- [TypeScript Types](#typescript-types)

---

## 🎯 Overview

All API endpoints are located under `/api/` and follow RESTful conventions.

### Base URL

```
http://localhost:3000/api
```

### Content Type

All requests and responses use JSON:

```
Content-Type: application/json
```

---

## 🔐 Authentication

Currently, the API does not require authentication for local development. In production, implement your preferred authentication method.

---

## 📦 Response Format

### Success Response

```typescript
{
  "data": T,           // Response data
  "message": string    // Optional success message
}
```

### Error Response

```typescript
{
  "error": string,     // Error message
  "details?: string    // Optional error details
}
```

---

## ⚠️ Error Handling

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 404 | Not Found |
| 500 | Internal Server Error |

### Example Error

```json
{
  "error": "Page not found",
  "details": "No page exists with ID: abc123"
}
```

---

## 📄 Pages API

### List Pages

Get all pages for a workspace.

```http
GET /api/pages?workspaceId={workspaceId}
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| workspaceId | string | Yes | Workspace ID |
| includeChildren | boolean | No | Include child pages |
| includeBlocks | boolean | No | Include page blocks |
| archived | boolean | No | Include archived pages |

**Response:**

```json
[
  {
    "id": "cmabc123",
    "title": "My Page",
    "icon": "📄",
    "parentId": null,
    "workspaceId": "cmws456",
    "isArchived": false,
    "isFavorite": false,
    "order": 0,
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
]
```

### Get Single Page

```http
GET /api/pages/{id}
```

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string | Yes | Page ID |

**Response:**

```json
{
  "id": "cmabc123",
  "title": "My Page",
  "icon": "📄",
  "parentId": null,
  "workspaceId": "cmws456",
  "isArchived": false,
  "isFavorite": false,
  "blocks": [
    {
      "id": "block123",
      "type": "text",
      "content": "Hello world",
      "order": 0
    }
  ],
  "children": []
}
```

### Create Page

```http
POST /api/pages
```

**Request Body:**

```json
{
  "title": "New Page",
  "workspaceId": "cmws456",
  "parentId": null,
  "icon": "📄"
}
```

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | Yes | Page title |
| workspaceId | string | Yes | Workspace ID |
| parentId | string | No | Parent page ID for nesting |
| icon | string | No | Emoji icon |
| type | string | No | Page type (default: "page") |

**Response:** `201 Created`

```json
{
  "id": "cmnew123",
  "title": "New Page",
  "icon": "📄",
  "parentId": null,
  "workspaceId": "cmws456",
  "isArchived": false,
  "isFavorite": false,
  "order": 0
}
```

### Update Page

```http
PUT /api/pages/{id}
```

**Request Body:**

```json
{
  "title": "Updated Title",
  "icon": "📝",
  "isFavorite": true
}
```

**Updatable Fields:**

| Field | Type | Description |
|-------|------|-------------|
| title | string | Page title |
| icon | string | Emoji icon |
| parentId | string | Parent page ID |
| isArchived | boolean | Archive status |
| isFavorite | boolean | Favorite status |
| isLocked | boolean | Lock status |
| order | number | Sort order |
| coverImage | string | Cover image URL |

**Response:**

```json
{
  "id": "cmabc123",
  "title": "Updated Title",
  "icon": "📝",
  "isFavorite": true
}
```

### Delete Page

```http
DELETE /api/pages/{id}
```

**Response:**

```json
{
  "message": "Page deleted successfully"
}
```

---

## 📝 Blocks API

### List Blocks

```http
GET /api/blocks?pageId={pageId}
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| pageId | string | Yes | Page ID |
| includeDeleted | boolean | No | Include soft-deleted blocks |

**Response:**

```json
[
  {
    "id": "block123",
    "pageId": "cmabc123",
    "type": "text",
    "content": "Hello world",
    "properties": "{}",
    "parentId": null,
    "order": 0,
    "isDeleted": false,
    "createdAt": "2024-01-15T10:00:00Z"
  }
]
```

### Create Block

```http
POST /api/blocks
```

**Request Body:**

```json
{
  "pageId": "cmabc123",
  "type": "text",
  "content": "New block content",
  "order": 0
}
```

**Block Types:**

| Type | Description |
|------|-------------|
| `paragraph` | Plain text |
| `heading1`, `heading2`, `heading3` | Headings |
| `bulletList` | Bullet list item |
| `numberedList` | Numbered list item |
| `todoList` | Todo checkbox item |
| `toggle` | Collapsible content |
| `quote` | Quote block |
| `code` | Code block |
| `callout` | Callout box |
| `divider` | Horizontal divider |
| `image` | Image block |
| `video` | Video embed |
| `bookmark` | Web bookmark |
| `embed` | Generic embed |
| `database` | Database block |
| `table` | Table block |
| `pageEmbed` | Embedded page |
| `column` | Column layout |
| `columnList` | Multi-column container |
| `stickyNote` | Sticky note |
| `dynamicChart` | Dynamic chart |
| `group` | Block group |

**Response:** `201 Created`

```json
{
  "id": "blocknew",
  "pageId": "cmabc123",
  "type": "text",
  "content": "New block content",
  "order": 0
}
```

### Update Block

```http
PUT /api/blocks/{id}
```

**Request Body:**

```json
{
  "content": "Updated content",
  "properties": {
    "checked": true
  }
}
```

**Response:**

```json
{
  "id": "block123",
  "content": "Updated content",
  "properties": "{\"checked\":true}"
}
```

### Delete Block

```http
DELETE /api/blocks/{id}
```

**Response:**

```json
{
  "message": "Block deleted successfully"
}
```

### Batch Operations

```http
POST /api/blocks/batch
```

**Request Body:**

```json
{
  "operations": [
    { "action": "create", "data": { "pageId": "abc", "type": "text" } },
    { "action": "update", "id": "block1", "data": { "content": "Updated" } },
    { "action": "delete", "id": "block2" }
  ]
}
```

---

## 🏢 Workspaces API

### List Workspaces

```http
GET /api/workspaces
```

**Response:**

```json
[
  {
    "id": "cmws456",
    "name": "My Workspace",
    "icon": "🏠",
    "description": "Personal notes",
    "ownerId": "user123",
    "theme": "system",
    "primaryColor": "#6366f1",
    "createdAt": "2024-01-15T10:00:00Z"
  }
]
```

### Get Workspace

```http
GET /api/workspaces/{id}
```

### Create Workspace

```http
POST /api/workspaces
```

**Request Body:**

```json
{
  "name": "New Workspace",
  "icon": "🚀",
  "description": "My new workspace"
}
```

### Update Workspace

```http
PUT /api/workspaces/{id}
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "theme": "dark",
  "primaryColor": "#10b981"
}
```

### Delete Workspace

```http
DELETE /api/workspaces/{id}
```

---

## 🕸️ Knowledge Graph API

### Get Graph Data

```http
GET /api/graph?workspaceId={workspaceId}
```

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| workspaceId | string | Yes | Workspace ID |
| includeArchived | boolean | No | Include archived pages |

**Response:**

```json
{
  "nodes": [
    {
      "id": "page1",
      "label": "Introduction",
      "type": "page",
      "icon": "📄",
      "isFavorite": false,
      "linkCount": 3
    },
    {
      "id": "page2",
      "label": "Concepts",
      "type": "folder",
      "icon": "📁",
      "isFavorite": true,
      "linkCount": 5
    }
  ],
  "edges": [
    {
      "source": "page1",
      "target": "page2",
      "type": "reference"
    },
    {
      "source": "page1",
      "target": "page3",
      "type": "child"
    }
  ]
}
```

### Edge Types

| Type | Description |
|------|-------------|
| reference | Wiki-link reference |
| child | Parent-child relationship |
| database | Database connection |

---

## 🏷️ Custom Categories API

### List Categories

```http
GET /api/custom-categories?workspaceId={workspaceId}
```

**Response:**

```json
[
  {
    "id": "cat123",
    "workspaceId": "cmws456",
    "name": "Important",
    "color": "#ef4444",
    "shape": "circle",
    "nodeIds": "[\"page1\",\"page2\"]",
    "includeConnected": false,
    "createdAt": "2024-01-15T10:00:00Z"
  }
]
```

### Create Category

```http
POST /api/custom-categories
```

**Request Body:**

```json
{
  "workspaceId": "cmws456",
  "name": "Important",
  "color": "#ef4444",
  "shape": "circle",
  "nodeIds": ["page1", "page2"],
  "includeConnected": false
}
```

**Shape Options:**

| Shape | Description |
|-------|-------------|
| circle | Circular node |
| square | Square node |
| diamond | Diamond node |
| star | Star-shaped node |

### Update Category

```http
PUT /api/custom-categories
```

**Request Body:**

```json
{
  "id": "cat123",
  "name": "Very Important",
  "nodeIds": ["page1", "page2", "page3"]
}
```

### Delete Category

```http
DELETE /api/custom-categories?id={id}
```

---

## 💾 Saved Subgraphs API

### List Subgraphs

```http
GET /api/saved-subgraphs?workspaceId={workspaceId}
```

**Response:**

```json
[
  {
    "id": "sub123",
    "workspaceId": "cmws456",
    "name": "Research Notes",
    "color": "#3b82f6",
    "nodeIds": "[\"page1\",\"page2\",\"page3\"]",
    "createdAt": "2024-01-15T10:00:00Z"
  }
]
```

### Create Subgraph

```http
POST /api/saved-subgraphs
```

**Request Body:**

```json
{
  "workspaceId": "cmws456",
  "name": "Research Notes",
  "color": "#3b82f6",
  "nodeIds": ["page1", "page2", "page3"]
}
```

### Update Subgraph

```http
PUT /api/saved-subgraphs
```

**Request Body:**

```json
{
  "id": "sub123",
  "name": "Updated Name",
  "nodeIds": ["page1", "page2", "page3", "page4"]
}
```

### Delete Subgraph

```http
DELETE /api/saved-subgraphs?id={id}
```

---

## 📊 Database API

### List Databases

```http
GET /api/databases?workspaceId={workspaceId}
```

**Response:**

```json
[
  {
    "id": "db123",
    "pageId": "page1",
    "name": "Tasks",
    "description": "Task tracking",
    "properties": [
      {
        "id": "prop1",
        "name": "Status",
        "type": "select",
        "options": ["Todo", "In Progress", "Done"]
      },
      {
        "id": "prop2",
        "name": "Due Date",
        "type": "date"
      }
    ]
  }
]
```

### Create Database

```http
POST /api/databases
```

**Request Body:**

```json
{
  "pageId": "page1",
  "name": "Tasks",
  "description": "Task tracking",
  "properties": [
    {
      "name": "Status",
      "type": "select",
      "options": ["Todo", "In Progress", "Done"]
    }
  ]
}
```

### Update Database

```http
PUT /api/databases/{id}
```

### Delete Database

```http
DELETE /api/databases/{id}
```

---

## 📋 Database Entries API

### List Entries

```http
GET /api/database-entries?databaseId={databaseId}
```

**Response:**

```json
[
  {
    "id": "entry123",
    "databaseId": "db123",
    "pageId": "page1",
    "values": {
      "Status": "In Progress",
      "Due Date": "2024-02-01"
    }
  }
]
```

### Create Entry

```http
POST /api/database-entries
```

**Request Body:**

```json
{
  "databaseId": "db123",
  "pageId": "page1",
  "values": {
    "Status": "Todo",
    "Due Date": "2024-02-01"
  }
}
```

### Update Entry

```http
PUT /api/database-entries/{id}
```

### Delete Entry

```http
DELETE /api/database-entries/{id}
```

---

## 🔗 Page References API

Page references track embedded pages between each other.

### List Page References

```http
GET /api/page-references?sourcePageId={pageId}
```

### Create Page Reference

```http
POST /api/page-references
```

**Request Body:**

```json
{
  "sourcePageId": "page1",
  "targetPageId": "page2",
  "viewType": "card",
  "config": {}
}
```

### Delete Page Reference

```http
DELETE /api/page-references/{id}
```

---

## 📦 Object References API

Object references track blocks that are shared across pages.

### List Object References

```http
GET /api/object-references?objectId={blockId}
```

### Create Object Reference

```http
POST /api/object-references
```

**Request Body:**

```json
{
  "objectId": "block123",
  "pageId": "page1",
  "isForked": false
}
```

---

## 📁 Object Groups API

Object groups allow organizing blocks into visual groups.

### List Object Groups

```http
GET /api/object-groups?pageId={pageId}
```

### Create Object Group

```http
POST /api/object-groups
```

**Request Body:**

```json
{
  "pageId": "page1",
  "background": "#f0f0f0",
  "border": "1px solid #ccc",
  "padding": "16px"
}
```

---

## 🔤 Custom Fonts API

Manage custom fonts for workspaces.

### List Custom Fonts

```http
GET /api/custom-fonts?workspaceId={workspaceId}
```

### Create Custom Font

```http
POST /api/custom-fonts
```

**Request Body:**

```json
{
  "workspaceId": "cmws456",
  "name": "Custom Serif",
  "family": "CustomSerif",
  "url": "https://fonts.example.com/custom-serif.woff2",
  "weights": [400, 700]
}
```

---

## 🎨 Custom Media API

Manage custom media (emoji, stickers, gifs, etc.).

### List Custom Media

```http
GET /api/custom-media?workspaceId={workspaceId}
```

### Create Custom Media

```http
POST /api/custom-media
```

**Request Body:**

```json
{
  "workspaceId": "cmws456",
  "name": "Custom Sticker",
  "type": "sticker",
  "url": "https://media.example.com/sticker.png"
}
```

---

## 🖼️ Generate Image API

Generate images using AI.

### Generate Image

```http
POST /api/generate-image
```

**Request Body:**

```json
{
  "prompt": "A beautiful sunset over mountains",
  "width": 1024,
  "height": 768
}
```

**Response:**

```json
{
  "imageUrl": "data:image/png;base64,...",
  "width": 1024,
  "height": 768
}
```

---

## 🌱 Seed API

Initialize the database with seed data.

### Seed Database

```http
POST /api/seed
```

**Response:**

```json
{
  "message": "Database seeded successfully",
  "users": 1,
  "workspaces": 1,
  "pages": 5
}
```

---

## 📐 TypeScript Types

### Core Types

```typescript
// Page
interface Page {
  id: string;
  title: string;
  icon?: string;
  coverImage?: string;
  parentId?: string;
  workspaceId: string;
  creatorId?: string;
  type: 'page' | 'database' | 'folder';
  isArchived: boolean;
  isLocked: boolean;
  isFavorite: boolean;
  isPublished: boolean;
  order: number;
  theme?: string;
  backgroundType?: string;
  backgroundValue?: string;
  backgroundOpacity?: number;
  headerBackground?: boolean;
  fontFamily?: string;
  defaultViewType?: string;
  viewConfig?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Block
interface Block {
  id: string;
  pageId: string;
  type: BlockType;
  content: string;
  properties: string; // JSON string
  parentId?: string;
  order: number;
  isDeleted: boolean;
  isSharedObject?: boolean;
  forkedFromId?: string;
  createdAt: Date;
  updatedAt: Date;
}

type BlockType =
  | 'paragraph' | 'heading1' | 'heading2' | 'heading3'
  | 'bulletList' | 'numberedList' | 'todoList' | 'toggle'
  | 'quote' | 'code' | 'callout'
  | 'divider' | 'image' | 'video' | 'bookmark' | 'embed'
  | 'database' | 'table' | 'pageEmbed'
  | 'column' | 'columnList'
  | 'stickyNote' | 'dynamicChart' | 'group';

// Workspace
interface Workspace {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  ownerId: string;
  theme: 'light' | 'dark' | 'system';
  primaryColor?: string;
  backgroundType?: string;
  backgroundValue?: string;
  sidebarBackgroundType?: string;
  sidebarBackgroundValue?: string;
  sidebarBackgroundOpacity?: number;
  fontFamily?: string;
  fontSize?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Custom Category
interface CustomCategory {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  shape: 'circle' | 'square' | 'diamond' | 'star';
  nodeIds: string; // JSON array
  includeConnected: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Saved Subgraph
interface SavedSubgraph {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  nodeIds: string; // JSON array
  createdAt: Date;
  updatedAt: Date;
}

// Graph Node
interface GraphNode {
  id: string;
  label: string;
  type: 'page' | 'folder' | 'database';
  icon?: string;
  isFavorite?: boolean;
  linkCount?: number;
}

// Graph Edge
interface GraphEdge {
  source: string;
  target: string;
  type: 'reference' | 'child' | 'database';
}
```

### API Response Types

```typescript
// Paginated Response
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// Error Response
interface ErrorResponse {
  error: string;
  details?: string;
  code?: string;
}
```

---

## 🔧 Usage Examples

### Fetch all pages

```typescript
const response = await fetch('/api/pages?workspaceId=cmws456');
const pages = await response.json();
```

### Create a new page

```typescript
const response = await fetch('/api/pages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'My New Page',
    workspaceId: 'cmws456'
  })
});
const newPage = await response.json();
```

### Update a block

```typescript
const response = await fetch('/api/blocks/block123', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: 'Updated content'
  })
});
```

### Get graph data

```typescript
const response = await fetch('/api/graph?workspaceId=cmws456');
const { nodes, edges } = await response.json();
```

---

## 🚀 Best Practices

1. **Error Handling** - Always check response status
2. **Loading States** - Show loading indicators during requests
3. **Optimistic Updates** - Update UI immediately, rollback on error
4. **Caching** - Use TanStack Query for data caching
5. **Debouncing** - Debounce rapid updates (e.g., typing)

---

<div align="center">

**Questions? Open an issue on GitHub!**

</div>
