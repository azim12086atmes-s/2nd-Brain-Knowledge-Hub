'use client';

import { create } from 'zustand';

// Types
export type BuiltInCategory = 'pages' | 'tags' | 'objects';

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string | null;
  type: 'custom' | 'tag';
  pageIds: string[];
  pageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryPage {
  id: string;
  title: string;
  icon: string | null;
  type: string;
  isArchived: boolean;
}

// Built-in category info (computed, not stored in DB)
export const BUILT_IN_CATEGORIES: Record<BuiltInCategory, { label: string; color: string; description: string }> = {
  pages: { label: 'Pages', color: '#6366f1', description: 'All pages (automatic)' },
  tags: { label: 'Tags', color: '#f59e0b', description: 'Tagged pages' },
  objects: { label: 'Objects', color: '#22c55e', description: 'Content blocks (automatic)' },
};

// Category type for union of built-in and custom
export type GraphCategory = BuiltInCategory | string; // Built-in or custom category ID

interface CategoryState {
  // Categories from database
  categories: Category[];
  
  // Enabled categories for visibility (IDs or built-in names)
  enabledCategories: GraphCategory[];
  
  // Loading state
  isLoading: boolean;
  error: string | null;
  
  // Current workspace
  workspaceId: string | null;

  // Actions
  setCategories: (categories: Category[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setWorkspaceId: (workspaceId: string | null) => void;
  
  // Fetch categories from API
  fetchCategories: (workspaceId: string) => Promise<void>;
  
  // Toggle category visibility
  toggleCategory: (categoryId: GraphCategory) => void;
  setEnabledCategories: (categories: GraphCategory[]) => void;
  
  // CRUD operations
  createCategory: (name: string, color?: string, icon?: string, pageIds?: string[]) => Promise<Category | null>;
  updateCategory: (id: string, data: { name?: string; color?: string; icon?: string; pageIds?: string[] }) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  
  // Page-category operations
  addPagesToCategory: (categoryId: string, pageIds: string[]) => Promise<boolean>;
  removePagesFromCategory: (categoryId: string, pageIds: string[]) => Promise<boolean>;
  
  // Helpers
  getCategoryById: (id: string) => Category | undefined;
  getCategoriesForPage: (pageId: string) => Category[];
  isCategoryEnabled: (categoryId: GraphCategory) => boolean;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  // Initial state
  categories: [],
  enabledCategories: ['pages'], // Pages shown by default
  isLoading: false,
  error: null,
  workspaceId: null,

  // Setters
  setCategories: (categories) => set({ categories }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setWorkspaceId: (workspaceId) => set({ workspaceId }),
  setEnabledCategories: (enabledCategories) => set({ enabledCategories }),

  // Fetch categories from API
  fetchCategories: async (workspaceId: string) => {
    try {
      set({ isLoading: true, error: null, workspaceId });
      
      const res = await fetch(`/api/categories?workspaceId=${workspaceId}`);
      
      if (!res.ok) {
        throw new Error('Failed to fetch categories');
      }
      
      const data = await res.json();
      
      // Transform dates
      const categories: Category[] = data.data.map((cat: Category) => ({
        ...cat,
        createdAt: new Date(cat.createdAt),
        updatedAt: new Date(cat.updatedAt),
      }));
      
      set({ categories, isLoading: false });
    } catch (error) {
      console.error('[CategoryStore] Error fetching categories:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch categories',
        isLoading: false,
      });
    }
  },

  // Toggle category visibility
  toggleCategory: (categoryId) => set((state) => {
    const enabled = state.enabledCategories.includes(categoryId);
    
    if (enabled) {
      return {
        enabledCategories: state.enabledCategories.filter((c) => c !== categoryId),
      };
    } else {
      return {
        enabledCategories: [...state.enabledCategories, categoryId],
      };
    }
  }),

  // Create category
  createCategory: async (name, color = '#6366f1', icon, pageIds) => {
    const state = get();
    const workspaceId = state.workspaceId;
    
    if (!workspaceId) {
      console.error('[CategoryStore] Cannot create category without workspaceId');
      return null;
    }
    
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          name,
          color,
          icon,
          pageIds,
        }),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to create category');
      }
      
      const data = await res.json();
      const newCategory: Category = {
        ...data.data,
        createdAt: new Date(data.data.createdAt),
        updatedAt: new Date(data.data.updatedAt),
      };
      
      set((state) => ({
        categories: [...state.categories, newCategory],
        // Auto-enable the new category
        enabledCategories: [...state.enabledCategories, newCategory.id],
      }));
      
      return newCategory;
    } catch (error) {
      console.error('[CategoryStore] Error creating category:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to create category' });
      return null;
    }
  },

  // Update category
  updateCategory: async (id, data) => {
    try {
      const res = await fetch('/api/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...data }),
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to update category');
      }
      
      const responseData = await res.json();
      const updatedCategory: Category = {
        ...responseData.data,
        createdAt: new Date(responseData.data.createdAt),
        updatedAt: new Date(responseData.data.updatedAt),
      };
      
      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === id ? updatedCategory : cat
        ),
      }));
      
      return true;
    } catch (error) {
      console.error('[CategoryStore] Error updating category:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to update category' });
      return false;
    }
  },

  // Delete category
  deleteCategory: async (id) => {
    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: 'DELETE',
      });
      
      if (!res.ok) {
        throw new Error('Failed to delete category');
      }
      
      set((state) => ({
        categories: state.categories.filter((cat) => cat.id !== id),
        enabledCategories: state.enabledCategories.filter((c) => c !== id),
      }));
      
      return true;
    } catch (error) {
      console.error('[CategoryStore] Error deleting category:', error);
      set({ error: error instanceof Error ? error.message : 'Failed to delete category' });
      return false;
    }
  },

  // Add pages to category
  addPagesToCategory: async (categoryId, pageIds) => {
    try {
      const res = await fetch('/api/categories/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categoryId, pageIds }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to add pages to category');
      }
      
      // Update local state
      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === categoryId
            ? {
                ...cat,
                pageIds: [...new Set([...cat.pageIds, ...pageIds])],
                pageCount: cat.pageIds.length + pageIds.length,
              }
            : cat
        ),
      }));
      
      return true;
    } catch (error) {
      console.error('[CategoryStore] Error adding pages to category:', error);
      return false;
    }
  },

  // Remove pages from category
  removePagesFromCategory: async (categoryId, pageIds) => {
    try {
      const res = await fetch(
        `/api/categories/pages?categoryId=${categoryId}&pageIds=${pageIds.join(',')}`,
        { method: 'DELETE' }
      );
      
      if (!res.ok) {
        throw new Error('Failed to remove pages from category');
      }
      
      // Update local state
      set((state) => ({
        categories: state.categories.map((cat) =>
          cat.id === categoryId
            ? {
                ...cat,
                pageIds: cat.pageIds.filter((id) => !pageIds.includes(id)),
                pageCount: Math.max(0, cat.pageIds.length - pageIds.length),
              }
            : cat
        ),
      }));
      
      return true;
    } catch (error) {
      console.error('[CategoryStore] Error removing pages from category:', error);
      return false;
    }
  },

  // Get category by ID
  getCategoryById: (id) => {
    return get().categories.find((cat) => cat.id === id);
  },

  // Get all categories a page belongs to
  getCategoriesForPage: (pageId) => {
    return get().categories.filter((cat) => cat.pageIds.includes(pageId));
  },

  // Check if category is enabled
  isCategoryEnabled: (categoryId) => {
    return get().enabledCategories.includes(categoryId);
  },
}));

export default useCategoryStore;
