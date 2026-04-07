'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  FolderOpen,
  Folder,
  FileText,
  ChevronDown,
  ChevronRight,
  Search,
  Layers,
  Tag,
  Circle,
  Star,
  File,
  Database,
  Hash,
} from 'lucide-react';
import { useGraphStore, type GraphCategory, type CustomCategory } from '@/store/graphStore';
import { cn } from '@/lib/utils';

interface CategoryExplorerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPageSelect?: (pageId: string) => void;
}

// Category info for built-in categories
const BUILTIN_CATEGORIES: Record<GraphCategory, { label: string; icon: React.ReactNode; description: string }> = {
  pages: { label: 'All Pages', icon: <FileText className="h-4 w-4" />, description: 'All pages in workspace' },
  tags: { label: 'Tags', icon: <Tag className="h-4 w-4" />, description: 'Tag pages' },
  objects: { label: 'Objects', icon: <Circle className="h-4 w-4" />, description: 'Content blocks' },
};

// Page type icons
const getPageIcon = (type?: string, icon?: string | null) => {
  if (icon) return <span className="text-sm">{icon}</span>;
  
  switch (type) {
    case 'folder':
      return <Folder className="h-4 w-4 text-amber-500" />;
    case 'database':
      return <Database className="h-4 w-4 text-purple-500" />;
    case 'tag':
      return <Hash className="h-4 w-4 text-blue-500" />;
    default:
      return <File className="h-4 w-4 text-muted-foreground" />;
  }
};

