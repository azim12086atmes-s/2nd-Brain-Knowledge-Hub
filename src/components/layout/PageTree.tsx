"use client";

import * as React from "react";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  MoreHorizontal,
  GripVertical,
  FileText,
  Folder,
  FolderOpen,
  FolderPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Page, PageType } from "@/types";

interface PageTreeProps {
  pages: Page[];
  activePageId?: string | null;
  expandedIds?: Set<string>;
  onToggleExpand?: (pageId: string) => void;
  onPageSelect?: (pageId: string) => void;
  onPageAdd?: (parentId?: string, type?: PageType) => void;
  onPageDelete?: (pageId: string) => void;
  onPageReorder?: (pageId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  depth?: number;
  className?: string;
}

interface PageItemProps {
  page: Page;
  activePageId?: string | null;
  expandedIds?: Set<string>;
  onToggleExpand?: (pageId: string) => void;
  onPageSelect?: (pageId: string) => void;
  onPageAdd?: (parentId?: string, type?: PageType) => void;
  onPageDelete?: (pageId: string) => void;
  onPageReorder?: (pageId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  siblingPages?: Page[]; // For calculating drop position
  depth?: number;
  className?: string;
}

function PageItem({
  page,
  activePageId,
  expandedIds = new Set(),
  onToggleExpand,
  onPageSelect,
  onPageAdd,
  onPageDelete,
  onPageReorder,
  siblingPages = [],
  depth = 0,
  className,
}: PageItemProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isDragOver, setIsDragOver] = React.useState(false);
  const [dropPosition, setDropPosition] = React.useState<'before' | 'after' | 'inside' | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isReordering, setIsReordering] = React.useState(false);
  const isExpanded = expandedIds.has(page.id);
  const hasChildren = page.children && page.children.length > 0;
  const isActive = activePageId === page.id;
  const isFolder = page.type === 'folder';

  const handleClick = () => {
    onPageSelect?.(page.id);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleExpand?.(page.id);
  };

  const handleAddSubpage = (e: React.MouseEvent, type: PageType = 'page') => {
    e.stopPropagation();
    onToggleExpand?.(page.id);
    onPageAdd?.(page.id, type);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    onPageDelete?.(page.id);
    setShowDeleteDialog(false);
  };

  // Drag handlers - Actual reordering
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("application/x-page-id", page.id);
    e.dataTransfer.setData("text/plain", page.id); // Fallback
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    
    // Calculate drop position based on Y coordinate
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;
    
