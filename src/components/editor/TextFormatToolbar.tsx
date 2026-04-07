'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  MoreHorizontal,
  Palette,
  Type,
  ArrowUpAZ,
  ArrowDownAZ,
  CaseSensitive,
  Layers,
  Highlighter,
} from 'lucide-react';

interface TextFormatToolbarProps {
  onFormatAction: (action: FormatAction, value?: string) => void;
  onClose?: () => void;
}

export type FormatAction = 
  | 'bold' 
  | 'italic' 
  | 'underline' 
  | 'strikethrough'
  | 'color'
  | 'backgroundColor'
  | 'fontSize'
  | 'gradient'
  | 'uppercase'
  | 'lowercase'
  | 'titleCase'
  | 'caseSwap'
  | 'clearFormat';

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

export function TextFormatToolbar({ onFormatAction, onClose }: TextFormatToolbarProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Check for text selection and show toolbar
  const checkSelection = useCallback(() => {
    const selection = window.getSelection();
    
    if (selection && selection.toString().trim().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // On mobile (smaller screens), position at bottom of screen
      const isMobile = window.innerWidth < 768;
      
      if (isMobile) {
        setPosition({
          x: window.innerWidth / 2,
          y: window.innerHeight - 16,
        });
      } else {
        // On desktop, position above selection
        setPosition({
          x: rect.left + rect.width / 2,
          y: rect.top - 10,
        });
      }
      setVisible(true);
    } else {
      setVisible(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('mouseup', checkSelection);
    document.addEventListener('selectionchange', checkSelection);
    
    return () => {
      document.removeEventListener('mouseup', checkSelection);
      document.removeEventListener('selectionchange', checkSelection);
    };
  }, [checkSelection]);

  // Handle format button clicks
  const handleFormat = useCallback((action: FormatAction, value?: string) => {
    onFormatAction(action, value);
    // Don't hide toolbar after format - allow multiple formatting
  }, [onFormatAction]);

  if (!visible) return null;

  // Check if mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div
      ref={toolbarRef}
      className={cn(
        'fixed z-50 flex items-center gap-0.5 p-1 rounded-lg shadow-lg',
        'bg-popover border border-border',
        'animate-in fade-in-0 zoom-in-95',
        // On mobile, make toolbar full-width at bottom with larger touch targets
        isMobile && 'bottom-4 left-4 right-4 w-auto justify-center gap-1 p-2'
      )}
      style={isMobile ? undefined : {
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -100%)',
      }}
      onMouseDown={(e) => {
        // Prevent toolbar from stealing focus
        e.preventDefault();
      }}
    >
      {/* Basic Formatting - larger on mobile */}
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 md:h-7 md:w-7"
        onClick={() => handleFormat('bold')}
        title="Bold (Ctrl+B)"
      >
        <Bold className="h-5 w-5 md:h-4 md:w-4" />
      </Button>
      
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 md:h-7 md:w-7"
        onClick={() => handleFormat('italic')}
        title="Italic (Ctrl+I)"
      >
        <Italic className="h-5 w-5 md:h-4 md:w-4" />
      </Button>
      
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 md:h-7 md:w-7"
        onClick={() => handleFormat('underline')}
        title="Underline (Ctrl+U)"
      >
        <Underline className="h-5 w-5 md:h-4 md:w-4" />
      </Button>
      
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 md:h-7 md:w-7"
        onClick={() => handleFormat('strikethrough')}
        title="Strikethrough"
      >
        <Strikethrough className="h-5 w-5 md:h-4 md:w-4" />
      </Button>
      
      <div className="w-px h-6 md:h-5 bg-border mx-0.5 md:mx-0.5" />
      
      {/* More Options Menu */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-11 w-11 md:h-7 md:w-7" title="More options">
            <MoreHorizontal className="h-5 w-5 md:h-4 md:w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {/* Text Color */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Palette className="h-4 w-4 mr-2" />
              Text Color
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-40">
              <div className="grid grid-cols-5 gap-1 p-2">
                {textColors.map((color) => (
                  <button
                    key={color.value}
                    className={cn(
                      'w-6 h-6 rounded border border-border hover:scale-110 transition-transform',
                      color.value === 'inherit' && 'bg-foreground'
                    )}
                    style={{ 
                      backgroundColor: color.value === 'inherit' ? undefined : color.value,
                    }}
                    onClick={() => handleFormat('color', color.value)}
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
                      color.value === 'transparent' && 'bg-background'
                    )}
                    style={{ backgroundColor: color.value === 'transparent' ? undefined : color.value }}
                    onClick={() => handleFormat('backgroundColor', color.value)}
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
                  onClick={() => handleFormat('fontSize', size.value)}
                  style={{ fontSize: size.value || undefined }}
                >
                  {size.name}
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
                  onClick={() => handleFormat('gradient', gradient.value)}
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
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          
          <DropdownMenuSeparator />
          
          {/* Case Transformations */}
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <CaseSensitive className="h-4 w-4 mr-2" />
              Case
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-40">
              <DropdownMenuItem onClick={() => handleFormat('uppercase')}>
                <ArrowUpAZ className="h-4 w-4 mr-2" />
                UPPERCASE
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFormat('lowercase')}>
                <ArrowDownAZ className="h-4 w-4 mr-2" />
                lowercase
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFormat('titleCase')}>
                <Type className="h-4 w-4 mr-2" />
                Title Case
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFormat('caseSwap')}>
                <CaseSensitive className="h-4 w-4 mr-2" />
                Swap Case
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          
          <DropdownMenuSeparator />
          
          {/* Clear Formatting */}
          <DropdownMenuItem onClick={() => handleFormat('clearFormat')}>
            Clear Formatting
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default TextFormatToolbar;
