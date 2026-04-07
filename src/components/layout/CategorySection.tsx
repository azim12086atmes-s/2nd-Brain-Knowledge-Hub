"use client";

import * as React from "react";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCategoryStore, BUILT_IN_CATEGORIES, type Category } from "@/store/categoryStore";
import type { Page } from "@/types";

interface CategorySectionProps {
  pages: Page[];
  activePageId?: string | null;
  onPageSelect?: (pageId: string) => void;
  workspaceId?: string;
  className?: string;
}

export function CategorySection({
  pages,
  activePageId,
  onPageSelect,
  workspaceId,
  className,
}: CategorySectionProps) {
  const {
    categories,
    isLoading,
    fetchCategories,
    createCategory,
    deleteCategory,
  } = useCategoryStore();

  const [expandedCategories, setExpandedCategories] = React.useState<Set<string>>(new Set(['pages']));
  const [showCreateDialog, setShowCreateDialog] = React.useState(false);
  const [newCategoryName, setNewCategoryName] = React.useState("");
  const [newCategoryColor, setNewCategoryColor] = React.useState("#6366f1");

  // Fetch categories when workspace changes
  React.useEffect(() => {
    if (workspaceId) {
      fetchCategories(workspaceId);
    }
  }, [workspaceId, fetchCategories]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const handleCreateCategory = async () => {
    if (newCategoryName.trim()) {
      await createCategory(newCategoryName.trim(), newCategoryColor);
      setNewCategoryName("");
      setNewCategoryColor("#6366f1");
      setShowCreateDialog(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteCategory(categoryId);
  };

  // Get pages for a category
  const getPagesForCategory = (category: Category): Page[] => {
    return pages.filter((page) => category.pageIds.includes(page.id));
  };

  // Get pages for built-in categories
  const getPagesForBuiltInCategory = (type: 'pages' | 'tags' | 'objects'): Page[] => {
    switch (type) {
      case 'pages':
        return pages.filter((p) => p.type === 'page' || p.type === 'folder' || !p.type);
      case 'tags':
        return pages.filter((p) => p.type === 'tag');
      case 'objects':
        return []; // Objects are blocks, not pages
      default:
        return [];
    }
  };

  // Render a page item
  const renderPageItem = (page: Page) => (
    <Button
      key={page.id}
      variant={activePageId === page.id ? "secondary" : "ghost"}
      className="h-6 w-full justify-start gap-1.5 px-1.5 text-xs font-normal"
      onClick={() => onPageSelect?.(page.id)}
    >
      <span className="text-xs">{page.icon || "📄"}</span>
      <span className="truncate" title={page.title}>
        {page.title.length > 16 ? `${page.title.slice(0, 16)}...` : page.title}
      </span>
    </Button>
  );

  return (
    <div className={cn("py-1.5", className)}>
      {/* Section Header */}
      <div className="flex items-center justify-between px-1.5 py-0.5">
        <span className="text-[10px] font-medium text-muted-foreground">
          Categories
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-4 w-4 hover:bg-accent"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-2.5 w-2.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" sideOffset={10}>
            Create category
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Built-in Categories */}
      {Object.entries(BUILT_IN_CATEGORIES).map(([key, info]) => {
        if (key === 'objects') return null; // Don't show objects in page tree

        const categoryPages = getPagesForBuiltInCategory(key as 'pages' | 'tags' | 'objects');
        const isExpanded = expandedCategories.has(key);
        const pageCount = categoryPages.length;

        return (
          <Collapsible
            key={key}
            open={isExpanded}
            onOpenChange={() => toggleCategory(key)}
          >
            <CollapsibleTrigger className="flex items-center w-full px-1.5 py-0.5 rounded hover:bg-accent/50">
              {isExpanded ? (
                <ChevronDown className="h-2.5 w-2.5 text-muted-foreground mr-0.5" />
              ) : (
                <ChevronRight className="h-2.5 w-2.5 text-muted-foreground mr-0.5" />
              )}
              <div
                className="w-2.5 h-2.5 rounded-sm mr-1"
                style={{ backgroundColor: info.color }}
              />
              <span className="text-xs flex-1 text-left">{info.label}</span>
              <span className="text-[10px] text-muted-foreground">({pageCount})</span>
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-4">
              {categoryPages.length > 0 ? (
                <div className="space-y-0.5 py-0.5">
                  {categoryPages.map(renderPageItem)}
                </div>
              ) : (
                <div className="text-[10px] text-muted-foreground py-1 px-1.5">
                  No pages
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        );
      })}

      {/* Custom Categories */}
      {categories.length > 0 && (
        <div className="mt-1">
          {categories.map((category) => {
            const categoryPages = getPagesForCategory(category);
            const isExpanded = expandedCategories.has(category.id);
            const pageCount = categoryPages.length;

            return (
              <Collapsible
                key={category.id}
                open={isExpanded}
                onOpenChange={() => toggleCategory(category.id)}
              >
                <div className="flex items-center px-1.5 py-0.5 rounded hover:bg-accent/50 group">
                  <CollapsibleTrigger className="flex items-center flex-1">
                    {isExpanded ? (
                      <ChevronDown className="h-2.5 w-2.5 text-muted-foreground mr-0.5" />
                    ) : (
                      <ChevronRight className="h-2.5 w-2.5 text-muted-foreground mr-0.5" />
                    )}
                    <div
                      className="w-2.5 h-2.5 rounded-sm mr-1"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="text-xs flex-1 text-left">{category.name}</span>
                    <span className="text-[10px] text-muted-foreground mr-1">({pageCount})</span>
                  </CollapsibleTrigger>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                    onClick={(e) => handleDeleteCategory(category.id, e)}
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </Button>
                </div>
                <CollapsibleContent className="pl-4">
                  {categoryPages.length > 0 ? (
                    <div className="space-y-0.5 py-0.5">
                      {categoryPages.map(renderPageItem)}
                    </div>
                  ) : (
                    <div className="text-[10px] text-muted-foreground py-1 px-1.5">
                      No pages - add from Knowledge Graph
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
            );
          })}
        </div>
      )}

      {/* Create Category Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-sm">Create Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="w-10 h-8 p-1"
                />
                <Input
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="flex-1 h-8 text-sm"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreateCategory} disabled={!newCategoryName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CategorySection;
