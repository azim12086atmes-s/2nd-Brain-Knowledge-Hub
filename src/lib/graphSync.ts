/**
 * Graph Sync Service - Event-Driven Knowledge Graph Synchronization
 * 
 * This service maintains the GraphEdge table in sync with page/block changes.
 * It uses an event-driven approach where each CRUD operation triggers
 * incremental updates to the graph.
 * 
 * Wiki Link Format:
 * - Old (deprecated): [[page name]] - name-based, breaks on rename
 * - New (recommended): [[pageId|display text]] - ID-based, survives renames
 * 
 * Edge Types:
 * - embed: pageEmbed block with content.pageId
 * - wiki-link: [[pageId|text]] in block content
 * - parent: page parentId hierarchy
 */

import { db } from '@/lib/db';

// ============================================
// Types
// ============================================

export type EdgeSourceType = 'embed' | 'wiki-link' | 'parent';

export interface GraphEdgeData {
  workspaceId: string;
  sourcePageId: string;
  targetPageId: string;
  sourceType: EdgeSourceType;
  sourceBlockId?: string | null;
  displayText?: string | null;
}

export interface ParsedWikiLink {
  pageId: string;
  displayText: string;
}

// ============================================
// Wiki Link Parsing Utilities
// ============================================

/**
 * Wiki link regex that matches both formats:
 * - New (ID-based): [[pageId|display text]]
 * - Old (name-based): [[page name]] - for backward compatibility
 */
const WIKI_LINK_REGEX = /\[\[([^\]]+)\]\]/g;

/**
 * Parse a wiki link content (the part inside [[...]])
 * 
 * @param linkContent - The content inside [[...]]
 * @returns ParsedWikiLink if valid, null if invalid
 * 
 * Examples:
 * - "abc123|Meeting Notes" → { pageId: "abc123", displayText: "Meeting Notes" }
 * - "Meeting Notes" → { pageId: "", displayText: "Meeting Notes" } (old format)
 */
export function parseWikiLinkContent(linkContent: string): ParsedWikiLink | null {
  const trimmed = linkContent.trim();
  
  if (!trimmed) return null;
  
  // Check if it's ID-based format: [[id|text]]
  if (trimmed.includes('|')) {
    const pipeIndex = trimmed.indexOf('|');
    const possibleId = trimmed.substring(0, pipeIndex).trim();
    const displayText = trimmed.substring(pipeIndex + 1).trim();
    
    // Check if it looks like a cuid (25 char alphanumeric)
    if (possibleId.length === 25 && /^[a-z0-9]+$/.test(possibleId)) {
      return { pageId: possibleId, displayText: displayText || possibleId };
    }
  }
  
  // Old format: [[page name]] - returns empty pageId to indicate name-based
  return { pageId: '', displayText: trimmed };
}

/**
 * Create an ID-based wiki link
 * 
 * @param pageId - The target page ID
 * @param displayText - The text to display (defaults to page title)
 * @returns Wiki link string in format [[pageId|displayText]]
 */
export function createWikiLink(pageId: string, displayText?: string): string {
  const text = displayText || pageId;
  return `[[${pageId}|${text}]]`;
}

/**
 * Extract all wiki links from text content
 * 
 * @param text - Block text content
 * @returns Array of ParsedWikiLink objects
 */
export function extractWikiLinks(text: string): ParsedWikiLink[] {
  const links: ParsedWikiLink[] = [];
  let match;
  
  // Reset regex
  WIKI_LINK_REGEX.lastIndex = 0;
  
  while ((match = WIKI_LINK_REGEX.exec(text)) !== null) {
    const parsed = parseWikiLinkContent(match[1]);
    if (parsed) {
      links.push(parsed);
    }
  }
  
  return links;
}

/**
 * Check if a page ID is valid (exists in database)
 */
async function validatePageId(pageId: string): Promise<boolean> {
  if (!pageId || pageId.length !== 25 || !/^[a-z0-9]+$/.test(pageId)) {
    return false;
  }
  
  const page = await db.page.findUnique({
    where: { id: pageId },
    select: { id: true },
  });
  
  return !!page;
}

// ============================================
// Graph Sync Operations
// ============================================

/**
 * Sync graph edges for a page
 * This should be called when:
 * - A page is created (adds parent edge if has parentId)
 * - A page is updated (title, parentId changes)
 * - A page is deleted (removes all edges)
 * 
 * @param pageId - The page ID to sync
 * @param operation - 'create' | 'update' | 'delete'
 */
