'use client';

import { create } from 'zustand';

// Types
export type GraphCategory = 'pages' | 'tags' | 'objects';

export interface KnowledgeGraphNode {
  id: string;
  type: 'page' | 'folder' | 'database' | 'tag' | 'block';
  label: string;
  icon?: string;
  color?: string;
  description?: string;
  objectSubtype?: 'text' | 'image' | 'url' | 'video' | 'database';
  // For block nodes: which page contains this block
  parentPageId?: string;
  // For block nodes: the block type (paragraph, heading1, etc.)
  blockType?: string;
}

// Helper function to map block type to object subtype for display
function mapBlockTypeToSubtype(blockType: string): 'text' | 'image' | 'url' | 'video' | 'database' | undefined {
  switch (blockType) {
    case 'paragraph':
    case 'heading1':
    case 'heading2':
    case 'heading3':
    case 'bulletList':
    case 'numberedList':
    case 'todoList':
    case 'quote':
    case 'code':
    case 'callout':
      return 'text';
    case 'image':
      return 'image';
    case 'video':
      return 'video';
    case 'bookmark':
    case 'embed':
    case 'pageEmbed':
      return 'url';
    case 'database':
      return 'database';
    default:
      return undefined;
  }
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'link';  // Only 'link' type - actual page-to-page references
}

// Page type for rebuilding graph
export interface PageForGraph {
  id: string;
  title?: string;
  type?: string;
  icon?: string;
  isFavorite?: boolean;
  blocks?: Array<{
    id: string;
    type: string;
    content: string | Record<string, unknown>;
    pageId?: string; // Which page this block belongs to (for independent blocks)
  }>;
}

export interface CustomCategory {
  id: string;
  workspaceId: string;
  name: string;
  color: string;
  type: 'custom' | 'tag';
  pageIds: string[];
  pages?: Array<{
    id: string;
    title: string;
    icon?: string;
    type?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface SavedSubgraph {
  id: string;
  name: string;
  nodeIds: string[];
  color: string;
  createdAt: Date;
}

// Node type to category mapping
const nodeTypeToCategory: Record<string, GraphCategory> = {
  page: 'pages',
  folder: 'pages',
  database: 'pages', // Database pages now fall under 'pages' category
  tag: 'tags',
  block: 'objects',
};

// Multi-selection ring colors (stacked outward from center)
export const SELECTION_RING_COLORS: string[] = [
  '#22c55e', // Green - 1st selection
  '#ef4444', // Red - 2nd selection
  '#3b82f6', // Blue - 3rd selection
  '#f59e0b', // Amber - 4th selection
  '#8b5cf6', // Purple - 5th selection
  '#ec4899', // Pink - 6th selection
  '#06b6d4', // Cyan - 7th selection
  '#84cc16', // Lime - 8th selection
];

/**
 * Convert old wiki link syntax to new ID-based syntax
 * Old: [[page name]] → New: [[pageId|page name]]
 * 
 * @param text - Text containing wiki links
 * @param pageNameToId - Map of lowercase page names to page IDs
 * @returns Text with wiki links converted to ID-based syntax
 */
export function convertWikiLinksToIdBased(
  text: string,
  pageNameToId: Map<string, string>
): string {
  const wikiLinkRegex = /\[\[([^\]]+)\]\]/g;
  
  return text.replace(wikiLinkRegex, (match, linkContent) => {
    const trimmedContent = linkContent.trim();
    
    // Already ID-based? (contains | and first part is a valid ID pattern)
    if (trimmedContent.includes('|')) {
      const pipeIndex = trimmedContent.indexOf('|');
      const possibleId = trimmedContent.substring(0, pipeIndex).trim();
      // If it looks like a cuid (25 char alphanumeric), assume it's already converted
      if (possibleId.length === 25 && /^[a-z0-9]+$/.test(possibleId)) {
        return match; // Already ID-based
      }
    }
    
    // Try to resolve by name
    const pageName = trimmedContent.toLowerCase();
    const pageId = pageNameToId.get(pageName);
    
    if (pageId) {
      // Convert to ID-based syntax: [[pageId|original name]]
      return `[[${pageId}|${trimmedContent}]]`;
    }
    
    // Page not found, keep original
    return match;
  });
}

/**
 * Resolve a wiki link to get the target page ID
 * Handles both:
 * - New syntax: [[pageId|display text]] - resolves by ID
 * - Old syntax: [[page name]] - resolves by name
 * 
 * @param linkContent - The content inside [[...]]
 * @param pageNameToId - Map of lowercase page names to page IDs
 * @param pageIdSet - Set of all valid page IDs
 * @returns The target page ID if found, undefined otherwise
 */
export function resolveWikiLink(
  linkContent: string,
  pageNameToId: Map<string, string>,
  pageIdSet: Set<string>
): string | undefined {
  const trimmedContent = linkContent.trim();
  
  // Check if this is ID-based syntax: [[id|display text]]
  if (trimmedContent.includes('|')) {
    const pipeIndex = trimmedContent.indexOf('|');
    const possibleId = trimmedContent.substring(0, pipeIndex).trim();
    
    // Verify it's a valid page ID
    if (pageIdSet.has(possibleId)) {
      return possibleId;
    }
    
    // Not a valid ID, might be old syntax with | in the name
    // Fall back to name-based lookup
    const pageName = trimmedContent.toLowerCase();
    return pageNameToId.get(pageName);
  }
  
  // Old syntax: [[page name]] - resolve by name
  const pageName = trimmedContent.toLowerCase();
  return pageNameToId.get(pageName);
}

/**
 * Extract display text from a wiki link
 * [[id|display text]] → "display text"
 * [[page name]] → "page name"
 */
export function getWikiLinkDisplayText(linkContent: string): string {
  const trimmedContent = linkContent.trim();
  
  if (trimmedContent.includes('|')) {
    const pipeIndex = trimmedContent.indexOf('|');
    return trimmedContent.substring(pipeIndex + 1).trim();
  }
  
  return trimmedContent;
}

interface GraphState {
  // Graph data
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
  isLoading: boolean;
  error: string | null;

