import { create } from 'zustand';
import type { Page, Block, Database, Workspace, User } from '@/types';

// ============================================
// WORKSPACE STORE
// ============================================

interface WorkspaceState {
  workspace: Workspace | null;
  pages: Page[];
  currentPage: Page | null;
  isLoading: boolean;
  setWorkspace: (workspace: Workspace | null) => void;
  setPages: (pages: Page[]) => void;
  setCurrentPage: (page: Page | null) => void;
  addPage: (page: Page) => void;
  updatePage: (id: string, updates: Partial<Page>) => void;
  removePage: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  workspace: null,
  pages: [],
  currentPage: null,
  isLoading: true,
  setWorkspace: (workspace) => set({ workspace }),
  setPages: (pages) => set({ pages }),
  setCurrentPage: (page) => set({ currentPage: page }),
  addPage: (page) => set((state) => ({ pages: [...state.pages, page] })),
  updatePage: (id, updates) =>
    set((state) => ({
      pages: state.pages.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      currentPage:
        state.currentPage?.id === id
          ? { ...state.currentPage, ...updates }
          : state.currentPage,
    })),
  removePage: (id) =>
    set((state) => ({
      pages: state.pages.filter((p) => p.id !== id),
      currentPage: state.currentPage?.id === id ? null : state.currentPage,
    })),
  setLoading: (loading) => set({ isLoading: loading }),
}));

// ============================================
// EDITOR STORE
// ============================================

interface EditorState {
  blocks: Block[];
  selectedBlockId: string | null;
  hoveredBlockId: string | null;
  isDragging: boolean;
  draggedBlockId: string | null;
  slashCommandOpen: boolean;
  slashCommandPosition: { x: number; y: number } | null;
  slashCommandBlockId: string | null;
  focusedBlockId: string | null;

  // Actions
  setBlocks: (blocks: Block[]) => void;
  addBlock: (block: Block, afterId?: string) => void;
  updateBlock: (id: string, updates: Partial<Block>) => void;
  removeBlock: (id: string) => void;
  reorderBlocks: (startIndex: number, endIndex: number) => void;

  setSelectedBlockId: (id: string | null) => void;
  setHoveredBlockId: (id: string | null) => void;
  setIsDragging: (isDragging: boolean) => void;
  setDraggedBlockId: (id: string | null) => void;

  openSlashCommand: (position: { x: number; y: number }, blockId: string) => void;
  closeSlashCommand: () => void;
  setFocusedBlockId: (id: string | null) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  blocks: [],
  selectedBlockId: null,
  hoveredBlockId: null,
  isDragging: false,
  draggedBlockId: null,
  slashCommandOpen: false,
  slashCommandPosition: null,
  slashCommandBlockId: null,
  focusedBlockId: null,

  setBlocks: (blocks) => set({ blocks }),

  addBlock: (block, afterId) =>
    set((state) => {
      if (!afterId) {
        return { blocks: [...state.blocks, block] };
      }
      const index = state.blocks.findIndex((b) => b.id === afterId);
      if (index === -1) {
        return { blocks: [...state.blocks, block] };
      }
      const newBlocks = [...state.blocks];
      newBlocks.splice(index + 1, 0, block);
      return { blocks: newBlocks };
    }),

  updateBlock: (id, updates) =>
    set((state) => ({
      blocks: state.blocks.map((b) =>
        b.id === id ? { ...b, ...updates } : b
      ),
    })),

  removeBlock: (id) =>
    set((state) => ({
      blocks: state.blocks.filter((b) => b.id !== id),
    })),

  reorderBlocks: (startIndex, endIndex) =>
    set((state) => {
      const newBlocks = [...state.blocks];
      const [removed] = newBlocks.splice(startIndex, 1);
      newBlocks.splice(endIndex, 0, removed);
      // Update order property
      return {
        blocks: newBlocks.map((block, index) => ({
          ...block,
          order: index,
        })),
      };
    }),

  setSelectedBlockId: (id) => set({ selectedBlockId: id }),
  setHoveredBlockId: (id) => set({ hoveredBlockId: id }),
  setIsDragging: (isDragging) => set({ isDragging }),
  setDraggedBlockId: (id) => set({ draggedBlockId: id }),

  openSlashCommand: (position, blockId) =>
    set({
      slashCommandOpen: true,
      slashCommandPosition: position,
      slashCommandBlockId: blockId,
    }),

  closeSlashCommand: () =>
    set({
      slashCommandOpen: false,
      slashCommandPosition: null,
      slashCommandBlockId: null,
    }),

  setFocusedBlockId: (id) => set({ focusedBlockId: id }),
}));

// ============================================
// SIDEBAR STORE
// ============================================

interface SidebarState {
  isCollapsed: boolean;
  expandedPageIds: Set<string>;
  activePageId: string | null;
  searchQuery: string;

  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  togglePageExpanded: (pageId: string) => void;
  setActivePageId: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isCollapsed: false,
  expandedPageIds: new Set<string>(),
  activePageId: null,
  searchQuery: '',

  toggleCollapsed: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  setCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
  togglePageExpanded: (pageId) =>
    set((state) => {
      const newExpanded = new Set(state.expandedPageIds);
      if (newExpanded.has(pageId)) {
        newExpanded.delete(pageId);
      } else {
        newExpanded.add(pageId);
      }
      return { expandedPageIds: newExpanded };
    }),
  setActivePageId: (id) => set({ activePageId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));

// ============================================
// UI STORE
// ============================================

interface UIState {
  theme: 'light' | 'dark' | 'system';
  isCommandPaletteOpen: boolean;
  isSearchOpen: boolean;
  isDatabaseModalOpen: boolean;
  selectedDatabase: Database | null;

  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleCommandPalette: () => void;
  toggleSearch: () => void;
  openDatabaseModal: (database: Database | null) => void;
  closeDatabaseModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  isCommandPaletteOpen: false,
  isSearchOpen: false,
  isDatabaseModalOpen: false,
  selectedDatabase: null,

  setTheme: (theme) => set({ theme }),
  toggleCommandPalette: () =>
    set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),
  toggleSearch: () =>
    set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  openDatabaseModal: (database) =>
    set({ isDatabaseModalOpen: true, selectedDatabase: database }),
  closeDatabaseModal: () =>
    set({ isDatabaseModalOpen: false, selectedDatabase: null }),
}));

// ============================================
// USER STORE
// ============================================

interface UserState {
  user: User | null;
  setUser: (user: User | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));