    if (isFolder && y > height * 0.25 && y < height * 0.75) {
      setDropPosition('inside');
    } else if (y < height * 0.5) {
      setDropPosition('before');
    } else {
      setDropPosition('after');
    }
    
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only clear if leaving the element entirely
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX >= rect.right || 
        e.clientY < rect.top || e.clientY >= rect.bottom) {
      setIsDragOver(false);
      setDropPosition(null);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setDropPosition(null);

    // Get the dragged page ID
    const draggedPageId = e.dataTransfer.getData("application/x-page-id") || 
                          e.dataTransfer.getData("text/plain");
    
    if (!draggedPageId || draggedPageId === page.id) {
      return; // Can't drop on itself
    }

    // Determine new parent and order based on drop position
    let newParentId: string | null;
    let newOrder: number;

    if (dropPosition === 'inside' && isFolder) {
      // Dropping inside a folder
      newParentId = page.id;
      newOrder = 0; // Will be first child
      // Expand the folder to show the dropped page
      if (!isExpanded) {
        onToggleExpand?.(page.id);
      }
    } else {
      // Dropping before or after - same parent as this page
      newParentId = page.parentId || null;
      newOrder = dropPosition === 'before' ? page.order : page.order + 1;
    }

    // Call the reorder callback
    if (onPageReorder && !isReordering) {
      setIsReordering(true);
      try {
        await onPageReorder(draggedPageId, newParentId, newOrder);
      } finally {
        setIsReordering(false);
      }
    }
  };

  // Get the appropriate icon for the page/folder
  const getPageIcon = () => {
    if (isFolder) {
      return isExpanded ? (
        <FolderOpen className="h-3 w-3 text-amber-500" />
      ) : (
        <Folder className="h-3 w-3 text-amber-500" />
      );
    }
    return <span className="text-[10px]">{page.icon || "📄"}</span>;
  };

  return (
    <div className={className}>
      <div
        className={cn(
          "group relative flex items-center rounded-md py-1.5 md:py-0.5 transition-colors duration-150 w-full",
          isActive && "bg-accent",
          isHovered && !isActive && "bg-accent/50",
          isDragOver && "bg-accent/30 ring-1 ring-primary/50"
        )}
        style={{ paddingLeft: `${depth * 8 + 4}px`, paddingRight: '4px' }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleClick}
        draggable
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag Handle - only takes space on hover */}
        <div
          className={cn(
            "flex cursor-grab items-center transition-all duration-150 shrink-0 overflow-hidden",
            isHovered ? "w-3 opacity-100" : "w-0 opacity-0"
          )}
        >
          <GripVertical className="h-3 w-3 text-muted-foreground" />
        </div>

        {/* Expand/Collapse Toggle - 44px touch target on mobile */}
        <button
          className={cn(
            "flex h-6 w-6 md:h-3.5 md:w-3.5 shrink-0 items-center justify-center rounded transition-colors",
            hasChildren && "hover:bg-accent",
            !hasChildren && !isFolder && "invisible"
          )}
          onClick={handleToggle}
        >
          {hasChildren || isFolder ? (
            isExpanded ? (
              <ChevronDown className="h-4 w-4 md:h-2.5 md:w-2.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 md:h-2.5 md:w-2.5 text-muted-foreground" />
            )
          ) : null}
        </button>

        {/* Page/Folder Icon */}
        <span className="shrink-0 w-5 md:w-4 flex items-center justify-center">
          {getPageIcon()}
        </span>

        {/* Page Title - takes remaining space with character limit */}
        <span className="flex-1 text-sm md:text-xs min-w-0 ml-1 md:ml-0.5 mr-1" title={page.title}>
          {page.title.length > 24 ? `${page.title.slice(0, 24)}...` : page.title}
        </span>

        {/* Folder indicator badge */}
        {isFolder && (
          <span className="text-[10px] text-muted-foreground shrink-0">
            {page.children?.length || 0}
          </span>
        )}

        {/* Actions - visible on mobile, hover on desktop */}
        <div
          className={cn(
            "absolute right-1 top-1/2 -translate-y-1/2 flex items-center bg-gradient-to-l from-accent via-accent to-transparent pl-6 transition-opacity duration-150",
            "opacity-100 md:opacity-0 md:group-hover:opacity-100",
            !isHovered && "pointer-events-none md:pointer-events-auto"
          )}
        >
          {/* Quick Add */}
          {isFolder ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 md:h-5 md:w-5 hover:bg-accent"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Plus className="h-4 w-4 md:h-2.5 md:w-2.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={(e) => handleAddSubpage(e as unknown as React.MouseEvent, 'page')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Add Page
                </DropdownMenuItem>
                <DropdownMenuItem onClick={(e) => handleAddSubpage(e as unknown as React.MouseEvent, 'folder')}>
                  <FolderPlus className="mr-2 h-4 w-4" />
                  Add Folder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 md:h-5 md:w-5 hover:bg-accent"
                  onClick={(e) => handleAddSubpage(e)}
                >
                  <Plus className="h-4 w-4 md:h-2.5 md:w-2.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={10}>
                Add subpage
              </TooltipContent>
            </Tooltip>
          )}

          {/* Delete Button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 md:h-5 md:w-5 hover:bg-destructive/10 hover:text-destructive"
                onClick={handleDeleteClick}
              >
                <Trash2 className="h-4 w-4 md:h-2.5 md:w-2.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Delete {isFolder ? 'folder' : 'page'}
            </TooltipContent>
          </Tooltip>

          {/* More Options */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 md:h-5 md:w-5 hover:bg-accent"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4 md:h-2.5 md:w-2.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Plus className="mr-2 h-4 w-4" />
                  Add...
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem onClick={(e) => handleAddSubpage(e as unknown as React.MouseEvent, 'page')}>
                    <FileText className="mr-2 h-4 w-4" />
                    Page
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={(e) => handleAddSubpage(e as unknown as React.MouseEvent, 'folder')}>
                    <FolderPlus className="mr-2 h-4 w-4" />
                    Folder
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={handleDeleteClick}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {isFolder ? 'folder' : 'page'}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{page.title}"?
              {hasChildren && (
                <span className="block mt-2 text-destructive font-medium">
                  This will also delete all {page.children?.length} item(s) inside.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Nested Children */}
      {hasChildren && isExpanded && page.children && (
        <div className="mt-0.5">
          {page.children.map((child) => (
            <PageItem
              key={child.id}
              page={child}
              activePageId={activePageId}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onPageSelect={onPageSelect}
              onPageAdd={onPageAdd}
              onPageDelete={onPageDelete}
              onPageReorder={onPageReorder}
              siblingPages={page.children || []}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function PageTree({
  pages,
  activePageId,
  expandedIds = new Set(),
  onToggleExpand,
  onPageSelect,
  onPageAdd,
  onPageDelete,
  onPageReorder,
  depth = 0,
  className,
}: PageTreeProps) {
  if (pages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <FileText className="h-6 w-6 text-muted-foreground/50" />
        <p className="mt-1 text-[10px] text-muted-foreground">No pages yet</p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-1 h-6 text-[10px]"
          onClick={() => onPageAdd?.()}
        >
          <Plus className="mr-1 h-2.5 w-2.5" />
          Create a page
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("space-y-0.5", className)}>
      {pages.map((page) => (
        <PageItem
          key={page.id}
          page={page}
          activePageId={activePageId}
          expandedIds={expandedIds}
          onToggleExpand={onToggleExpand}
          onPageSelect={onPageSelect}
          onPageAdd={onPageAdd}
          onPageDelete={onPageDelete}
          onPageReorder={onPageReorder}
          siblingPages={pages}
          depth={depth}
        />
      ))}
    </div>
  );
}