  // Current workspace ID for persistence
  workspaceId: string | null;

  // Category settings
  enabledCategories: GraphCategory[];
  
  // Custom categories
  customCategories: CustomCategory[];
  
  // Saved subgraphs
  savedSubgraphs: SavedSubgraph[];
  activeSubgraphIds: Set<string>;
  subgraphOperation: 'union' | 'intersection';

  // Category editing state
  editingCategoryId: string | null;
  selectedNodeIdsForCategory: Set<string>;

  // Selection state
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  
  // Multi-node selection with order tracking (for relationship mode visualization)
  multiSelectedNodes: string[]; // Ordered array of selected node IDs
  
  // Connected nodes for selection visualization
  connectedNodeIds: Set<string>;

  // Click tracking for preview/open behavior
  lastClickTime: Map<string, number>;
  previewNodeId: string | null;

  // Transparency controls
  selectedNodeOpacity: number;
  nonSelectedNodeOpacity: number;

  // Actions
  setNodes: (nodes: KnowledgeGraphNode[]) => void;
  setEdges: (edges: KnowledgeGraphEdge[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setWorkspaceId: (workspaceId: string | null) => void;
  
  // Fetch graph from API (new event-driven architecture)
  fetchFromAPI: (workspaceId: string) => Promise<void>;
  
  // Rebuild graph from pages data (legacy - kept for backward compatibility)
  rebuildFromPages: (pages: PageForGraph[]) => void;

  // Load persisted data (categories and subgraphs) from database
  loadPersistedData: (workspaceId: string) => Promise<void>;

  // Category actions
  toggleCategory: (category: GraphCategory) => void;
  
  // Custom category actions (now async for API persistence)
  createCustomCategory: (name: string, color: string, type?: 'custom' | 'tag') => Promise<string>;
  deleteCustomCategory: (id: string) => Promise<void>;
  saveCustomCategoryNodes: (categoryId: string, includeConnected: boolean) => Promise<void>;
  
  // Add/remove pages from category
  addPagesToCategory: (categoryId: string, pageIds: string[]) => Promise<void>;
  removePageFromCategory: (categoryId: string, pageId: string) => Promise<void>;
  
  // Category editing actions
  startEditingCategory: (categoryId: string) => void;
  stopEditingCategory: () => void;
  toggleNodeForCategory: (nodeId: string) => void;

  // Saved subgraph actions (now async for API persistence)
  createSavedSubgraph: (name: string, color: string) => Promise<void>;
  deleteSavedSubgraph: (id: string) => Promise<void>;
  toggleActiveSubgraph: (id: string) => void;
  setSubgraphOperation: (operation: 'union' | 'intersection') => void;

  // Node interactions
  selectNode: (nodeId: string | null) => void;
  hoverNode: (nodeId: string | null) => void;
  
  // Multi-selection interactions (for relationship mode visualization only)
  toggleMultiSelectNode: (nodeId: string) => void;
  clearMultiSelection: () => void;
  getSelectionColor: (nodeId: string) => string | null;
  getSelectionOrder: (nodeId: string) => number;
  getConnectedSelectedNodes: (nodeId: string) => string[]; // Returns IDs of selected nodes this node is connected to
  
  // Click tracking for preview/open
  handleNodeClick: (nodeId: string, isMultiSelect?: boolean) => 'preview' | 'open' | 'multi-select' | 'category-select';
  clearPreview: () => void;

  // Transparency controls
  setSelectedNodeOpacity: (opacity: number) => void;
  setNonSelectedNodeOpacity: (opacity: number) => void;

  // Computed
  getFilteredNodes: () => KnowledgeGraphNode[];
  isNodeInEnabledCategory: (nodeId: string) => boolean;
  getNodeOpacity: (node: KnowledgeGraphNode, isSelected: boolean) => number;
  getActiveNodeIds: () => Set<string>;
}

export const useGraphStore = create<GraphState>((set, get) => ({
  // Initial state
  nodes: [],
  edges: [],
  isLoading: false,
  error: null,
  workspaceId: null,

  // Category settings - Pages shown by default, objects/tags hidden
  enabledCategories: ['pages'],
  
  // Custom categories
  customCategories: [],
  
  // Saved subgraphs
  savedSubgraphs: [],
  activeSubgraphIds: new Set(),
  subgraphOperation: 'union',

  // Category editing state
  editingCategoryId: null,
  selectedNodeIdsForCategory: new Set<string>(),

  selectedNodeId: null,
  hoveredNodeId: null,
  connectedNodeIds: new Set<string>(),
  multiSelectedNodes: [],

  // Click tracking
  lastClickTime: new Map<string, number>(),
  previewNodeId: null,

  // Transparency controls
  selectedNodeOpacity: 1,
  nonSelectedNodeOpacity: 0.3,

  // Actions
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setWorkspaceId: (workspaceId) => set({ workspaceId }),
  
  // Rebuild graph from pages - this is the main sync function
  // Now includes block nodes as first-class citizens
  rebuildFromPages: (pages) => {
    const state = get();
    
    // Build nodes from pages
    const newNodes: KnowledgeGraphNode[] = pages.map((page) => ({
      id: page.id,
      type: page.type === 'folder' ? 'folder' : page.type === 'database' ? 'database' : 'page',
      label: page.title || 'Untitled',
      icon: page.icon,
      color: page.isFavorite ? '#f59e0b' : undefined,
    }));
    
    // Build block nodes and collect block data
    const blockIdSet = new Set<string>();
    const blockToPageMap = new Map<string, string>(); // blockId -> primary pageId
    
    for (const page of pages) {
      if (!page.blocks || page.blocks.length === 0) continue;
      
      for (const block of page.blocks) {
        // Skip if we've already added this block (it's referenced by multiple pages)
        if (blockIdSet.has(block.id)) continue;
        
        blockIdSet.add(block.id);
        if (block.pageId) {
          blockToPageMap.set(block.id, block.pageId);
        }
        
        // Parse block content for label
        let content;
        try {
          content = typeof block.content === 'string' 
            ? JSON.parse(block.content) 
            : block.content;
        } catch {
          content = {};
        }
        
        // Generate label from block content
        const text = content?.text || '';
        const label = text.length > 20 
          ? text.substring(0, 20) + '...' 
          : text || `${block.type} block`;
        
        // Create block node
        newNodes.push({
          id: block.id,
          type: 'block',
          label,
          parentPageId: block.pageId || undefined,
          blockType: block.type,
          objectSubtype: mapBlockTypeToSubtype(block.type),
        });
      }
    }
    
    // Build maps for edge resolution
    const pageNameToId = new Map<string, string>();
    const pageIdSet = new Set<string>();
    pages.forEach((page) => {
      if (page.title) {
        pageNameToId.set(page.title.toLowerCase(), page.id);
      }
      pageIdSet.add(page.id);
    });
    
    // Build edges from page content
    const newEdges: KnowledgeGraphEdge[] = [];
    const addedEdges = new Set<string>();

    for (const page of pages) {
      if (!page.blocks || page.blocks.length === 0) continue;

      for (const block of page.blocks) {
        // 0. Create "contains" edge: page -> block (shows parent-child relationship)
        if (block.pageId && blockIdSet.has(block.id)) {
          const containsEdgeId = `contains-${page.id}-${block.id}`;
          if (!addedEdges.has(containsEdgeId)) {
            newEdges.push({
              id: containsEdgeId,
              source: page.id,
              target: block.id,
              type: 'link',
            });
            addedEdges.add(containsEdgeId);
          }
        }

        // Parse block content
        let content;
        try {
          content = typeof block.content === 'string'
            ? JSON.parse(block.content)
            : block.content;
        } catch {
          continue;
        }

        // 1. Check for pageEmbed blocks - these have pageId directly
        if (block.type === 'pageEmbed' && content?.pageId) {
          const targetPageId = content.pageId;
          // Verify the target page exists
          if (pageIdSet.has(targetPageId) && targetPageId !== page.id) {
            const edgeId = `embed-${page.id}-${targetPageId}`;
            if (!addedEdges.has(edgeId)) {
              newEdges.push({
                id: edgeId,
                source: page.id,
                target: targetPageId,
                type: 'link',
              });
              addedEdges.add(edgeId);
            }
          }
        }
        
        // 2. Check for wiki links in text content
        // Supports two syntaxes:
        // - New: [[pageId|display text]] - ID-based (survives page renames)
        // - Old: [[page name]] - Name-based (backward compatible)
        const text = content?.text || '';
        if (text && typeof text === 'string') {
          const pageLinkRegex = /\[\[([^\]]+)\]\]/g;
          let match;
          pageLinkRegex.lastIndex = 0;
          
          while ((match = pageLinkRegex.exec(text)) !== null) {
            const linkContent = match[1].trim();
            let targetPageId: string | undefined;
            
            // Check if this is ID-based syntax: [[id|display text]]
            if (linkContent.includes('|')) {
              const pipeIndex = linkContent.indexOf('|');
              const possibleId = linkContent.substring(0, pipeIndex).trim();
              
              // Verify it's a valid page ID (exists in pageIdSet)
              if (pageIdSet.has(possibleId)) {
                targetPageId = possibleId;
              } else {
                // Not a valid ID, might be old syntax with | in the name
                // Fall back to name-based lookup
                const pageName = linkContent.toLowerCase();
                targetPageId = pageNameToId.get(pageName);
              }
            } else {
              // Old syntax: [[page name]] - resolve by name
              const linkedPageName = linkContent.toLowerCase();
              targetPageId = pageNameToId.get(linkedPageName);
            }
            
            // Create edge if target exists and is not self-reference
            if (targetPageId && targetPageId !== page.id) {
              const edgeId = `inline-${page.id}-${targetPageId}`;
              if (!addedEdges.has(edgeId)) {
                newEdges.push({
                  id: edgeId,
                  source: page.id,
                  target: targetPageId,
                  type: 'link',
                });
                addedEdges.add(edgeId);
              }
            }
          }
        }
      }
    }
    
    // Update connected nodes if there's a selected node
    let newConnectedNodeIds = state.connectedNodeIds;
    if (state.selectedNodeId) {
      newConnectedNodeIds = new Set<string>();
      newEdges.forEach((edge) => {
        if (edge.source === state.selectedNodeId) {
          newConnectedNodeIds.add(edge.target);
        }
        if (edge.target === state.selectedNodeId) {
          newConnectedNodeIds.add(edge.source);
        }
      });
    }
    
    console.log('[GraphStore] Rebuilt from pages:', pages.length, 'nodes,', newEdges.length, 'edges');
    
    set({ 
      nodes: newNodes, 
      edges: newEdges,
      connectedNodeIds: newConnectedNodeIds,
    });
  },

  // Fetch graph from API (event-driven architecture)
  // This fetches from the persistent GraphEdge database table
  fetchFromAPI: async (workspaceId: string) => {
    const state = get();
    
    try {
      set({ isLoading: true, error: null });
      
      const res = await fetch(`/api/graph?workspaceId=${workspaceId}`);
      
      if (!res.ok) {
        throw new Error('Failed to fetch graph');
      }
      
      const data = await res.json();
      
      // Convert API response to store format
      const newNodes: KnowledgeGraphNode[] = data.nodes.map((node: { id: string; type: string; label: string; icon?: string; color?: string }) => ({
        id: node.id,
        type: node.type as KnowledgeGraphNode['type'],
        label: node.label,
        icon: node.icon,
        color: node.color,
      }));
      
      const newEdges: KnowledgeGraphEdge[] = data.edges.map((edge: { id: string; source: string; target: string; type: string }) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: 'link' as const,
      }));
      
      // Update connected nodes if there's a selected node
      let newConnectedNodeIds = state.connectedNodeIds;
      if (state.selectedNodeId) {
        newConnectedNodeIds = new Set<string>();
        newEdges.forEach((edge) => {
          if (edge.source === state.selectedNodeId) {
            newConnectedNodeIds.add(edge.target);
          }
          if (edge.target === state.selectedNodeId) {
            newConnectedNodeIds.add(edge.source);
          }
        });
      }
      
      console.log('[GraphStore] Fetched from API:', newNodes.length, 'nodes,', newEdges.length, 'edges');
      
      set({ 
        nodes: newNodes, 
        edges: newEdges,
        connectedNodeIds: newConnectedNodeIds,
        isLoading: false,
      });
    } catch (error) {
      console.error('[GraphStore] Error fetching from API:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch graph',
        isLoading: false,
      });
    }
  },

