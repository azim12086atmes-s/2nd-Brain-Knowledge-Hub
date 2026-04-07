'use client';

import React, { useState, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { BlockType, BlockProperties, Page } from '@/types';
import {
  GripVertical,
  Plus,
  Trash2,
  Copy,
  ChevronRight,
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
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Palette,
  Highlighter,
  Layers,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  CaseSensitive,
  ArrowUpAZ,
  ArrowDownAZ,
  RemoveFormatting,
  FileText,
  Loader2,
  Video,
  Mic,
} from 'lucide-react';

interface BlockHandleProps {
  blockId: string;
  blockType: BlockType;
  blockProperties?: BlockProperties;
  onAddBlock: () => void;
  onDeleteBlock: () => void;
  onDuplicateBlock: () => void;
  onConvertBlock: (newType: BlockType) => void;
  onConvertToPageEmbed?: (pageId: string) => void;
  onAlignBlock?: (alignment: 'left' | 'center' | 'right' | 'justify') => void;
  onTextStyle?: (property: keyof BlockProperties, value: string) => void;
  onClearStyle?: () => void;
  isDragging?: boolean;
  isHovered?: boolean;
  workspaceId?: string;
  currentPageId?: string;
}

const blockTypeOptions: { type: BlockType; label: string; icon: React.ReactNode }[] = [
  { type: 'paragraph', label: 'Text', icon: <Type className="h-4 w-4" /> },
  { type: 'heading1', label: 'Heading 1', icon: <Heading1 className="h-4 w-4" /> },
  { type: 'heading2', label: 'Heading 2', icon: <Heading2 className="h-4 w-4" /> },
  { type: 'heading3', label: 'Heading 3', icon: <Heading3 className="h-4 w-4" /> },
  { type: 'bulletList', label: 'Bulleted List', icon: <List className="h-4 w-4" /> },
  { type: 'numberedList', label: 'Numbered List', icon: <ListOrdered className="h-4 w-4" /> },
  { type: 'todoList', label: 'To-do List', icon: <CheckSquare className="h-4 w-4" /> },
  { type: 'quote', label: 'Quote', icon: <Quote className="h-4 w-4" /> },
  { type: 'code', label: 'Code', icon: <Code className="h-4 w-4" /> },
  { type: 'divider', label: 'Divider', icon: <Minus className="h-4 w-4" /> },
  { type: 'video', label: 'Video', icon: <Video className="h-4 w-4" /> },
  { type: 'audio', label: 'Audio', icon: <Mic className="h-4 w-4" /> },
  { type: 'pageEmbed', label: 'Page Embed', icon: <FileText className="h-4 w-4" /> },
];

const alignmentOptions: { alignment: 'left' | 'center' | 'right' | 'justify'; label: string; icon: React.ReactNode }[] = [
  { alignment: 'left', label: 'Left', icon: <AlignLeft className="h-4 w-4" /> },
  { alignment: 'center', label: 'Center', icon: <AlignCenter className="h-4 w-4" /> },
  { alignment: 'right', label: 'Right', icon: <AlignRight className="h-4 w-4" /> },
  { alignment: 'justify', label: 'Justify', icon: <AlignJustify className="h-4 w-4" /> },
];

// Color palette for text
const textColors = [
  { name: 'Default', value: 'inherit' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Brown', value: '#92400e' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Yellow', value: '#ca8a04' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Purple', value: '#9333ea' },
  { name: 'Pink', value: '#db2777' },
  { name: 'Red', value: '#dc2626' },
];

// Color palette for background/highlight
const backgroundColors = [
  { name: 'Default', value: 'transparent' },
  { name: 'Gray', value: '#f3f4f6' },
  { name: 'Brown', value: '#fef3c7' },
  { name: 'Orange', value: '#ffedd5' },
  { name: 'Yellow', value: '#fef08a' },
  { name: 'Green', value: '#bbf7d0' },
  { name: 'Blue', value: '#bfdbfe' },
  { name: 'Purple', value: '#e9d5ff' },
  { name: 'Pink', value: '#fbcfe8' },
  { name: 'Red', value: '#fecaca' },
];

// Font sizes
const fontSizes = [
  { name: 'Default', value: '' },
  { name: 'Small', value: '0.875rem' },
  { name: 'Normal', value: '1rem' },
  { name: 'Medium', value: '1.125rem' },
  { name: 'Large', value: '1.25rem' },
  { name: 'XL', value: '1.5rem' },
  { name: '2XL', value: '1.875rem' },
  { name: '3XL', value: '2.25rem' },
];

// Gradient presets
const gradients = [
  { name: 'None', value: '' },
  { name: 'Sunset', value: 'linear-gradient(90deg, #f97316, #ec4899)' },
  { name: 'Ocean', value: 'linear-gradient(90deg, #06b6d4, #3b82f6)' },
  { name: 'Forest', value: 'linear-gradient(90deg, #22c55e, #14b8a6)' },
  { name: 'Royal', value: 'linear-gradient(90deg, #8b5cf6, #6366f1)' },
  { name: 'Fire', value: 'linear-gradient(90deg, #ef4444, #f97316)' },
  { name: 'Rainbow', value: 'linear-gradient(90deg, #ef4444, #f97316, #eab308, #22c55e, #3b82f6, #8b5cf6)' },
  { name: 'Pink Dream', value: 'linear-gradient(90deg, #ec4899, #f472b6)' },
];

export function BlockHandle({
  blockId,
  blockType,
  blockProperties,
  onAddBlock,
  onDeleteBlock,
  onDuplicateBlock,
  onConvertBlock,
  onConvertToPageEmbed,
  onAlignBlock,
  onTextStyle,
  onClearStyle,
  isDragging = false,
  isHovered = false,
  workspaceId,
  currentPageId,
}: BlockHandleProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [availablePages, setAvailablePages] = useState<Page[]>([]);
  const [loadingPages, setLoadingPages] = useState(false);

  // Fetch available pages when menu opens
  useEffect(() => {
    if (isMenuOpen && workspaceId && availablePages.length === 0) {
      const fetchPages = async () => {
        setLoadingPages(true);
        try {
          const res = await fetch(`/api/pages?workspaceId=${workspaceId}`);
          const data = await res.json();
          // Filter out the current page
          const filtered = (data.pages || []).filter((p: Page) => p.id !== currentPageId);
          setAvailablePages(filtered);
        } catch (error) {
          console.error('Failed to fetch pages:', error);
        } finally {
          setLoadingPages(false);
        }
      };
      fetchPages();
    }
  }, [isMenuOpen, workspaceId, currentPageId, availablePages.length]);

  const showHandle = isHovered || isDragging || isMenuOpen;
  const currentAlignment = blockProperties?.alignment || 'left';

  const handleTextStyle = (property: keyof BlockProperties, value: string) => {
    onTextStyle?.(property, value);
  };

  const handleClearStyle = () => {
    onClearStyle?.();
  };

  return (
    <div
      className={cn(
        'absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full pr-1 flex items-center gap-0.5 transition-opacity duration-150',
        showHandle ? 'opacity-100' : 'opacity-0'
      )}
    >
      {/* Add Block Button */}
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-accent rounded-sm"
        onClick={(e) => {
          e.stopPropagation();
          onAddBlock();
        }}
        title="Add a block"
      >
        <Plus className="h-4 w-4" />
      </Button>

      {/* Options Menu - Click to open menu */}
      <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              'h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent rounded-sm transition-colors'
            )}
            onClick={(e) => {
              e.stopPropagation();
            }}
            title="Click for options"
          >
            <GripVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" side="bottom" className="w-56">
          <DropdownMenuItem onClick={onDuplicateBlock}>
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDeleteBlock} className="text-destructive focus:text-destructive">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          
          {/* Text Style Submenu */}
          {onTextStyle && (
            <>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Palette className="h-4 w-4 mr-2" />
                  <span>Text Style</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-56">
                  {/* Quick Format Buttons */}
                  <div className="flex gap-1 p-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleTextStyle('fontWeight', blockProperties?.fontWeight === 'bold' ? 'normal' : 'bold')}
                      title="Bold"
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleTextStyle('fontStyle', blockProperties?.fontStyle === 'italic' ? 'normal' : 'italic')}
                      title="Italic"
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleTextStyle('textDecoration', blockProperties?.textDecoration === 'underline' ? 'none' : 'underline')}
                      title="Underline"
                    >
                      <Underline className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleTextStyle('textDecoration', blockProperties?.textDecoration === 'line-through' ? 'none' : 'line-through')}
                      title="Strikethrough"
                    >
                      <Strikethrough className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  
                  <DropdownMenuSeparator />
                  
                  {/* Text Color */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Palette className="h-4 w-4 mr-2" />
                      Color
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-40">
                      <div className="grid grid-cols-5 gap-1 p-2">
                        {textColors.map((color) => (
                          <button
                            key={color.value}
                            className={cn(
                              'w-6 h-6 rounded border border-border hover:scale-110 transition-transform',
                              color.value === 'inherit' && 'bg-foreground',
                              blockProperties?.color === color.value && 'ring-2 ring-primary ring-offset-1'
                            )}
                            style={{ 
                              backgroundColor: color.value === 'inherit' ? undefined : color.value,
                            }}
                            onClick={() => handleTextStyle('color', color.value)}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  
                  {/* Background/Highlight Color */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Highlighter className="h-4 w-4 mr-2" />
                      Highlight
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-40">
                      <div className="grid grid-cols-5 gap-1 p-2">
                        {backgroundColors.map((color) => (
                          <button
                            key={color.value}
                            className={cn(
                              'w-6 h-6 rounded border border-border hover:scale-110 transition-transform',
                              color.value === 'transparent' && 'bg-background',
                              blockProperties?.backgroundColor === color.value && 'ring-2 ring-primary ring-offset-1'
                            )}
                            style={{ backgroundColor: color.value === 'transparent' ? undefined : color.value }}
                            onClick={() => handleTextStyle('backgroundColor', color.value)}
                            title={color.name}
                          />
                        ))}
                      </div>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  
                  {/* Font Size */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Type className="h-4 w-4 mr-2" />
                      Font Size
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-32">
                      {fontSizes.map((size) => (
                        <DropdownMenuItem
                          key={size.value}
                          onClick={() => handleTextStyle('fontSize', size.value)}
                          style={{ fontSize: size.value || undefined }}
                          className={cn(blockProperties?.fontSize === size.value && 'bg-accent')}
                        >
                          {size.name}
                          {blockProperties?.fontSize === size.value && (
                            <span className="ml-auto text-xs">✓</span>
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  
                  {/* Gradient */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Layers className="h-4 w-4 mr-2" />
                      Gradient
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-40">
                      {gradients.map((gradient) => (
                        <DropdownMenuItem
                          key={gradient.value}
                          onClick={() => handleTextStyle('gradient', gradient.value)}
                          className="flex items-center gap-2"
                        >
                          {gradient.value ? (
                            <div 
                              className="w-6 h-4 rounded" 
                              style={{ background: gradient.value }}
                            />
                          ) : (
                            <div className="w-6 h-4 rounded bg-muted" />
                          )}
                          {gradient.name}
                          {blockProperties?.gradient === gradient.value && (
                            <span className="ml-auto text-xs">✓</span>
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  
                  <DropdownMenuSeparator />
                  
                  {/* Case Transformations */}
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <CaseSensitive className="h-4 w-4 mr-2" />
                      Transform Case
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-40">
                      <DropdownMenuItem onClick={() => handleClearStyle()}>
                        <ArrowUpAZ className="h-4 w-4 mr-2" />
                        UPPERCASE
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleClearStyle()}>
                        <ArrowDownAZ className="h-4 w-4 mr-2" />
                        lowercase
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleClearStyle()}>
                        <Type className="h-4 w-4 mr-2" />
                        Title Case
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  
                  <DropdownMenuSeparator />
                  
                  {/* Clear Formatting */}
                  <DropdownMenuItem onClick={handleClearStyle}>
                    <RemoveFormatting className="h-4 w-4 mr-2" />
                    Clear Formatting
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
            </>
          )}
          
          {/* Alignment Submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              {alignmentOptions.find(a => a.alignment === currentAlignment)?.icon || <AlignLeft className="h-4 w-4 mr-2" />}
              <span className="ml-2">Align</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-40">
              {alignmentOptions.map((option) => (
                <DropdownMenuItem
                  key={option.alignment}
                  onClick={() => onAlignBlock?.(option.alignment)}
                  className={cn(
                    currentAlignment === option.alignment && 'bg-accent'
                  )}
                >
                  {option.icon}
                  <span className="ml-2">{option.label}</span>
                  {currentAlignment === option.alignment && (
                    <span className="ml-auto text-xs text-muted-foreground">✓</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          
          {/* Convert To Submenu */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ChevronRight className="h-4 w-4 mr-2 rotate-180" />
              <span>Turn into</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-48 max-h-64 overflow-y-auto">
              {blockTypeOptions.filter(opt => opt.type !== 'pageEmbed').map((option) => (
                <DropdownMenuItem
                  key={option.type}
                  onClick={() => onConvertBlock(option.type)}
                  className={cn(
                    blockType === option.type && 'bg-accent'
                  )}
                  disabled={blockType === option.type}
                >
                  {option.icon}
                  <span className="ml-2">{option.label}</span>
                  {blockType === option.type && (
                    <span className="ml-auto text-xs text-muted-foreground">✓</span>
                  )}
                </DropdownMenuItem>
              ))}
              
              {/* Page Embed with nested pages list */}
              {onConvertToPageEmbed && workspaceId && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger
                    className={cn(blockType === 'pageEmbed' && 'bg-accent')}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    <span>Page Embed</span>
                    {blockType === 'pageEmbed' && (
                      <span className="ml-auto text-xs text-muted-foreground">✓</span>
                    )}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-56 max-h-64 overflow-y-auto">
                    {loadingPages ? (
                      <div className="flex items-center justify-center py-2">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        <span className="text-sm text-muted-foreground">Loading...</span>
                      </div>
                    ) : availablePages.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No pages available
                      </div>
                    ) : (
                      availablePages.map((page) => (
                        <DropdownMenuItem
                          key={page.id}
                          onClick={() => onConvertToPageEmbed(page.id)}
                          className="flex items-center gap-2"
                        >
                          <span>{page.icon || '📄'}</span>
                          <span className="truncate">{page.title || 'Untitled'}</span>
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )}
              
              {/* Simple Page Embed option when no workspace */}
              {(!onConvertToPageEmbed || !workspaceId) && (
                <DropdownMenuItem
                  onClick={() => onConvertBlock('pageEmbed')}
                  className={cn(
                    blockType === 'pageEmbed' && 'bg-accent'
                  )}
                  disabled={blockType === 'pageEmbed'}
                >
                  <FileText className="h-4 w-4" />
                  <span className="ml-2">Page Embed</span>
                  {blockType === 'pageEmbed' && (
                    <span className="ml-auto text-xs text-muted-foreground">✓</span>
                  )}
                </DropdownMenuItem>
              )}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default BlockHandle;
