'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { MainContent } from '@/components/layout/MainContent';
import { BlockEditor } from '@/components/editor/BlockEditor';
import { DatabaseView } from '@/components/database/DatabaseView';
import { CoverHeader } from '@/components/page/CoverHeader';
import { QuickSwitcher } from '@/components/navigation/QuickSwitcher';
import { InteractiveKnowledgeGraph } from '@/components/graph/InteractiveKnowledgeGraph';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileDrawer } from '@/components/layout/MobileDrawer';
import { useWorkspaceStore, useEditorStore, useSidebarStore, useUserStore } from '@/store/editorStore';
import { useGraphStore, type KnowledgeGraphNode, type KnowledgeGraphEdge, type PageForGraph } from '@/store/graphStore';
import type { Page, Block, BlockType } from '@/types';
import { Toaster } from '@/components/ui/toaster';

// Module-level flag to prevent double initialization across remounts
let hasInitialized = false;

// Transform flat pages into tree structure with depth
function transformPagesToTree(pages: Page[], depth: number = 0): Page[] {
  const pageMap = new Map<string, Page>();
  const rootPages: Page[] = [];

  // First pass: create map and initialize children
  pages.forEach(page => {
    pageMap.set(page.id, { ...page, children: [] });
  });

  // Second pass: build tree
  pages.forEach(page => {
    const node = pageMap.get(page.id)!;
    if (page.parentId) {
      const parent = pageMap.get(page.parentId);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node);
      }
    } else {
      rootPages.push(node);
    }
  });

  return rootPages;
}

