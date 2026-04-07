'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import {
  ChevronDown,
  Palette,
  X,
  Square,
  Check,
} from 'lucide-react';
import type { Page } from '@/types';

interface PageHeaderProps {
  page: Page;
  onUpdatePage: (pageId: string, updates: Partial<Page>) => void;
  className?: string;
}

// Background color presets
const headerBackgroundPresets = [
  { name: 'None (Transparent)', value: 'transparent' },
  { name: 'White', value: '#ffffff' },
  { name: 'Light Gray', value: '#f5f5f5' },
  { name: 'Dark Gray', value: '#374151' },
  { name: 'Black', value: '#1f2937' },
  { name: 'Slate', value: '#64748b' },
  { name: 'Cream', value: '#fef7ed' },
  { name: 'Blue Tint', value: '#eff6ff' },
  { name: 'Green Tint', value: '#f0fdf4' },
  { name: 'Yellow Tint', value: '#fefce8' },
];

export function PageHeader({ page, onUpdatePage, className }: PageHeaderProps) {
  const [headerBg, setHeaderBg] = useState<string>(page.headerBackground || 'transparent');

  const handleBgChange = (value: string) => {
    setHeaderBg(value);
    onUpdatePage(page.id, { headerBackground: value });
  };

  const handleIconChange = () => {
    const emoji = prompt('Enter an emoji for the page icon:', page.icon || '📄');
    if (emoji !== null) {
      onUpdatePage(page.id, { icon: emoji });
    }
  };

  return (
    <div 
      className={cn(
        'px-16 py-8 transition-colors duration-200',
        className
      )}
      style={{ 
        backgroundColor: headerBg === 'transparent' ? undefined : headerBg,
      }}
    >
      {/* Page Icon */}
      <div className="mb-2">
        <button
          onClick={handleIconChange}
          className="text-6xl hover:bg-muted/50 rounded-lg p-2 transition-colors"
        >
          {page.icon || '📄'}
        </button>
      </div>

      {/* Page Title and Controls */}
      <div className="flex items-start gap-2">
        {/* Title */}
        <h1
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => {
            const newTitle = e.currentTarget.textContent?.trim() || 'Untitled';
            onUpdatePage(page.id, { title: newTitle });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          className="text-4xl font-bold outline-none bg-transparent border-none focus:outline-none flex-1"
        >
          {page.title}
        </h1>

        {/* Header Background Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
            >
              <Palette className="h-4 w-4 mr-1" />
              Header
              <ChevronDown className="h-3 w-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Palette className="h-4 w-4 mr-2" />
                Background
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-48 max-h-64 overflow-y-auto">
                {headerBackgroundPresets.map((preset) => (
                  <DropdownMenuItem
                    key={preset.value}
                    onClick={() => handleBgChange(preset.value)}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      {preset.value === 'transparent' ? (
                        <X className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <div 
                          className="h-4 w-4 rounded border border-border"
                          style={{ backgroundColor: preset.value }}
                        />
                      )}
                      <span>{preset.name}</span>
                    </div>
                    {headerBg === preset.value && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => handleBgChange('transparent')}>
              <X className="h-4 w-4 mr-2" />
              Remove Background
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export default PageHeader;
