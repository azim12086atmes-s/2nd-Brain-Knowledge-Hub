"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Settings,
  Star,
  FileText,
  MoreHorizontal,
  FolderPlus,
  Layers,
  Tag,
  Circle,
  Square,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
import { PageTree } from "./PageTree";
import { KnowledgeGraphPanel } from "@/components/graph/KnowledgeGraphPanel";
import { useGraphStore, type GraphCategory, type CustomCategory } from "@/store/graphStore";
import type { Page, Workspace, PageType } from "@/types";

interface SidebarProps {
  workspace?: Workspace;
  pages?: Page[];
  favorites?: Page[];
  activePageId?: string | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onPageSelect?: (pageId: string) => void;
  onPageAdd?: (parentId?: string, type?: PageType) => void;
  onPageDelete?: (pageId: string) => void;
  onPageReorder?: (pageId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  onSearch?: (query: string) => void;
  className?: string;
  showKnowledgeGraph?: boolean;
  onToggleKnowledgeGraph?: () => void;
}

// Default workspace for demo purposes
const defaultWorkspace: Workspace = {
  id: "default",
  name: "My Workspace",
  icon: "📚",
  description: null,
  ownerId: "user-1",
  createdAt: new Date(),
  updatedAt: new Date(),
};

// Sample pages for demo
const samplePages: Page[] = [
  {
    id: "1",
    title: "Getting Started",
    icon: "🚀",
    coverImage: null,
    parentId: null,
    workspaceId: "default",
    creatorId: "user-1",
    isArchived: false,
    isLocked: false,
    isFavorite: true,
    isPublished: false,
    order: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    children: [
      {
        id: "1-1",
        title: "Quick Start Guide",
        icon: "📖",
        coverImage: null,
        parentId: "1",
        workspaceId: "default",
        creatorId: "user-1",
        isArchived: false,
        isLocked: false,
        isFavorite: false,
        isPublished: false,
        order: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
      },
      {
        id: "1-2",
        title: "Features Overview",
        icon: "✨",
        coverImage: null,
        parentId: "1",
        workspaceId: "default",
        creatorId: "user-1",
        isArchived: false,
        isLocked: false,
        isFavorite: false,
        isPublished: false,
        order: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
      },
    ],
  },
  {
    id: "2",
    title: "Projects",
    icon: "📁",
    coverImage: null,
    parentId: null,
    workspaceId: "default",
    creatorId: "user-1",
    isArchived: false,
    isLocked: false,
    isFavorite: false,
    isPublished: false,
    order: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    children: [],
  },
  {
    id: "3",
    title: "Notes",
    icon: "📝",
    coverImage: null,
    parentId: null,
    workspaceId: "default",
    creatorId: "user-1",
    isArchived: false,
    isLocked: false,
    isFavorite: true,
    isPublished: false,
    order: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
    children: [],
  },
];

export function Sidebar({
  workspace = defaultWorkspace,
  pages = samplePages,
  favorites = [],
  activePageId = null,
  collapsed = false,
  onToggleCollapse,
  onPageSelect,
  onPageAdd,
  onPageDelete,
  onPageReorder,
  onSearch,
  className,
  showKnowledgeGraph = false,
  onToggleKnowledgeGraph,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());

  // Get favorites from pages if not provided
  const favoritePages = favorites.length > 0 
    ? favorites 
    : pages.filter((p) => p.isFavorite);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleToggleExpand = (pageId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(pageId)) {
        next.delete(pageId);
      } else {
        next.add(pageId);
      }
      return next;
    });
  };

  const handlePageSelect = (pageId: string) => {
    onPageSelect?.(pageId);
  };

  const handleAddPage = (parentId?: string, type: PageType = 'page') => {
    onPageAdd?.(parentId, type);
  };

  const handleDeletePage = (pageId: string) => {
    onPageDelete?.(pageId);
  };

  // Get graph store for categories
  const {
    enabledCategories,
    toggleCategory,
    customCategories,
    createCustomCategory,
  } = useGraphStore();

  // Built-in category definitions
  const builtInCategories: { id: GraphCategory; label: string; icon: React.ReactNode; description: string }[] = [
    { id: 'pages', label: 'Pages', icon: <FileText className="h-3 w-3" />, description: 'Show pages in graph' },
    { id: 'tags', label: 'Tags', icon: <Tag className="h-3 w-3" />, description: 'Show tags in graph' },
    { id: 'objects', label: 'Objects', icon: <Circle className="h-3 w-3" />, description: 'Show blocks in graph' },
  ];

  // Filter custom categories by type
  const tagCategories = customCategories.filter((cat) => cat.type === 'tag');
  const userCategories = customCategories.filter((cat) => cat.type === 'custom');

  if (collapsed) {
    return (
      <aside
        className={cn(
          "flex flex-col items-center border-r bg-sidebar py-3 transition-all duration-150 ease-in-out",
          "w-[52px] min-w-[52px]",
          className
        )}
      >
        {/* Collapsed Header */}
        <div className="flex flex-col items-center gap-3 px-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md hover:bg-accent"
                onClick={onToggleCollapse}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Expand sidebar
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md hover:bg-accent"
                onClick={() => handleAddPage()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              New page
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-md hover:bg-accent"
              >
                <Search className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={10}>
              Search
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Collapsed Page Icons */}
        <ScrollArea className="mt-3 flex-1 w-full">
          <div className="flex flex-col items-center gap-1 px-2">
            {pages.map((page) => (
              <Tooltip key={page.id}>
                <TooltipTrigger asChild>
                  <Button
                    variant={activePageId === page.id ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8 rounded-md"
                    onClick={() => handlePageSelect(page.id)}
                  >
                    <span className="text-sm">{page.icon || "📄"}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={10}>
                  {page.title}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </ScrollArea>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        "flex flex-col border-r glass-sidebar transition-all duration-150 ease-in-out",
        "w-[260px] min-w-[260px]",
        className
      )}
    >
      {/* Workspace Header */}
      <div className="flex items-center justify-between px-3 py-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 w-full justify-start gap-2 px-2 hover:bg-accent"
            >
              <span className="text-base">{workspace.icon || "📚"}</span>
              <span className="truncate text-sm font-medium">
                {workspace.name}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <MoreHorizontal className="mr-2 h-4 w-4" />
              More options
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 hover:bg-accent"
          onClick={onToggleCollapse}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* Search Bar */}
      <div className="px-3 py-1">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={handleSearchChange}
            className="h-8 bg-muted/50 pl-8 text-sm placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Main Content Area - Pages */}
      <ScrollArea className="flex-1 px-1.5">
        {/* Favorites Section */}
        {favoritePages.length > 0 && (
          <div className="py-1.5">
            <div className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              <Star className="h-2.5 w-2.5" />
              <span>Favorites</span>
            </div>
            <div className="space-y-0.5">
              {favoritePages.map((page) => (
                <Button
                  key={page.id}
                  variant={activePageId === page.id ? "secondary" : "ghost"}
                  className="h-6 w-full justify-start gap-1.5 px-1.5 text-xs font-normal"
                  onClick={() => handlePageSelect(page.id)}
                >
                  <span className="text-xs">{page.icon || "📄"}</span>
                  <span className="truncate" title={page.title}>
                    {page.title.length > 18 ? `${page.title.slice(0, 18)}...` : page.title}
                  </span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {favoritePages.length > 0 && <Separator className="my-1" />}

        {/* Categories Section */}
        <div className="py-1.5">
          <div className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            <Layers className="h-2.5 w-2.5" />
            <span>Categories</span>
          </div>
          <div className="space-y-0.5">
            {/* Built-in Categories */}
            {builtInCategories.map((category) => {
              const isEnabled = enabledCategories.includes(category.id);
              return (
                <Button
                  key={category.id}
                  variant="ghost"
                  className={cn(
                    "h-6 w-full justify-start gap-1.5 px-1.5 text-xs font-normal",
                    isEnabled && "bg-accent/50"
                  )}
                  onClick={() => toggleCategory(category.id)}
                >
                  <span className={cn("text-muted-foreground", isEnabled && "text-foreground")}>
                    {category.icon}
                  </span>
                  <span className={cn("truncate", !isEnabled && "text-muted-foreground")}>
                    {category.label}
                  </span>
                  {isEnabled && (
                    <Check className="h-2.5 w-2.5 ml-auto text-primary" />
                  )}
                </Button>
              );
            })}

            {/* Custom Categories - User created */}
            {userCategories.length > 0 && (
              <>
                <div className="h-px bg-border my-1 mx-1.5" />
                {userCategories.map((cat) => {
                  const isEnabled = enabledCategories.includes(cat.id as GraphCategory);
                  return (
                    <Button
                      key={cat.id}
                      variant="ghost"
                      className={cn(
                        "h-6 w-full justify-start gap-1.5 px-1.5 text-xs font-normal",
                        isEnabled && "bg-accent/50"
                      )}
                      onClick={() => toggleCategory(cat.id as GraphCategory)}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: cat.color, opacity: isEnabled ? 1 : 0.4 }}
                      />
                      <span className={cn("truncate", !isEnabled && "text-muted-foreground")}>
                        {cat.name}
                      </span>
                      {cat.pageIds.length > 0 && (
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          ({cat.pageIds.length})
                        </span>
                      )}
                      {isEnabled && cat.pageIds.length === 0 && (
                        <Check className="h-2.5 w-2.5 ml-auto text-primary" />
                      )}
                    </Button>
                  );
                })}
              </>
            )}
          </div>
        </div>

        <Separator className="my-1" />

        {/* Pages Section */}
        <div className="py-1.5">
          <div className="flex items-center justify-between px-1.5 py-0.5">
            <span className="text-[10px] font-medium text-muted-foreground">
              Pages
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-4 w-4 hover:bg-accent"
                >
                  <Plus className="h-2.5 w-2.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => handleAddPage(undefined, 'page')}>
                  <FileText className="mr-2 h-4 w-4" />
                  Add Page
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleAddPage(undefined, 'folder')}>
                  <FolderPlus className="mr-2 h-4 w-4" />
                  Add Folder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <PageTree
            pages={pages}
            activePageId={activePageId}
            expandedIds={expandedIds}
            onToggleExpand={handleToggleExpand}
            onPageSelect={handlePageSelect}
            onPageAdd={handleAddPage}
            onPageDelete={handleDeletePage}
            onPageReorder={onPageReorder}
          />
        </div>
      </ScrollArea>

      {/* Knowledge Graph Panel - Below Pages */}
      <KnowledgeGraphPanel
        onToggleGraph={onToggleKnowledgeGraph || (() => {})}
        isGraphVisible={showKnowledgeGraph}
      />

      {/* Bottom Actions */}
      <div className="border-t p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-7 w-full justify-start gap-2 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
              New...
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => handleAddPage(undefined, 'page')}>
              <FileText className="mr-2 h-4 w-4" />
              Page
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddPage(undefined, 'folder')}>
              <FolderPlus className="mr-2 h-4 w-4" />
              Folder
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}
