'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import type { BlockType, Page } from '@/types';
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  ToggleLeft,
  Image as ImageIcon,
  Link,
  Database,
  Sparkles,
  FileText,
  Folder,
  Loader2,
  Video,
  Mic,
} from 'lucide-react';

interface CommandItem {
  id: BlockType | 'page-select';
  label: string;
  description: string;
  icon: React.ReactNode;
  category: 'basic' | 'media' | 'database' | 'advanced' | 'pages';
  pageId?: string; // For page items
}

const baseCommands: CommandItem[] = [
  // Basic blocks
  { id: 'paragraph', label: 'Text', description: 'Plain text block', icon: <Type className="w-4 h-4" />, category: 'basic' },
  { id: 'heading1', label: 'Heading 1', description: 'Large heading', icon: <Heading1 className="w-4 h-4" />, category: 'basic' },
  { id: 'heading2', label: 'Heading 2', description: 'Medium heading', icon: <Heading2 className="w-4 h-4" />, category: 'basic' },
  { id: 'heading3', label: 'Heading 3', description: 'Small heading', icon: <Heading3 className="w-4 h-4" />, category: 'basic' },
  { id: 'bulletList', label: 'Bulleted List', description: 'Simple bullet list', icon: <List className="w-4 h-4" />, category: 'basic' },
  { id: 'numberedList', label: 'Numbered List', description: 'Numbered list', icon: <ListOrdered className="w-4 h-4" />, category: 'basic' },
  { id: 'todoList', label: 'To-do List', description: 'Track tasks with checkboxes', icon: <CheckSquare className="w-4 h-4" />, category: 'basic' },
  { id: 'toggle', label: 'Toggle', description: 'Collapsible content', icon: <ToggleLeft className="w-4 h-4" />, category: 'basic' },
  // Advanced blocks
  { id: 'quote', label: 'Quote', description: 'Capture a quote', icon: <Quote className="w-4 h-4" />, category: 'advanced' },
  { id: 'code', label: 'Code', description: 'Code snippet with syntax', icon: <Code className="w-4 h-4" />, category: 'advanced' },
  { id: 'divider', label: 'Divider', description: 'Visual divider', icon: <Minus className="w-4 h-4" />, category: 'advanced' },
  { id: 'callout', label: 'Callout', description: 'Highlight important info', icon: <Sparkles className="w-4 h-4" />, category: 'advanced' },
  // Media blocks
  { id: 'video', label: 'Video', description: 'Embed or record video', icon: <Video className="w-4 h-4" />, category: 'media' },
  { id: 'audio', label: 'Audio', description: 'Embed or record audio', icon: <Mic className="w-4 h-4" />, category: 'media' },
  { id: 'image', label: 'Image', description: 'Embed or upload image', icon: <ImageIcon className="w-4 h-4" />, category: 'media' },
  { id: 'bookmark', label: 'Bookmark', description: 'Embed a web page', icon: <Link className="w-4 h-4" />, category: 'media' },
  // Database blocks
  { id: 'database', label: 'Database', description: 'Create a database', icon: <Database className="w-4 h-4" />, category: 'database' },
];

interface SlashCommandProps {
  isOpen: boolean;
  position: { x: number; y: number };
  onSelect: (type: BlockType, pageId?: string) => void;
  onClose: () => void;
  workspaceId?: string;
  currentPageId?: string; // To exclude from page list
}