export function CategoryExplorer({ open, onOpenChange, onPageSelect }: CategoryExplorerProps) {
  const {
    customCategories,
    nodes,
    enabledCategories,
    toggleCategory,
  } = useGraphStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['pages', ...customCategories.map(c => c.id)])
  );

  // Get all page nodes
  const pageNodes = useMemo(() => {
    return nodes.filter(n => n.type === 'page' || n.type === 'folder' || n.type === 'database');
  }, [nodes]);

  // Get pages for a custom category
  const getPagesForCategory = (category: CustomCategory) => {
    if (category.pages && category.pages.length > 0) {
      return category.pages;
    }
    // Fallback: find pages from nodes by pageIds
    return category.pageIds.map(pageId => {
      const node = pageNodes.find(n => n.id === pageId);
      return node ? { id: node.id, title: node.label, icon: node.icon, type: node.type } : null;
    }).filter(Boolean);
  };

  // Filter pages by search
  const filteredPageNodes = useMemo(() => {
    if (!searchQuery) return pageNodes;
    const query = searchQuery.toLowerCase();
    return pageNodes.filter(p => p.label.toLowerCase().includes(query));
  }, [pageNodes, searchQuery]);

  // Filter category pages by search
  const filterCategoryPages = (pages: Array<{ id: string; title: string; icon?: string; type?: string }>) => {
    if (!searchQuery) return pages;
    const query = searchQuery.toLowerCase();
    return pages.filter(p => p.title.toLowerCase().includes(query));
  };

  const toggleCategoryExpand = (categoryId: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handlePageClick = (pageId: string) => {
    onPageSelect?.(pageId);
    onOpenChange(false);
  };

  // Calculate uncategorized pages (pages not in any custom category)
  const categorizedPageIds = useMemo(() => {
    const ids = new Set<string>();
    customCategories.forEach(cat => cat.pageIds.forEach(id => ids.add(id)));
    return ids;
  }, [customCategories]);

  const uncategorizedPages = useMemo(() => {
    return filteredPageNodes.filter(p => !categorizedPageIds.has(p.id));
  }, [filteredPageNodes, categorizedPageIds]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Category Explorer
          </DialogTitle>
        </DialogHeader>

        {/* Search */}
        <div className="relative flex-shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search pages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Explorer Content */}
        <ScrollArea className="flex-1 -mx-6 px-6">
          <div className="space-y-1 py-2">
            {/* Custom Categories Section */}
            {customCategories.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  <Star className="h-3.5 w-3.5" />
                  Custom Categories
                </div>
                <div className="space-y-1">
                  {customCategories.map((category) => {
                    const isExpanded = expandedCategories.has(category.id);
                    const pages = filterCategoryPages(getPagesForCategory(category) as Array<{ id: string; title: string; icon?: string; type?: string }>);
                    const isEnabled = enabledCategories.includes(category.id as GraphCategory);

                    return (
                      <Collapsible
                        key={category.id}
                        open={isExpanded}
                        onOpenChange={() => toggleCategoryExpand(category.id)}
                      >
                        <div className="flex items-center gap-1 group">
                          <CollapsibleTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={cn(
                              "flex-1 justify-start gap-2 h-8",
                              isEnabled && "bg-primary/10"
                            )}
                            onClick={() => toggleCategoryExpand(category.id)}
                          >
                            {isExpanded ? (
                              <FolderOpen className="h-4 w-4" style={{ color: category.color }} />
                            ) : (
                              <Folder className="h-4 w-4" style={{ color: category.color }} />
                            )}
                            <span className="font-medium">{category.name}</span>
                            <Badge variant="secondary" className="ml-auto text-[10px] h-5">
                              {category.pageIds.length}
                            </Badge>
                          </Button>
                        </div>
                        <CollapsibleContent className="pl-8">
                          <div className="space-y-0.5 py-1">
                            {pages.length === 0 ? (
                              <div className="text-xs text-muted-foreground py-2 px-3 italic">
                                No pages in this category
                              </div>
                            ) : (
                              pages.map((page) => (
                                <Button
                                  key={page.id}
                                  variant="ghost"
                                  size="sm"
                                  className="w-full justify-start gap-2 h-7 text-sm"
                                  onClick={() => handlePageClick(page.id)}
                                >
                                  {getPageIcon(page.type, page.icon)}
                                  <span className="truncate">{page.title}</span>
                                </Button>
                              ))
                            )}
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    );
                  })}
                </div>
              </div>
            )}

            {/* All Pages Section */}
            <Collapsible
              open={expandedCategories.has('pages')}
              onOpenChange={() => toggleCategoryExpand('pages')}
            >
              <div className="flex items-center gap-1 group">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    {expandedCategories.has('pages') ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 justify-start gap-2 h-8"
                  onClick={() => toggleCategoryExpand('pages')}
                >
                  <FolderOpen className="h-4 w-4 text-blue-500" />
                  <span className="font-medium">All Pages</span>
                  <Badge variant="secondary" className="ml-auto text-[10px] h-5">
                    {filteredPageNodes.length}
                  </Badge>
                </Button>
              </div>
              <CollapsibleContent className="pl-8">
                <div className="space-y-0.5 py-1">
                  {filteredPageNodes.length === 0 ? (
                    <div className="text-xs text-muted-foreground py-2 px-3 italic">
                      No pages found
                    </div>
                  ) : (
                    filteredPageNodes.map((page) => {
                      const isCategorized = categorizedPageIds.has(page.id);
                      return (
                        <Button
                          key={page.id}
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start gap-2 h-7 text-sm group/item"
                          onClick={() => handlePageClick(page.id)}
                        >
                          {getPageIcon(page.type, page.icon)}
                          <span className="truncate flex-1 text-left">{page.label}</span>
                          {!isCategorized && (
                            <Badge 
                              variant="outline" 
                              className="text-[9px] h-4 px-1 opacity-0 group-hover/item:opacity-100 transition-opacity"
                            >
                              uncategorized
                            </Badge>
                          )}
                        </Button>
                      );
                    })
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Uncategorized Pages Section */}
            {uncategorizedPages.length > 0 && customCategories.length > 0 && (
              <Collapsible
                open={expandedCategories.has('uncategorized')}
                onOpenChange={() => toggleCategoryExpand('uncategorized')}
              >
                <div className="flex items-center gap-1 group mt-4">
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      {expandedCategories.has('uncategorized') ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  </CollapsibleTrigger>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 justify-start gap-2 h-8"
                    onClick={() => toggleCategoryExpand('uncategorized')}
                  >
                    <Folder className="h-4 w-4 text-gray-400" />
                    <span className="font-medium text-muted-foreground">Uncategorized</span>
                    <Badge variant="outline" className="ml-auto text-[10px] h-5">
                      {uncategorizedPages.length}
                    </Badge>
                  </Button>
                </div>
                <CollapsibleContent className="pl-8">
                  <div className="space-y-0.5 py-1">
                    {uncategorizedPages.map((page) => (
                      <Button
                        key={page.id}
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start gap-2 h-7 text-sm"
                        onClick={() => handlePageClick(page.id)}
                      >
                        {getPageIcon(page.type, page.icon)}
                        <span className="truncate">{page.label}</span>
                      </Button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Built-in Categories Section */}
            <div className="mt-6 pt-4 border-t">
              <div className="flex items-center gap-2 px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                <Layers className="h-3.5 w-3.5" />
                Graph Categories
              </div>
              <div className="space-y-0.5">
                {(Object.keys(BUILTIN_CATEGORIES) as GraphCategory[]).map((categoryId) => {
                  const info = BUILTIN_CATEGORIES[categoryId];
                  const isEnabled = enabledCategories.includes(categoryId);

                  return (
                    <Button
                      key={categoryId}
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "w-full justify-start gap-2 h-8",
                        isEnabled && "bg-primary/10"
                      )}
                      onClick={() => toggleCategory(categoryId)}
                    >
                      <span className={cn(!isEnabled && "text-muted-foreground")}>
                        {info.icon}
                      </span>
                      <span className={cn(!isEnabled && "text-muted-foreground")}>
                        {info.label}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {info.description}
                      </span>
                      {isEnabled && (
                        <Badge variant="default" className="text-[10px] h-5">Active</Badge>
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export default CategoryExplorer;