export async function syncPageEdges(
  pageId: string,
  operation: 'create' | 'update' | 'delete',
  data?: { workspaceId?: string; parentId?: string | null; title?: string }
): Promise<void> {
  console.log(`[GraphSync] Syncing page ${pageId} - operation: ${operation}`);
  
  if (operation === 'delete') {
    // Remove all edges where this page is source or target
    await db.graphEdge.deleteMany({
      where: {
        OR: [
          { sourcePageId: pageId },
          { targetPageId: pageId },
        ],
      },
    });
    console.log(`[GraphSync] Deleted all edges for page ${pageId}`);
    return;
  }
  
  // For create/update, we need to handle parent edge
  if (data?.parentId) {
    // Verify parent exists
    const parentExists = await validatePageId(data.parentId);
    if (parentExists) {
      // Upsert parent edge
      await db.graphEdge.upsert({
        where: {
          workspaceId_sourcePageId_targetPageId_sourceType: {
            workspaceId: data.workspaceId || '',
            sourcePageId: pageId,
            targetPageId: data.parentId,
            sourceType: 'parent',
          },
        },
        update: {
          updatedAt: new Date(),
        },
        create: {
          workspaceId: data.workspaceId || '',
          sourcePageId: pageId,
          targetPageId: data.parentId,
          sourceType: 'parent',
        },
      });
      console.log(`[GraphSync] Created/updated parent edge: ${pageId} → ${data.parentId}`);
    }
  } else {
    // Remove parent edge if no parentId
    await db.graphEdge.deleteMany({
      where: {
        sourcePageId: pageId,
        sourceType: 'parent',
      },
    });
  }
}

/**
 * Sync graph edges for a block
 * This should be called when:
 * - A block is created
 * - A block is updated (content or type changed)
 * - A block is deleted
 * 
 * @param blockId - The block ID to sync
 * @param operation - 'create' | 'update' | 'delete'
 */
export async function syncBlockEdges(
  blockId: string,
  operation: 'create' | 'update' | 'delete',
  data?: {
    pageId?: string;
    workspaceId?: string;
    type?: string;
    content?: string | Record<string, unknown>;
  }
): Promise<void> {
  console.log(`[GraphSync] Syncing block ${blockId} - operation: ${operation}`);
  
  if (operation === 'delete') {
    // Remove all edges from this block
    await db.graphEdge.deleteMany({
      where: { sourceBlockId: blockId },
    });
    console.log(`[GraphSync] Deleted all edges for block ${blockId}`);
    return;
  }
  
  // For create/update, we need to parse the block content
  if (!data?.pageId || !data?.workspaceId) {
    console.log(`[GraphSync] Missing pageId or workspaceId for block ${blockId}`);
    return;
  }
  
  const { pageId, workspaceId, type, content } = data;
  
  // Parse content
  let parsedContent: Record<string, unknown>;
  try {
    parsedContent = typeof content === 'string' ? JSON.parse(content) : content || {};
  } catch {
    parsedContent = {};
  }
  
  // Remove existing edges for this block (we'll recreate them)
  await db.graphEdge.deleteMany({
    where: { sourceBlockId: blockId },
  });
  
  // 1. Handle pageEmbed blocks
  if (type === 'pageEmbed' && parsedContent.pageId) {
    const targetPageId = parsedContent.pageId as string;
    const targetExists = await validatePageId(targetPageId);
    
    if (targetExists && targetPageId !== pageId) {
      await db.graphEdge.create({
        data: {
          workspaceId,
          sourcePageId: pageId,
          targetPageId,
          sourceType: 'embed',
          sourceBlockId: blockId,
        },
      });
      console.log(`[GraphSync] Created embed edge: ${pageId} → ${targetPageId}`);
    }
  }
  
  // 2. Handle wiki links in text content
  const text = parsedContent.text as string | undefined;
  if (text && typeof text === 'string') {
    const wikiLinks = extractWikiLinks(text);
    
    for (const link of wikiLinks) {
      // Only process ID-based wiki links
      if (link.pageId && link.pageId.length === 25) {
        const targetExists = await validatePageId(link.pageId);
        
        if (targetExists && link.pageId !== pageId) {
          await db.graphEdge.create({
            data: {
              workspaceId,
              sourcePageId: pageId,
              targetPageId: link.pageId,
              sourceType: 'wiki-link',
              sourceBlockId: blockId,
              displayText: link.displayText,
            },
          });
          console.log(`[GraphSync] Created wiki-link edge: ${pageId} → ${link.pageId}`);
        }
      } else {
        // Old name-based format - try to resolve by name
        // SQLite doesn't support mode: 'insensitive', so we use LOWER() for case-insensitive comparison
        const targetPage = await db.page.findFirst({
          where: {
            workspaceId,
            OR: [
              { title: link.displayText },
              { title: { equals: link.displayText.toLowerCase() } },
              { title: { equals: link.displayText.toUpperCase() } },
            ],
          },
          select: { id: true },
        });
        
        if (targetPage && targetPage.id !== pageId) {
          await db.graphEdge.create({
            data: {
              workspaceId,
              sourcePageId: pageId,
              targetPageId: targetPage.id,
              sourceType: 'wiki-link',
              sourceBlockId: blockId,
              displayText: link.displayText,
            },
          });
          console.log(`[GraphSync] Created wiki-link edge (resolved by name): ${pageId} → ${targetPage.id}`);
        }
      }
    }
  }
}