export default function AppPage() {
  const { workspace, pages, currentPage, setWorkspace, setPages, setCurrentPage, addPage, updatePage, removePage } = useWorkspaceStore();
  const { blocks, setBlocks, addBlock, updateBlock, removeBlock } = useEditorStore();
  const { setActivePageId } = useSidebarStore();
  const { setUser } = useUserStore();
  const { rebuildFromPages, nodes, edges, loadPersistedData, setWorkspaceId: setGraphWorkspaceId } = useGraphStore();
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [recentPageIds, setRecentPageIds] = useState<string[]>([]);
  const [favoritePageIds, setFavoritePageIds] = useState<string[]>([]);
  const [showKnowledgeGraph, setShowKnowledgeGraph] = useState(false);
  const [allPages, setAllPages] = useState<Page[]>([]);
  
  // Ref for cover image upload
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Function to refresh allPages from API (keeps both tree and graph in sync)
  const refreshAllPages = useCallback(async () => {
    console.log('[DEBUG] refreshAllPages called');
    console.trace('[DEBUG] refreshAllPages stack trace');
    if (!workspace) return;
    try {
      const res = await fetch(`/api/pages?workspaceId=${workspace.id}&includeChildren=true`);
      const data = await res.json();
      if (data.pages) {
        // Update the page tree (for sidebar)
        const transformedPages = transformPagesToTree(data.pages);
        setPages(transformedPages);
        
        // Update all pages (for knowledge graph)
        setAllPages(data.pages);
      }
    } catch (error) {
      console.error('Failed to refresh pages:', error);
    }
  }, [workspace, setPages]);

  // Initialize workspace data - run only once across all mounts
  useEffect(() => {
    // Check module-level flag to prevent double initialization
    if (hasInitialized) {
      console.log('[DEBUG] Already initialized (module flag), skipping');
      return;
    }
    hasInitialized = true;
    
    let isMounted = true;
    
    // DEBUG: Log when useEffect runs
    console.log('[DEBUG] useEffect running - initialization effect');
    console.trace('[DEBUG] Stack trace for useEffect run');
    
    const initializeWorkspace = async () => {
      try {
        console.log('[Init] Starting workspace initialization...');
        
        // Seed database if needed
        console.log('[Init] Calling seed API...');
        const seedRes = await fetch('/api/seed', { method: 'POST' });
        console.log('[Init] Seed response:', seedRes.status);
        
        if (!isMounted) return;

        // Fetch workspaces
        console.log('[Init] Fetching workspaces...');
        const workspaceRes = await fetch('/api/workspaces');
        console.log('[Init] Workspaces response:', workspaceRes.status);
        
        if (!isMounted) return;
        
        const workspaceData = await workspaceRes.json();
        console.log('[Init] Workspace data:', workspaceData);

        if (workspaceData.workspaces && workspaceData.workspaces.length > 0) {
          const ws = workspaceData.workspaces[0];
          setWorkspace(ws);
          
          // Set workspace ID for graph persistence
          setGraphWorkspaceId(ws.id);
          
          // Load persisted categories and subgraphs from database
          await loadPersistedData(ws.id);

          // Fetch pages for the workspace
          console.log('[Init] Fetching pages for workspace:', ws.id);
          const pagesRes = await fetch(`/api/pages?workspaceId=${ws.id}&includeChildren=true`);
          console.log('[Init] Pages response:', pagesRes.status);
          
          if (!isMounted) return;
          
          const pagesData = await pagesRes.json();
          console.log('[Init] Pages data:', pagesData);
          
          // Transform pages to tree structure
          const transformedPages = transformPagesToTree(pagesData.pages || []);
          setPages(transformedPages);
          
          // Store all pages for knowledge graph (flat list)
          setAllPages(pagesData.pages || []);

          // Set default user if available
          if (ws.members && ws.members.length > 0 && ws.members[0].user) {
            setUser(ws.members[0].user);
          }
        }

        console.log('[Init] Initialization complete!');
        if (isMounted) {
          setIsInitialized(true);
        }
      } catch (error) {
        console.error('[Init] Failed to initialize workspace:', error);
        if (isMounted) {
          setInitError(error instanceof Error ? error.message : 'Failed to initialize');
          setIsInitialized(true); // Still show UI with error
        }
      }
    };

    initializeWorkspace();
    
    return () => {
      isMounted = false;
    };
   
  }, []); // Empty deps - only run once on mount

  // Parse database data from API (handles JSON strings)
  const parseDatabaseData = (db: Record<string, unknown>) => ({
    ...db,
    properties: typeof db.properties === 'string' ? JSON.parse(db.properties) : db.properties,
    views: (db.views as Array<Record<string, unknown>>[])?.map((view: Record<string, unknown>) => ({
      ...view,
      filters: typeof view.filters === 'string' ? JSON.parse(view.filters as string) : view.filters,
      sorts: typeof view.sorts === 'string' ? JSON.parse(view.sorts as string) : view.sorts,
      visibleProperties: typeof view.visibleProperties === 'string' ? JSON.parse(view.visibleProperties as string) : view.visibleProperties,
    })),
    entries: (db.entries as Array<Record<string, unknown>>[])?.map((entry: Record<string, unknown>) => ({
      ...entry,
      properties: typeof entry.properties === 'string' ? JSON.parse(entry.properties as string) : entry.properties,
    })),
  });

  // Handle page selection
  const handleSelectPage = useCallback(
    async (pageId: string) => {
      try {
        const res = await fetch(`/api/pages/${pageId}`);
        const data = await res.json();

        if (data.page) {
          // Parse blocks content from JSON strings
          const parsedBlocks = (data.page.blocks || []).map((block: Record<string, unknown>) => ({
            ...block,
            content: typeof block.content === 'string' ? JSON.parse(block.content) : block.content,
            properties: typeof block.properties === 'string' ? JSON.parse(block.properties) : block.properties,
          }));

          // Parse database data
          const parsedDatabases = (data.page.databases || []).map(parseDatabaseData);

          const parsedPage = {
            ...data.page,
            blocks: parsedBlocks,
            databases: parsedDatabases,
          };

          setCurrentPage(parsedPage);
          setActivePageId(pageId);
          setBlocks(parsedBlocks);
          
          // Add to recent pages (keep last 10)
          setRecentPageIds(prev => {
            const filtered = prev.filter(id => id !== pageId);
            return [pageId, ...filtered].slice(0, 10);
          });
          
          // Update favorite status
          if (data.page.isFavorite) {
            setFavoritePageIds(prev => {
              if (!prev.includes(pageId)) {
                return [...prev, pageId];
              }
              return prev;
            });
          } else {
            setFavoritePageIds(prev => prev.filter(id => id !== pageId));
          }
        }
      } catch (error) {
        console.error('Failed to fetch page:', error);
      }
    },
    [setCurrentPage, setActivePageId, setBlocks]
  );

  // Handle create page
  const handleCreatePage = useCallback(
    async (parentId?: string, type?: string) => {
      if (!workspace) return;

      try {
        const res = await fetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'Untitled',
            workspaceId: workspace.id,
            creatorId: workspace.ownerId,
            parentId: parentId || null,
            type: type || 'page', // page, folder, database
          }),
        });

        const data = await res.json();

        if (data.page) {
          addPage(data.page);
          handleSelectPage(data.page.id);
          refreshAllPages(); // Refresh graph data when new page is created
        }
      } catch (error) {
        console.error('Failed to create page:', error);
      }
    },
    [workspace, addPage, handleSelectPage, refreshAllPages]
  );

  // Handle update page
  const handleUpdatePage = useCallback(
    async (pageId: string, updates: Partial<Page>) => {
      try {
        const res = await fetch(`/api/pages/${pageId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });

        const data = await res.json();

        if (data.page) {
          updatePage(pageId, updates);
          
          // Refresh graph if any property that affects the graph changed:
          // - title: affects node label and wiki link resolution
          // - type: affects node type (page/folder/database)
          // - icon: affects node icon
          // - isFavorite: affects node color
          const graphAffectingProps = ['title', 'type', 'icon', 'isFavorite'] as const;
          const affectsGraph = graphAffectingProps.some(prop => updates[prop] !== undefined);
          
          if (affectsGraph) {
            refreshAllPages();
          }
        }
      } catch (error) {
        console.error('Failed to update page:', error);
      }
    },
    [updatePage, refreshAllPages]
  );

  // Handle delete page
  const handleDeletePage = useCallback(
    async (pageId: string) => {
      try {
        await fetch(`/api/pages/${pageId}`, { method: 'DELETE' });
        removePage(pageId);

        if (currentPage?.id === pageId) {
          setCurrentPage(null);
          setBlocks([]);
        }
        
        refreshAllPages(); // Refresh graph data when page is deleted
      } catch (error) {
        console.error('Failed to delete page:', error);
      }
    },
    [removePage, currentPage, setCurrentPage, setBlocks, refreshAllPages]
  );

  // Helper function to reorder pages in a tree structure (optimistic update)
  const reorderPagesInTree = useCallback((
    pages: Page[],
    pageId: string,
    newParentId: string | null,
    newOrder: number
  ): Page[] => {
    // Deep clone pages
    const clonePages = (ps: Page[]): Page[] => ps.map(p => ({ ...p, children: p.children ? clonePages(p.children) : [] }));
    
    // Find the page to move and its current parent
    let pageToMove: Page | null = null;
    let oldParentId: string | null = null;
    
    const findPage = (ps: Page[], parentId: string | null): void => {
      for (const p of ps) {
        if (p.id === pageId) {
          pageToMove = p;
          oldParentId = parentId;
          return;
        }
        if (p.children) {
          findPage(p.children, p.id);
        }
      }
    };
    findPage(pages, null);
    
    if (!pageToMove) return pages;
    
    // Remove the page from its current location
    const removePage = (ps: Page[]): Page[] => {
      return ps
        .filter(p => p.id !== pageId)
        .map(p => ({ ...p, children: p.children ? removePage(p.children) : [] }));
    };
    
    // Insert the page at the new location
    const insertPage = (ps: Page[], targetParentId: string | null): Page[] => {
      if (targetParentId === newParentId) {
        // This is the target container - insert the page
        const updatedPage = { ...pageToMove!, parentId: newParentId, order: newOrder };
        
        if (newParentId === null) {
          // Inserting at root level
          const result = [...ps];
          result.splice(newOrder, 0, updatedPage);
          // Update order for all siblings
          return result.map((p, i) => ({ ...p, order: i }));
        } else {
          // Inserting inside a folder - update this folder's children
          return ps.map(p => {
            if (p.id === newParentId) {
              const children = [...(p.children || [])];
              children.splice(newOrder, 0, updatedPage);
              return { ...p, children: children.map((c, i) => ({ ...c, order: i })) };
            }
            return p;
          });
        }
      }
      return ps.map(p => ({ ...p, children: p.children ? insertPage(p.children, targetParentId) : [] }));
    };
    
    // First remove, then insert
    let result = clonePages(pages);
    result = removePage(result);
    result = insertPage(result, newParentId);
    
    // Re-index order at root level
    result = result.map((p, i) => ({ ...p, order: i }));
    
    return result;
  }, []);

  // Handle reorder page (drag and drop) - Optimistic update
  const handleReorderPage = useCallback(
    async (pageId: string, newParentId: string | null, newOrder: number) => {
      // Store previous state for rollback
      const previousPages = pages;
      
      // Optimistically update UI immediately
      const optimisticPages = reorderPagesInTree(pages, pageId, newParentId, newOrder);
      setPages(optimisticPages);
      
      // Sync with backend in background
      try {
        const res = await fetch('/api/pages/reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId,
            newParentId,
            newOrder,
            workspaceId: workspace?.id,
          }),
        });

        if (!res.ok) {
          throw new Error('Failed to reorder page');
        }
        
        // Update allPages for knowledge graph (don't need full refresh, just sync)
        const flattenedPages: Page[] = [];
        const flatten = (ps: Page[]) => {
          ps.forEach(p => {
            flattenedPages.push(p);
            if (p.children) flatten(p.children);
          });
        };
        flatten(optimisticPages);
        setAllPages(flattenedPages);
      } catch (error) {
        console.error('Failed to reorder page:', error);
        // Rollback on error
        setPages(previousPages);
      }
    },
    [workspace, pages, setPages, reorderPagesInTree]
  );

  // Handle database operations
  const handleAddDatabaseEntry = useCallback(async () => {
    if (!currentPage?.databases?.[0]) return;

    const database = currentPage.databases[0];
    try {
      const res = await fetch('/api/database-entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          databaseId: database.id,
          title: 'New Entry',
          properties: {},
        }),
      });

      if (res.ok) {
        // Refresh page to get updated entries
        handleSelectPage(currentPage.id);
      }
    } catch (error) {
      console.error('Failed to add database entry:', error);
    }
  }, [currentPage, handleSelectPage]);

  const handleUpdateDatabaseEntry = useCallback(
    async (entryId: string, updates: Partial<{ title: string; properties: Record<string, unknown> }>) => {
      try {
        await fetch(`/api/database-entries/${entryId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
      } catch (error) {
        console.error('Failed to update database entry:', error);
      }
    },
    []
  );

  const handleDeleteDatabaseEntry = useCallback(async (entryId: string) => {
    try {
      await fetch(`/api/database-entries/${entryId}`, { method: 'DELETE' });

      if (currentPage) {
        handleSelectPage(currentPage.id);
      }
    } catch (error) {
      console.error('Failed to delete database entry:', error);
    }
  }, [currentPage, handleSelectPage]);

  // Sync knowledge graph with pages - automatically updates when pages change
  useEffect(() => {
    console.log('[DEBUG] Knowledge graph sync effect running, allPages.length:', allPages.length);
    if (allPages.length > 0) {
      // Convert pages to the format expected by rebuildFromPages
      const pagesForGraph: PageForGraph[] = allPages.map((page) => ({
        id: page.id,
        title: page.title,
        type: page.type,
        icon: page.icon,
        isFavorite: page.isFavorite,
        blocks: page.blocks?.map((block) => ({
          id: block.id,
          type: block.type,
          content: block.content,
          pageId: page.id, // Critical: pass pageId so block nodes can be created with parent reference
        })),
      }));
      
      rebuildFromPages(pagesForGraph);
    }
   
  }, [allPages]); // rebuildFromPages is stable from zustand

  // Toggle knowledge graph
  const handleToggleKnowledgeGraph = useCallback(() => {
    setShowKnowledgeGraph((prev) => !prev);
  }, []);

  // Handle cover image upload
  const handleCoverUpload = useCallback(async (file: File) => {
    if (!currentPage || !file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      handleUpdatePage(currentPage.id, { coverImage: dataUrl });
    };
    reader.readAsDataURL(file);
  }, [currentPage, handleUpdatePage]);

  // Handle cover add from MobileHeader
  const handleAddCover = useCallback((method: 'upload' | 'url' | 'ai') => {
    if (method === 'upload') {
      coverInputRef.current?.click();
    }
    // For 'url' and 'ai', the CoverHeader component handles these via its icon dropdown
  }, []);

  // Handle cover remove
  const handleRemoveCover = useCallback(() => {
    if (currentPage) {
      handleUpdatePage(currentPage.id, { coverImage: null });
    }
  }, [currentPage, handleUpdatePage]);

  // Show loading state
  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (initError) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="flex flex-col items-center gap-4 text-center p-8">
          <div className="text-destructive text-4xl">⚠️</div>
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="text-muted-foreground max-w-md">{initError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen relative">
      {/* Mobile Drawer - Only visible on mobile */}
      <MobileDrawer
        workspace={workspace || undefined}
        pages={pages}
        activePageId={currentPage?.id || null}
        onPageSelect={handleSelectPage}
        onPageAdd={handleCreatePage}
        onPageDelete={handleDeletePage}
        onPageReorder={handleReorderPage}
        showKnowledgeGraph={showKnowledgeGraph}
        onToggleKnowledgeGraph={handleToggleKnowledgeGraph}
      />

      {/* Sidebar Background - Independent from page - Desktop only */}
      {workspace?.sidebarBackgroundValue && workspace.sidebarBackgroundType !== 'color' && (
        <div
          className="fixed top-0 left-0 bottom-0 z-0 bg-cover bg-center bg-no-repeat hidden md:block"
          style={{ 
            backgroundImage: workspace.sidebarBackgroundType === 'image' || workspace.sidebarBackgroundType === 'pattern' 
              ? `url(${workspace.sidebarBackgroundValue})` 
              : workspace.sidebarBackgroundValue,
            width: '260px',
            opacity: workspace.sidebarBackgroundOpacity || 0.95,
          }}
        />
      )}
      
      {/* Sidebar - Desktop only */}
      <div className="hidden md:flex">
        <Sidebar
          workspace={workspace || undefined}
          pages={pages}
          activePageId={currentPage?.id || null}
          onPageSelect={handleSelectPage}
          onPageAdd={handleCreatePage}
          onPageDelete={handleDeletePage}
          onPageReorder={handleReorderPage}
          showKnowledgeGraph={showKnowledgeGraph}
          onToggleKnowledgeGraph={handleToggleKnowledgeGraph}
        />
      </div>

      {/* Right Workspace Area */}
      {showKnowledgeGraph ? (
        /* Knowledge Graph - Full workspace area */
        <main className="flex-1 flex flex-col glass-bg overflow-hidden">
          {/* Mobile Header for Knowledge Graph */}
          <MobileHeader
            title="Knowledge Graph"
            icon="🕸️"
            className="md:hidden"
          />
          <InteractiveKnowledgeGraph
            nodes={nodes}
            edges={edges}
            onPageSelect={(pageId) => {
              handleSelectPage(pageId);
              setShowKnowledgeGraph(false);
            }}
            className="flex-1"
          />
        </main>
      ) : (
        /* Page Content */
        <MainContent page={currentPage}>
          {currentPage && (
            <>
              {/* Mobile Header - Only visible on mobile */}
              <MobileHeader
                title={currentPage.title}
                icon={currentPage.icon}
                isFavorite={currentPage.isFavorite}
                hasCover={!!currentPage.coverImage}
                onToggleFavorite={() => handleUpdatePage(currentPage.id, { isFavorite: !currentPage.isFavorite })}
                onDelete={() => handleDeletePage(currentPage.id)}
                onAddCover={handleAddCover}
                onRemoveCover={handleRemoveCover}
                className="md:hidden"
              />

              {/* Cover and Header - Notion style with icon overlapping */}
              <CoverHeader
                page={currentPage}
                onUpdatePage={handleUpdatePage}
              />

              {/* Block Editor or Database View - Responsive padding */}
              <div className="px-4 md:px-8 lg:px-16 pb-16">
                {currentPage.databases && currentPage.databases.length > 0 ? (
                  <DatabaseView
                    database={currentPage.databases[0]}
                    onAddEntry={handleAddDatabaseEntry}
                    onUpdateEntry={handleUpdateDatabaseEntry}
                    onDeleteEntry={handleDeleteDatabaseEntry}
                  />
                ) : (
                  <BlockEditor
                    pageId={currentPage.id}
                    initialBlocks={blocks}
                    workspaceId={workspace?.id}
                    onPageClick={handleSelectPage}
                    onBlocksSaved={refreshAllPages}
                  />
                )}
              </div>
            </>
          )}
        </MainContent>
      )}

      {/* Quick Switcher (Cmd+K) */}
      <QuickSwitcher
        pages={pages}
        recentPageIds={recentPageIds}
        favoritePageIds={favoritePageIds}
        onSelectPage={handleSelectPage}
        onCreatePage={() => handleCreatePage()}
      />

      {/* Hidden file input for cover upload */}
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleCoverUpload(file);
            e.target.value = ''; // Reset for future uploads
          }
        }}
      />

      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}
