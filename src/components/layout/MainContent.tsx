"use client";

import * as React from "react";
import {
  FileText,
  Plus,
  ChevronRight,
  Sparkles,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { Page } from "@/types";

interface MainContentProps {
  page?: Page | null;
  isLoading?: boolean;
  onAddPage?: () => void;
  className?: string;
  children?: React.ReactNode;
  onMenuClick?: () => void;
}

// Loading skeleton for the content area
function LoadingSkeleton() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
      {/* Header skeleton */}
      <div className="mb-6 space-y-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-10 w-3/4" />
      </div>

      {/* Content skeleton */}
      <div className="space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <div className="py-2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <div className="py-2" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  );
}

// Empty state when no page is selected
function EmptyState({ onAddPage }: { onAddPage?: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-4 text-center">
      <div className="relative mb-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted">
          <FileText className="h-10 w-10 text-muted-foreground" />
        </div>
        <div className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-background shadow-md">
          <Sparkles className="h-4 w-4 text-primary" />
        </div>
      </div>

      <h2 className="mb-2 text-xl font-semibold">No page selected</h2>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        Select a page from the sidebar or create a new one to get started with
        your workspace.
      </p>

      <div className="flex flex-col gap-2">
        <Button className="gap-2" onClick={onAddPage}>
          <Plus className="h-4 w-4" />
          Create a page
        </Button>
        <p className="text-xs text-muted-foreground">
          Or press <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">⌘ N</kbd> to create a new page
        </p>
      </div>

      {/* Quick actions */}
      <div className="mt-10 flex gap-4">
        <QuickAction
          icon="📝"
          title="Quick note"
          description="Capture your thoughts"
          onClick={onAddPage}
        />
        <QuickAction
          icon="📋"
          title="Task list"
          description="Track your tasks"
          onClick={onAddPage}
        />
        <QuickAction
          icon="📊"
          title="Database"
          description="Organize your data"
          onClick={onAddPage}
        />
      </div>
    </div>
  );
}

// Quick action button for empty state
function QuickAction({
  icon,
  title,
  description,
  onClick,
}: {
  icon: string;
  title: string;
  description: string;
  onClick?: () => void;
}) {
  return (
    <button
      className="group flex flex-col items-center rounded-lg border bg-background p-4 transition-all hover:border-primary/30 hover:bg-accent/50"
      onClick={onClick}
    >
      <span className="mb-2 text-2xl">{icon}</span>
      <span className="text-sm font-medium">{title}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
      <ChevronRight className="mt-2 h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}

export function MainContent({
  page,
  isLoading = false,
  onAddPage,
  className,
  children,
  onMenuClick,
}: MainContentProps) {
  // Show loading state
  if (isLoading) {
    return (
      <main
        className={cn(
          "flex flex-1 flex-col glass-bg",
          className
        )}
      >
        {/* Mobile Header for loading state */}
        <header className="sticky top-0 z-40 flex items-center justify-between h-12 px-2 bg-background/95 backdrop-blur-sm border-b md:hidden safe-area-top">
          <div className="flex items-center gap-1">
            {onMenuClick && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={onMenuClick}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            )}
          </div>
        </header>
        <ScrollArea className="flex-1">
          <LoadingSkeleton />
        </ScrollArea>
      </main>
    );
  }

  // Show empty state when no page is selected
  if (!page) {
    return (
      <main
        className={cn(
          "flex flex-1 flex-col glass-bg",
          className
        )}
      >
        {/* Mobile Header for empty state */}
        <header className="sticky top-0 z-40 flex items-center justify-between h-12 px-2 bg-background/95 backdrop-blur-sm border-b md:hidden safe-area-top">
          <div className="flex items-center gap-1">
            {onMenuClick && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 shrink-0"
                onClick={onMenuClick}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            )}
            <span className="font-medium text-sm truncate">Select a page</span>
          </div>
        </header>
        <ScrollArea className="flex-1">
          <EmptyState onAddPage={onAddPage} />
        </ScrollArea>
      </main>
    );
  }

  // Show page content
  return (
    <main
      className={cn(
        "flex flex-1 flex-col glass-bg",
        className
      )}
    >
      <ScrollArea className="flex-1">
        <div className="min-h-full">
          {children || (
            <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
              <p className="text-muted-foreground">
                Start editing this page...
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </main>
  );
}