  // Category actions
  toggleCategory: (category) => set((state) => {
    const enabled = state.enabledCategories.includes(category);
    let newEnabled: GraphCategory[];

    if (enabled) {
      newEnabled = state.enabledCategories.filter((c) => c !== category);
    } else {
      // No limit - allow unlimited categories
      newEnabled = [...state.enabledCategories, category];
    }

    return { enabledCategories: newEnabled };
  }),

  // Load persisted data from database
  loadPersistedData: async (workspaceId: string) => {
    try {
      set({ workspaceId, isLoading: true });
      
      // Load custom categories
      // Load categories from unified API
      const categoriesRes = await fetch(`/api/categories?workspaceId=${workspaceId}`);
      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        const categories = categoriesData.data.map((cat: { id: string; workspaceId: string; name: string; color: string; type: string; pageIds: string[]; pages?: Array<{ id: string; title: string; icon?: string; type?: string }>; createdAt: string; updatedAt: string }) => ({
          ...cat,
          type: cat.type as 'custom' | 'tag',
          createdAt: new Date(cat.createdAt),
          updatedAt: new Date(cat.updatedAt),
        }));
        set({ customCategories: categories });
      }
      
      // Load saved subgraphs
      const subgraphsRes = await fetch(`/api/saved-subgraphs?workspaceId=${workspaceId}`);
      if (subgraphsRes.ok) {
        const subgraphsData = await subgraphsRes.json();
        const subgraphs = subgraphsData.data.map((sg: { id: string; name: string; color: string; nodeIds: string[]; createdAt: string; updatedAt: string }) => ({
          ...sg,
          createdAt: new Date(sg.createdAt),
          updatedAt: new Date(sg.updatedAt),
        }));
        set({ savedSubgraphs: subgraphs });
      }
      
      set({ isLoading: false });
      console.log('[GraphStore] Loaded persisted data from database');
    } catch (error) {
      console.error('[GraphStore] Error loading persisted data:', error);
      set({ isLoading: false });
    }
  },