/**
 * Rebuild all graph edges for a workspace
 * Use this for initial sync or data repair
 * 
 * @param workspaceId - The workspace ID to rebuild
 */
export async function rebuildGraphForWorkspace(workspaceId: string): Promise<void> {
  console.log(`[GraphSync] Rebuilding graph for workspace ${workspaceId}`);
  
  // Clear existing edges
  await db.graphEdge.deleteMany({
    where: { workspaceId },
  });
  
  // Get all pages in workspace
  const pages = await db.page.findMany({
    where: { workspaceId, isArchived: false },
    include: {
      blocks: {
        where: { isDeleted: false },
      },
    },
  });
  
  console.log(`[GraphSync] Found ${pages.length} pages to process`);
  
  // Process each page
  for (const page of pages) {
    // Create parent edge
    if (page.parentId) {
      await db.graphEdge.create({
        data: {
          workspaceId,
          sourcePageId: page.id,
          targetPageId: page.parentId,
          sourceType: 'parent',
        },
      });
    }
    
    // Process blocks
    for (const block of page.blocks) {
      await syncBlockEdges(block.id, 'update', {
        pageId: page.id,
        workspaceId,
        type: block.type,
        content: block.content,
      });
    }
  }
  
  console.log(`[GraphSync] Graph rebuild complete for workspace ${workspaceId}`);
}

// ============================================
// Graph Query Functions (for external systems)
// ============================================

export interface GraphQueryResult {
  nodes: Array<{
    id: string;
    type: string;
    label: string;
    icon?: string | null;
    color?: string | null;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    type: string;
    displayText?: string | null;
  }>;
}

/**
 * Get the full graph for a workspace
 * 
 * @param workspaceId - The workspace ID
 * @returns GraphQueryResult with nodes and edges
 */
export async function getGraphForWorkspace(workspaceId: string): Promise<GraphQueryResult> {
  // Get all pages (nodes)
  const pages = await db.page.findMany({
    where: { workspaceId, isArchived: false },
    select: {
      id: true,
      title: true,
      type: true,
      icon: true,
      isFavorite: true,
    },
  });
  
  // Get all edges
  const edges = await db.graphEdge.findMany({
    where: { workspaceId },
  });
  
  // Create a set of valid page IDs for filtering
  const validPageIds = new Set(pages.map(p => p.id));
  
  // Filter edges to only include valid pages
  const validEdges = edges.filter(
    e => validPageIds.has(e.sourcePageId) && validPageIds.has(e.targetPageId)
  );
  
  return {
    nodes: pages.map(p => ({
      id: p.id,
      type: p.type,
      label: p.title || 'Untitled',
      icon: p.icon,
      color: p.isFavorite ? '#f59e0b' : null,
    })),
    edges: validEdges.map(e => ({
      id: e.id,
      source: e.sourcePageId,
      target: e.targetPageId,
      type: e.sourceType,
      displayText: e.displayText,
    })),
  };
}

/**
 * Get edges for a specific page
 * 
 * @param pageId - The page ID
 * @returns Array of connected edges
 */
export async function getEdgesForPage(pageId: string): Promise<{
  outgoing: Array<{ targetId: string; type: string; displayText?: string | null }>;
  incoming: Array<{ sourceId: string; type: string; displayText?: string | null }>;
}> {
  const edges = await db.graphEdge.findMany({
    where: {
      OR: [
        { sourcePageId: pageId },
        { targetPageId: pageId },
      ],
    },
  });
  
  return {
    outgoing: edges
      .filter(e => e.sourcePageId === pageId)
      .map(e => ({ targetId: e.targetPageId, type: e.sourceType, displayText: e.displayText })),
    incoming: edges
      .filter(e => e.targetPageId === pageId)
      .map(e => ({ sourceId: e.sourcePageId, type: e.sourceType, displayText: e.displayText })),
  };
}
