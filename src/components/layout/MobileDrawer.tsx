/**
 * Mobile Drawer Component
 * Wraps the sidebar in a drawer for mobile navigation
 */

'use client';

import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Sidebar } from './Sidebar';
import type { Page, Workspace, PageType } from '@/types';

interface MobileDrawerProps {
  workspace?: Workspace;
  pages?: Page[];
  favorites?: Page[];
  activePageId?: string | null;
  onPageSelect?: (pageId: string) => void;
  onPageAdd?: (parentId?: string, type?: PageType) => void;
  onPageDelete?: (pageId: string) => void;
  onPageReorder?: (pageId: string, newParentId: string | null, newOrder: number) => Promise<void>;
  onSearch?: (query: string) => void;
  showKnowledgeGraph?: boolean;
  onToggleKnowledgeGraph?: () => void;
}

export function MobileDrawer({
  workspace,
  pages,
  favorites,
  activePageId,
  onPageSelect,
  onPageAdd,
  onPageDelete,
  onPageReorder,
  onSearch,
  showKnowledgeGraph,
  onToggleKnowledgeGraph,
}: MobileDrawerProps) {
  const [open, setOpen] = React.useState(false);

  const handlePageSelect = (pageId: string) => {
    onPageSelect?.(pageId);
    setOpen(false); // Close drawer on page selection
  };

  const handlePageAdd = (parentId?: string, type?: PageType) => {
    onPageAdd?.(parentId, type);
    setOpen(false); // Close drawer on page add
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0 md:hidden"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[280px] p-0 gap-0"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <Sidebar
          workspace={workspace}
          pages={pages}
          favorites={favorites}
          activePageId={activePageId}
          collapsed={false}
          onPageSelect={handlePageSelect}
          onPageAdd={handlePageAdd}
          onPageDelete={onPageDelete}
          onPageReorder={onPageReorder}
          onSearch={onSearch}
          showKnowledgeGraph={showKnowledgeGraph}
          onToggleKnowledgeGraph={onToggleKnowledgeGraph}
          className="border-r-0 h-full"
        />
      </SheetContent>
    </Sheet>
  );
}

export default MobileDrawer;