  // Custom category actions (now with API persistence)
  createCustomCategory: async (name, color, type: 'custom' | 'tag' = 'custom') => {
    const state = get();
    const workspaceId = state.workspaceId;
    
    if (!workspaceId) {
      console.error('[GraphStore] Cannot create category without workspaceId');
      return '';
    }
    
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          name,
          color,
          type,
          pageIds: [],
        }),
      });
      
      if (!res.ok) throw new Error('Failed to create category');
      
      const data = await res.json();
      const category = data.data;
      
      const customCategory: CustomCategory = {
        id: category.id,
        workspaceId: category.workspaceId,
        name: category.name,
        color: category.color,
        type: category.type as 'custom' | 'tag',
        pageIds: category.pageIds || [],
        pages: category.pages || [],
        createdAt: new Date(category.createdAt),
        updatedAt: new Date(category.updatedAt),
      };
      
      set((state) => ({
        customCategories: [...state.customCategories, customCategory],
        // Auto-enable the new category
        enabledCategories: [...state.enabledCategories, category.id as GraphCategory],
      }));
      
      return category.id;
    } catch (error) {
      console.error('[GraphStore] Error creating category:', error);
      return '';
    }
  },

  deleteCustomCategory: async (id) => {
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete category');
      
      set((state) => ({
        customCategories: state.customCategories.filter((cat) => cat.id !== id),
        enabledCategories: state.enabledCategories.filter((c) => c !== id) as GraphCategory[],
      }));
    } catch (error) {
      console.error('[GraphStore] Error deleting category:', error);
    }
  },

  saveCustomCategoryNodes: async (categoryId, _includeConnected) => {
    const state = get();
    const selectedNodeIds = Array.from(state.selectedNodeIdsForCategory);

    try {
      // Use PUT to replace all pages in category (allows deselecting)
      const res = await fetch(`/api/categories/${categoryId}/pages`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageIds: selectedNodeIds,
        }),
      });

      if (!res.ok) throw new Error('Failed to update category pages');

      const data = await res.json();

      set((state) => ({
        customCategories: state.customCategories.map((cat) =>
          cat.id === categoryId
            ? { ...cat, pageIds: data.data.pageIds, pages: data.data.pages, updatedAt: new Date() }
            : cat
        ),
        editingCategoryId: null,
        selectedNodeIdsForCategory: new Set<string>(),
      }));
    } catch (error) {
      console.error('[GraphStore] Error saving category pages:', error);
    }
  },

  addPagesToCategory: async (categoryId, pageIds) => {
    try {
      const res = await fetch(`/api/categories/${categoryId}/pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pageIds }),
      });
      
      if (!res.ok) throw new Error('Failed to add pages to category');
      
      const data = await res.json();
      
      set((state) => ({
        customCategories: state.customCategories.map((cat) =>
          cat.id === categoryId
            ? { ...cat, pageIds: data.data.pageIds, pages: data.data.pages, updatedAt: new Date() }
            : cat
        ),
      }));
    } catch (error) {
      console.error('[GraphStore] Error adding pages to category:', error);
    }
  },

  removePageFromCategory: async (categoryId, pageId) => {
    try {
      const res = await fetch(`/api/categories/${categoryId}/pages?pageId=${pageId}`, {
        method: 'DELETE',
      });
      
      if (!res.ok) throw new Error('Failed to remove page from category');
      
      const data = await res.json();
      
      set((state) => ({
        customCategories: state.customCategories.map((cat) =>
          cat.id === categoryId
            ? { ...cat, pageIds: data.data.pageIds, pages: data.data.pages, updatedAt: new Date() }
            : cat
        ),
      }));
    } catch (error) {
      console.error('[GraphStore] Error removing page from category:', error);
    }
  },

  startEditingCategory: (categoryId) => {
    // Pre-populate with existing pageIds from the category
    const category = get().customCategories.find((cat) => cat.id === categoryId);
    const existingPageIds = category?.pageIds || [];
    set({
      editingCategoryId: categoryId,
      selectedNodeIdsForCategory: new Set<string>(existingPageIds),
    });
  },

  stopEditingCategory: () => set({
    editingCategoryId: null,
    selectedNodeIdsForCategory: new Set<string>(),
  }),

  toggleNodeForCategory: (nodeId) => set((state) => {
    const newSelected = new Set(state.selectedNodeIdsForCategory);
    if (newSelected.has(nodeId)) {
      newSelected.delete(nodeId);
    } else {
      newSelected.add(nodeId);
    }
    return { selectedNodeIdsForCategory: newSelected };
  }),

  // Saved subgraph actions (now with API persistence)
  createSavedSubgraph: async (name, color) => {
    const state = get();
    const workspaceId = state.workspaceId;
    
    if (!workspaceId) {
      console.error('[GraphStore] Cannot create subgraph without workspaceId');
      return;
    }
    
    const nodeIds = state.selectedNodeId 
      ? [state.selectedNodeId, ...Array.from(state.connectedNodeIds)]
      : Array.from(state.selectedNodeIdsForCategory);
    
    try {
      const res = await fetch('/api/saved-subgraphs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          name,
          color,
          nodeIds,
        }),
      });
      
      if (!res.ok) throw new Error('Failed to create subgraph');
      
      const data = await res.json();
      const subgraph: SavedSubgraph = {
        id: data.data.id,
        name: data.data.name,
        nodeIds: data.data.nodeIds,
        color: data.data.color,
        createdAt: new Date(data.data.createdAt),
      };
      
      set((s) => ({
        savedSubgraphs: [...s.savedSubgraphs, subgraph],
      }));
    } catch (error) {
      console.error('[GraphStore] Error creating subgraph:', error);
    }
  },

  deleteSavedSubgraph: async (id) => {
    try {
      const res = await fetch(`/api/saved-subgraphs?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete subgraph');
      
      set((state) => ({
        savedSubgraphs: state.savedSubgraphs.filter((s) => s.id !== id),
        activeSubgraphIds: new Set([...state.activeSubgraphIds].filter((i) => i !== id)),
      }));
    } catch (error) {
      console.error('[GraphStore] Error deleting subgraph:', error);
    }
  },

  toggleActiveSubgraph: (id) => set((state) => {
    const newActive = new Set(state.activeSubgraphIds);
    if (newActive.has(id)) {
      newActive.delete(id);
    } else {
      newActive.add(id);
    }
    return { activeSubgraphIds: newActive };
  }),

  setSubgraphOperation: (subgraphOperation) => set({ subgraphOperation }),

  selectNode: (nodeId) => {
    const state = get();
    
    // If editing a category, toggle node selection
    if (state.editingCategoryId && nodeId) {
      state.toggleNodeForCategory(nodeId);
      return;
    }
    
    // Update connected nodes when selecting
    const connectedNodeIds = new Set<string>();
    if (nodeId) {
      state.edges.forEach((edge) => {
        if (edge.source === nodeId) {
          connectedNodeIds.add(edge.target);
        }
        if (edge.target === nodeId) {
          connectedNodeIds.add(edge.source);
        }
      });
    }
    set({ selectedNodeId: nodeId, connectedNodeIds, previewNodeId: null });
  },

  hoverNode: (hoveredNodeId) => set({ hoveredNodeId }),

  // Multi-selection interactions (for relationship mode visualization ONLY)
  toggleMultiSelectNode: (nodeId) => set((state) => {
    const currentIndex = state.multiSelectedNodes.indexOf(nodeId);
    let newSelection: string[];
    
    if (currentIndex >= 0) {
      // Remove from selection
      newSelection = state.multiSelectedNodes.filter((id) => id !== nodeId);
    } else {
      // Add to selection
      newSelection = [...state.multiSelectedNodes, nodeId];
    }
    
    // Update connected nodes based on all selected nodes
    const connectedNodeIds = new Set<string>();
    newSelection.forEach((selectedId) => {
      state.edges.forEach((edge) => {
        if (edge.source === selectedId) {
          connectedNodeIds.add(edge.target);
        }
        if (edge.target === selectedId) {
          connectedNodeIds.add(edge.source);
        }
      });
    });
    
    return { 
      multiSelectedNodes: newSelection,
      selectedNodeId: newSelection.length > 0 ? newSelection[newSelection.length - 1] : null,
      connectedNodeIds,
    };
  }),

  clearMultiSelection: () => set({ 
    multiSelectedNodes: [],
    selectedNodeId: null,
    connectedNodeIds: new Set<string>(),
  }),

  getSelectionColor: (nodeId) => {
    const state = get();
    const index = state.multiSelectedNodes.indexOf(nodeId);
    if (index < 0) return null;
    return SELECTION_RING_COLORS[index % SELECTION_RING_COLORS.length];
  },

  getSelectionOrder: (nodeId) => {
    const state = get();
    return state.multiSelectedNodes.indexOf(nodeId);
  },

  getConnectedSelectedNodes: (nodeId) => {
    const state = get();
    const connectedSelected: string[] = [];
    
    // For each selected node, check if this node is connected to it
    state.multiSelectedNodes.forEach((selectedId) => {
      const isConnected = state.edges.some(
        (edge) => (edge.source === selectedId && edge.target === nodeId) ||
                   (edge.target === selectedId && edge.source === nodeId)
      );
      if (isConnected) {
        connectedSelected.push(selectedId);
      }
    });
    
    return connectedSelected;
  },

  // Click tracking for preview/open behavior
  // First click = preview, second click within 500ms = open
  // With Ctrl/Cmd = multi-select toggle (for relationship mode visualization)
  // When editing category = toggle node for category
  handleNodeClick: (nodeId, isMultiSelect = false) => {
    const state = get();

    // If editing a category, toggle node selection for category
    if (state.editingCategoryId) {
      state.toggleNodeForCategory(nodeId);
      return 'category-select';
    }

    // Multi-select mode (Ctrl/Cmd + click) - for relationship mode visualization
    if (isMultiSelect) {
      state.toggleMultiSelectNode(nodeId);
      return 'multi-select';
    }

    const now = Date.now();
    const lastClick = state.lastClickTime.get(nodeId) || 0;
    const timeDiff = now - lastClick;

    // If clicked within 500ms, it's a "second click" = open
    if (timeDiff < 500) {
      const newLastClickTime = new Map(state.lastClickTime);
      newLastClickTime.set(nodeId, 0);
      set({
        lastClickTime: newLastClickTime,
        previewNodeId: null,
      });
      return 'open';
    }

    // First click = preview
    const newLastClickTime = new Map(state.lastClickTime);
    newLastClickTime.set(nodeId, now);

    // Also select the node and get connected nodes
    const connectedNodeIds = new Set<string>();
    state.edges.forEach((edge) => {
      if (edge.source === nodeId) {
        connectedNodeIds.add(edge.target);
      }
      if (edge.target === nodeId) {
        connectedNodeIds.add(edge.source);
      }
    });

    set({
      lastClickTime: newLastClickTime,
      previewNodeId: nodeId,
      selectedNodeId: nodeId,
      connectedNodeIds,
      // Clear multi-selection when single-clicking a node
      multiSelectedNodes: [],
    });

    return 'preview';
  },

  clearPreview: () => set({ previewNodeId: null }),

  // Transparency controls
  setSelectedNodeOpacity: (selectedNodeOpacity) => set({ selectedNodeOpacity }),
  setNonSelectedNodeOpacity: (nonSelectedNodeOpacity) => set({ nonSelectedNodeOpacity }),

  // Computed getters
  getFilteredNodes: () => {
    const state = get();
    // Always return ALL nodes - we control visibility via opacity, not filtering
    return state.nodes;
  },

  // Check if a node belongs to an enabled category
  isNodeInEnabledCategory: (nodeId: string) => {
    const state = get();
    const node = state.nodes.find(n => n.id === nodeId);
    if (!node) return false;
    
    // Check built-in categories
    const nodeCategory = nodeTypeToCategory[node.type] || 'pages';
    if (state.enabledCategories.includes(nodeCategory)) {
      return true;
    }
    
    // Check custom categories
    for (const customCat of state.customCategories) {
      if (state.enabledCategories.includes(customCat.id as GraphCategory)) {
        if (customCat.pageIds.includes(nodeId)) {
          return true;
        }
      }
    }
    
    return false;
  },

  getNodeOpacity: (node, isSelected) => {
    const state = get();
    
    // Check if node is individually selected (clicked)
    if (isSelected) {
      return state.selectedNodeOpacity;
    }
    
    // Check if node is in active subgraph
    const isInActiveSubgraph = state.getActiveNodeIds().has(node.id);
    if (isInActiveSubgraph) {
      return state.selectedNodeOpacity;
    }
    
    // Check if node belongs to an enabled category
    const isInEnabledCategory = state.isNodeInEnabledCategory(node.id);
    if (isInEnabledCategory) {
      return state.selectedNodeOpacity;
    }
    
    // Node is not in any enabled category - use non-selected opacity
    return state.nonSelectedNodeOpacity;
  },

  getActiveNodeIds: () => {
    const state = get();
    const activeIds = new Set<string>();

    if (state.activeSubgraphIds.size === 0) {
      return activeIds;
    }

    const activeSubgraphs = state.savedSubgraphs.filter((s) =>
      state.activeSubgraphIds.has(s.id)
    );

    if (state.subgraphOperation === 'union') {
      activeSubgraphs.forEach((subgraph) => {
        subgraph.nodeIds.forEach((id) => activeIds.add(id));
      });
    } else {
      // Intersection
      if (activeSubgraphs.length > 0) {
        const firstNodeIds = new Set(activeSubgraphs[0].nodeIds);
        firstNodeIds.forEach((id) => {
          if (activeSubgraphs.every((s) => s.nodeIds.includes(id))) {
            activeIds.add(id);
          }
        });
      }
    }

    return activeIds;
  },
}));

export default useGraphStore;
