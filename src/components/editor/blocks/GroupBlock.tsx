'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronRight, Palette } from 'lucide-react';
import type { BlockContent, BlockProperties } from '@/types';

// Predefined group background colors
const GROUP_COLORS = [
  { name: 'Default', bg: 'bg-muted/30', border: 'border-muted' },
  { name: 'Blue', bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800' },
  { name: 'Green', bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-800' },
  { name: 'Yellow', bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-200 dark:border-yellow-800' },
  { name: 'Pink', bg: 'bg-pink-50 dark:bg-pink-950/30', border: 'border-pink-200 dark:border-pink-800' },
  { name: 'Purple', bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-200 dark:border-purple-800' },
];

interface GroupBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onAddBlock?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  blockProperties?: BlockProperties;
  children?: React.ReactNode;
}

export function GroupBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onAddBlock,
  onKeyDown,
  blockProperties,
  children,
}: GroupBlockProps) {
  const [title, setTitle] = useState(content.text || '');
  const [isCollapsed, setIsCollapsed] = useState(content.collapsed ?? false);
  const [colorIndex, setColorIndex] = useState(0);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const currentColor = GROUP_COLORS[colorIndex];

  // Handle title change
  const handleTitleChange = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.textContent || '';
    setTitle(newText);
    onContentChange({
      ...content,
      text: newText,
      collapsed: isCollapsed,
    });
  }, [content, isCollapsed, onContentChange]);

  // Handle collapse toggle
  const handleToggle = useCallback(() => {
    const newCollapsed = !isCollapsed;
    setIsCollapsed(newCollapsed);
    onContentChange({
      ...content,
      text: title,
      collapsed: newCollapsed,
    });
  }, [content, title, isCollapsed, onContentChange]);

  // Handle color change
  const handleColorChange = useCallback((index: number) => {
    setColorIndex(index);
    setShowColorPicker(false);
  }, []);

  // Handle key down
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onAddBlock?.();
    }
    onKeyDown?.(e);
  }, [onAddBlock, onKeyDown]);

  return (
    <div
      className={cn(
        'rounded-lg border-2 transition-all duration-200',
        currentColor.bg,
        currentColor.border,
        'group/group'
      )}
    >
      {/* Group Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-inherit">
        {/* Collapse Toggle */}
        <button
          onClick={handleToggle}
          className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded hover:bg-muted/50"
        >
          {isCollapsed ? (
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </button>

        {/* Drag Handle */}
        <div className="flex-shrink-0 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* Title */}
        <div
          contentEditable
          suppressContentEditableWarning
          onInput={handleTitleChange}
          onKeyDown={handleKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className={cn(
            'flex-1 outline-none font-medium',
            !title && 'text-muted-foreground italic'
          )}
        >
          {title || 'Untitled Group'}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1 opacity-0 group-hover/group:opacity-100 transition-opacity">
          {/* Color Picker */}
          <div className="relative">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="w-6 h-6 flex items-center justify-center rounded hover:bg-muted/50"
              title="Change color"
            >
              <Palette className="w-4 h-4 text-muted-foreground" />
            </button>
            
            {showColorPicker && (
              <div
                className="absolute top-full right-0 mt-1 p-2 bg-popover rounded-lg shadow-lg border border-border z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex gap-1">
                  {GROUP_COLORS.map((c, index) => (
                    <button
                      key={c.name}
                      onClick={() => handleColorChange(index)}
                      className={cn(
                        'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110',
                        c.bg,
                        colorIndex === index ? 'border-foreground' : 'border-transparent'
                      )}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Add Block */}
          {onAddBlock && (
            <button
              onClick={onAddBlock}
              className="w-6 h-6 flex items-center justify-center rounded hover:bg-muted/50"
              title="Add block"
            >
              <Plus className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* Group Content */}
      {!isCollapsed && (
        <div className="p-3 space-y-1">
          {children || (
            <div className="text-sm text-muted-foreground italic py-4 text-center">
              Drag blocks here or click + to add
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GroupBlock;
