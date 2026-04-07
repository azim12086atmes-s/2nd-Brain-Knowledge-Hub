"use client";

import * as React from "react";
import {
  Share2,
  Star,
  MoreHorizontal,
  MessageSquare,
  Clock,
  Users,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import type { Page } from "@/types";

interface BreadcrumbItem {
  id: string;
  title: string;
  icon?: string | null;
}

interface PageHeaderProps {
  page?: Page;
  breadcrumbs?: BreadcrumbItem[];
  coverImage?: string | null;
  isFavorite?: boolean;
  onTitleChange?: (title: string) => void;
  onIconChange?: (icon: string) => void;
  onCoverChange?: (cover: string | null) => void;
  onFavoriteToggle?: () => void;
  onShare?: () => void;
  className?: string;
}

// Sample emojis for the emoji picker
const commonEmojis = [
  "📄", "📝", "📚", "📖", "🎯", "💡", "🚀", "⭐", 
  "📁", "💼", "🏠", "🎨", "📊", "📈", "🗓️", "✅",
  "❤️", "🔥", "🌟", "💎", "🔑", "📌", "🎉", "💪",
];

// Sample breadcrumbs
const defaultBreadcrumbs: BreadcrumbItem[] = [
  { id: "1", title: "Workspace", icon: "📚" },
  { id: "2", title: "Projects", icon: "📁" },
];

export function PageHeader({
  page,
  breadcrumbs = defaultBreadcrumbs,
  coverImage,
  isFavorite = false,
  onTitleChange,
  onIconChange,
  onCoverChange,
  onFavoriteToggle,
  onShare,
  className,
}: PageHeaderProps) {
  const [title, setTitle] = React.useState(page?.title || "Untitled");
  const [icon, setIcon] = React.useState(page?.icon || "📄");
  const [showEmojiPicker, setShowEmojiPicker] = React.useState(false);
  const [showCoverActions, setShowCoverActions] = React.useState(false);

  const handleTitleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    onTitleChange?.(newTitle);
  };

  const handleIconSelect = (emoji: string) => {
    setIcon(emoji);
    setShowEmojiPicker(false);
    onIconChange?.(emoji);
  };

  const handleRemoveCover = () => {
    onCoverChange?.(null);
  };

  return (
    <header className={cn("relative", className)}>
      {/* Cover Image */}
      {coverImage && (
        <div
          className="group relative h-40 w-full overflow-hidden md:h-48 lg:h-60"
          onMouseEnter={() => setShowCoverActions(true)}
          onMouseLeave={() => setShowCoverActions(false)}
        >
          <img
            src={coverImage}
            alt="Page cover"
            className="h-full w-full object-cover"
          />
          {showCoverActions && (
            <div className="absolute bottom-3 right-3 flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="h-7 bg-white/90 text-xs shadow-sm hover:bg-white dark:bg-black/50 dark:hover:bg-black/70"
                onClick={handleRemoveCover}
              >
                Remove cover
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Header Content */}
      <div
        className={cn(
          "mx-auto max-w-3xl px-4 py-4 md:px-8 md:py-6",
          coverImage && "relative -mt-8"
        )}
      >
        {/* Breadcrumb */}
        <nav className="mb-3">
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((item, index) => (
                <React.Fragment key={item.id}>
                  <BreadcrumbItem>
                    {index === breadcrumbs.length - 1 ? (
                      <BreadcrumbPage className="flex items-center gap-1.5 text-muted-foreground">
                        {item.icon && (
                          <span className="text-sm">{item.icon}</span>
                        )}
                        <span>{item.title}</span>
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        href="#"
                        className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                      >
                        {item.icon && (
                          <span className="text-sm">{item.icon}</span>
                        )}
                        <span>{item.title}</span>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        </nav>

        {/* Page Icon */}
        <div className="mb-2">
          <div className="relative inline-block">
            <button
              className="group relative flex h-16 w-16 items-center justify-center rounded-md text-5xl transition-colors hover:bg-accent/50 md:h-20 md:w-20"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            >
              <span>{icon}</span>
            </button>

            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div className="absolute left-0 top-full z-50 mt-2 rounded-lg border bg-popover p-3 shadow-lg">
                <div className="mb-2 text-xs font-medium text-muted-foreground">
                  Select an icon
                </div>
                <div className="grid grid-cols-8 gap-1">
                  {commonEmojis.map((emoji) => (
                    <button
                      key={emoji}
                      className="flex h-8 w-8 items-center justify-center rounded text-lg hover:bg-accent"
                      onClick={() => handleIconSelect(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <Separator className="my-2" />
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => {
                    setIcon("📄");
                    setShowEmojiPicker(false);
                    onIconChange?.("📄");
                  }}
                >
                  Remove icon
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Page Title */}
        <div className="mb-4">
          <textarea
            value={title}
            onChange={handleTitleChange}
            placeholder="Untitled"
            rows={1}
            className="w-full resize-none border-none bg-transparent text-3xl font-bold placeholder:text-muted-foreground/50 focus:outline-none md:text-4xl"
            style={{
              height: "auto",
              overflow: "hidden",
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              target.style.height = target.scrollHeight + "px";
            }}
          />
        </div>

        {/* Page Actions */}
        <div className="flex items-center gap-2">
          {/* Comments */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span className="text-xs">0</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Show comments</TooltipContent>
          </Tooltip>

          {/* Last edited */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
              >
                <Clock className="h-3.5 w-3.5" />
                <span className="text-xs">Edited just now</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Last edited time</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-1 h-5" />

          {/* Favorite */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "h-7 gap-1.5 px-2",
                  isFavorite
                    ? "text-yellow-500 hover:text-yellow-600"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={onFavoriteToggle}
              >
                <Star
                  className={cn("h-3.5 w-3.5", isFavorite && "fill-current")}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isFavorite ? "Remove from favorites" : "Add to favorites"}
            </TooltipContent>
          </Tooltip>

          {/* Share */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1.5 px-2 text-muted-foreground hover:text-foreground"
                onClick={onShare}
              >
                <Share2 className="h-3.5 w-3.5" />
                <span className="text-xs">Share</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Share this page</TooltipContent>
          </Tooltip>

          {/* More Options */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem>
                <Clock className="mr-2 h-4 w-4" />
                Page history
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Users className="mr-2 h-4 w-4" />
                Page permissions
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">
                Delete page
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
