'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Palette, Pin, Trash2 } from 'lucide-react';
import type { BlockContent, BlockProperties } from '@/types';

// Predefined sticky note colors
const STICKY_COLORS = [
  { name: 'Yellow', value: '#fef08a', text: '#854d0e' },
  { name: 'Pink', value: '#fce7f3', text: '#9d174d' },
  { name: 'Blue', value: '#dbeafe', text: '#1e40af' },
  { name: 'Green', value: '#dcfce7', text: '#166534' },
  { name: 'Orange', value: '#ffedd5', text: '#c2410c' },
  { name: 'Purple', value: '#f3e8ff', text: '#7c3aed' },
];

interface StickyNoteBlockProps {
  blockId: string;
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onSlashCommand?: () => void;
  blockProperties?: BlockProperties;
}

export function StickyNoteBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  blockProperties,
}: StickyNoteBlockProps) {
  const [text, setText] = useState(content.text || '');
  const [color, setColor] = useState(content.color || STICKY_COLORS[0].value);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isPinned, setIsPinned] = useState(content.emoji === '📌');

  // Get text color based on background color
  const getTextColor = (bgColor: string) => {
    const colorObj = STICKY_COLORS.find(c => c.value === bgColor);
    return colorObj?.text || '#000000';
  };

  // Handle text change
  const handleTextChange = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.textContent || '';
    setText(newText);
    onContentChange({
      ...content,
      text: newText,
      color,
      emoji: isPinned ? '📌' : undefined,
    });
  }, [content, color, isPinned, onContentChange]);

  // Handle color change
  const handleColorChange = useCallback((newColor: string) => {
    setColor(newColor);
    onContentChange({
      ...content,
      text,
      color: newColor,
      emoji: isPinned ? '📌' : undefined,
    });
    setShowColorPicker(false);
  }, [content, text, isPinned, onContentChange]);

  // Handle pin toggle
  const handlePinToggle = useCallback(() => {
    const newPinned = !isPinned;
    setIsPinned(newPinned);
    onContentChange({
      ...content,
      text,
      color,
      emoji: newPinned ? '📌' : undefined,
    });
  }, [content, text, color, isPinned, onContentChange]);

  // Handle key down
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '/' && onSlashCommand) {
      onSlashCommand();
    }
    onKeyDown?.(e);
  }, [onSlashCommand, onKeyDown]);

  return (
    <div
      className={cn(
        'relative rounded-lg p-4 shadow-md transition-all duration-200',
        'group/note',
        isPinned && 'rotate-1'
      )}
      style={{
        backgroundColor: color,
        color: getTextColor(color),
      }}
    >
      {/* Toolbar - visible on hover */}
      <div
        className={cn(
          'absolute -top-2 right-2 flex items-center gap-1',
          'opacity-0 group-hover/note:opacity-100 transition-opacity',
          'bg-white/80 backdrop-blur-sm rounded-full p-1 shadow-sm'
        )}
      >
        {/* Color Picker */}
        <div className="relative">
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted"
            title="Change color"
          >
            <Palette className="w-4 h-4" />
          </button>
          
          {showColorPicker && (
            <div
              className="absolute top-full right-0 mt-1 p-2 bg-white rounded-lg shadow-lg z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="grid grid-cols-3 gap-1">
                {STICKY_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => handleColorChange(c.value)}
                    className={cn(
                      'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110',
                      color === c.value ? 'border-foreground' : 'border-transparent'
                    )}
                    style={{ backgroundColor: c.value }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pin Button */}
        <button
          onClick={handlePinToggle}
          className={cn(
            'w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted',
            isPinned && 'text-blue-600'
          )}
          title={isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div
        contentEditable
        suppressContentEditableWarning
        onInput={handleTextChange}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        className={cn(
          'outline-none min-h-[60px] w-full',
          'text-sm leading-relaxed',
          !text && 'opacity-50'
        )}
        style={{
          color: getTextColor(color),
        }}
        data-placeholder="Type your note..."
      >
        {text}
      </div>

      {/* Pin indicator */}
      {isPinned && (
        <div className="absolute -top-1 -left-1 text-lg">📌</div>
      )}
    </div>
  );
}

export default StickyNoteBlock;