// Internal component that gets reset via key prop
function SlashCommandMenu({
  position,
  onSelect,
  onClose,
  workspaceId,
  currentPageId,
}: Omit<SlashCommandProps, 'isOpen'>) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [pages, setPages] = useState<Page[]>([]);
  const [loadingPages, setLoadingPages] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fetch pages when menu opens
  useEffect(() => {
    if (!workspaceId) return;
    
    const fetchPages = async () => {
      setLoadingPages(true);
      try {
        const res = await fetch(`/api/pages?workspaceId=${workspaceId}`);
        const data = await res.json();
        const filteredPages = (data.pages || []).filter((p: Page) => p.id !== currentPageId);
        setPages(filteredPages);
      } catch (error) {
        console.error('Failed to fetch pages:', error);
      } finally {
        setLoadingPages(false);
      }
    };

    fetchPages();
  }, [workspaceId, currentPageId]);

  // Build commands list with pages
  const commands = useCallback(() => {
    const pageCommands: CommandItem[] = pages.map((page) => ({
      id: 'page-select',
      label: page.title || 'Untitled',
      description: page.type === 'folder' ? 'Folder' : 'Page',
      icon: (
        <span className="w-4 h-4 flex items-center justify-center text-sm">
          {page.icon || (page.type === 'folder' ? '📁' : '📄')}
        </span>
      ),
      category: 'pages' as const,
      pageId: page.id,
    }));

    return [...baseCommands, ...pageCommands];
  }, [pages]);

  const allCommands = commands();

  const filteredCommands = allCommands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description.toLowerCase().includes(search.toLowerCase())
  );

  // Focus input on mount
  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            const cmd = filteredCommands[selectedIndex];
            if (cmd.id === 'page-select' && cmd.pageId) {
              onSelect('pageEmbed', cmd.pageId);
            } else {
              onSelect(cmd.id as BlockType);
            }
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [filteredCommands, selectedIndex, onSelect, onClose]
  );

  // Scroll selected item into view
  useEffect(() => {
    const selectedElement = menuRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    selectedElement?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  // Adjust position to stay within viewport (on mobile, position at bottom)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  
  const adjustedPosition = isMobile 
    ? { x: 8, y: (typeof window !== 'undefined' ? window.innerHeight : 600) - 420 }
    : {
        x: Math.min(position.x, typeof window !== 'undefined' ? window.innerWidth - 320 : position.x),
        y: Math.min(position.y, typeof window !== 'undefined' ? window.innerHeight - 400 : position.y),
      };

  // Mobile dimensions
  const menuWidth = isMobile ? 'calc(100vw - 16px)' : '18rem';

  // Handle command click
  const handleCommandClick = (cmd: CommandItem) => {
    if (cmd.id === 'page-select' && cmd.pageId) {
      onSelect('pageEmbed', cmd.pageId);
    } else {
      onSelect(cmd.id as BlockType);
    }
  };

  // Group commands by category
  const categoryOrder = ['pages', 'basic', 'advanced', 'media', 'database'];
  const categoryLabels: Record<string, string> = {
    pages: 'Embed Page',
    basic: 'Basic',
    advanced: 'Advanced',
    media: 'Media',
    database: 'Database',
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/20 md:bg-transparent" onClick={onClose}>
      <div
        ref={menuRef}
        className={cn(
          "fixed bg-popover border border-border rounded-lg shadow-lg overflow-hidden",
          isMobile 
            ? "bottom-2 left-2 right-2 rounded-t-2xl max-h-[400px]"
            : "w-72"
        )}
        style={isMobile ? undefined : { left: adjustedPosition.x, top: adjustedPosition.y }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile handle */}
        {isMobile && (
          <div className="flex justify-center py-2">
            <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
          </div>
        )}
        
        {/* Search input */}
        <div className="p-2 border-b border-border">
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search blocks or pages..."
            className="w-full bg-transparent text-sm md:text-sm outline-none placeholder:text-muted-foreground py-1 md:py-0"
          />
        </div>

        {/* Commands list */}
        <div className="max-h-80 overflow-y-auto p-1">
          {loadingPages && (
            <div className="flex items-center justify-center py-4 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              <span className="text-sm">Loading pages...</span>
            </div>
          )}
          
          {!loadingPages && filteredCommands.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No results found
            </div>
          )}
          
          {!loadingPages && filteredCommands.length > 0 && (
            <>
              {categoryOrder.map((category) => {
                const categoryCommands = filteredCommands.filter((cmd) => cmd.category === category);
                if (categoryCommands.length === 0) return null;

                return (
                  <div key={category} className="mb-1">
                    <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
                      {categoryLabels[category]}
                    </div>
                    {categoryCommands.map((cmd) => {
                      const globalIndex = filteredCommands.indexOf(cmd);
                      return (
                        <button
                          key={cmd.id === 'page-select' ? `page-${cmd.pageId}` : cmd.id}
                          data-index={globalIndex}
                          onClick={() => handleCommandClick(cmd)}
                          className={cn(
                            'w-full flex items-center gap-3 px-2 rounded text-left transition-colors',
                            isMobile ? 'py-3' : 'py-1.5',
                            globalIndex === selectedIndex
                              ? 'bg-accent text-accent-foreground'
                              : 'hover:bg-accent/50 active:bg-accent'
                          )}
                        >
                          <div className={cn(
                            "flex-shrink-0 rounded bg-muted flex items-center justify-center",
                            isMobile ? "w-10 h-10" : "w-8 h-8"
                          )}>
                            {cmd.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={cn("font-medium truncate", isMobile ? "text-base" : "text-sm")}>{cmd.label}</div>
                            <div className={cn("text-muted-foreground truncate", isMobile ? "text-sm" : "text-xs")}>
                              {cmd.description}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function SlashCommand({ isOpen, position, onSelect, onClose, workspaceId, currentPageId }: SlashCommandProps) {
  if (!isOpen) return null;

  return createPortal(
    // Key prop resets the internal component state each time the menu opens
    <SlashCommandMenu
      key={Date.now()}
      position={position}
      onSelect={onSelect}
      onClose={onClose}
      workspaceId={workspaceId}
      currentPageId={currentPageId}
    />,
    document.body
  );
}
