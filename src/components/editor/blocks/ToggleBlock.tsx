'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';
import type { BlockContent, BlockProperties } from '@/types';

interface ToggleBlockProps {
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

export function ToggleBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  blockProperties,
}: ToggleBlockProps) {
  const [isCollapsed, setIsCollapsed] = useState(content.collapsed ?? true);
  const [headerText, setHeaderText] = useState(content.text || '');
  const [bodyText, setBodyText] = useState(content.caption || '');

  // Handle toggle collapse
  const handleToggle = useCallback(() => {
    const newCollapsed = !isCollapsed;
    setIsCollapsed(newCollapsed);
    onContentChange({
      ...content,
      collapsed: newCollapsed,
      text: headerText,
      caption: bodyText,
    });
  }, [isCollapsed, content, headerText, bodyText, onContentChange]);

  // Handle header text change
  const handleHeaderChange = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.textContent || '';
    setHeaderText(newText);
    onContentChange({
      ...content,
      text: newText,
      caption: bodyText,
      collapsed: isCollapsed,
    });
  }, [content, bodyText, isCollapsed, onContentChange]);

  // Handle body text change
  const handleBodyChange = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.textContent || '';
    setBodyText(newText);
    onContentChange({
      ...content,
      text: headerText,
      caption: newText,
      collapsed: isCollapsed,
    });
  }, [content, headerText, isCollapsed, onContentChange]);

  // Handle key down for header
  const handleHeaderKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      setIsCollapsed(false);
      // Focus the body content
      const bodyElement = document.querySelector(`[data-toggle-body="${blockId}"]`) as HTMLElement;
      bodyElement?.focus();
    } else if (e.key === 'ArrowRight' && !isCollapsed) {
      // Move cursor to body when expanded
      const bodyElement = document.querySelector(`[data-toggle-body="${blockId}"]`) as HTMLElement;
      bodyElement?.focus();
    }
    onKeyDown?.(e);
  }, [blockId, isCollapsed, onKeyDown]);

  // Handle key down for body
  const handleBodyKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Backspace' && bodyText === '') {
      // Collapse when backspace on empty body
      setIsCollapsed(true);
      const headerElement = document.querySelector(`[data-toggle-header="${blockId}"]`) as HTMLElement;
      headerElement?.focus();
    }
    onKeyDown?.(e);
  }, [bodyText, blockId, onKeyDown]);

  // Handle slash command
  const handleSlashKey = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '/' && onSlashCommand) {
      onSlashCommand();
    }
  }, [onSlashCommand]);

  return (
    <div className="group/toggle rounded-md">
      {/* Toggle Header */}
      <div className="flex items-start gap-1">
        {/* Chevron Toggle Button */}
        <button
          onClick={handleToggle}
          className={cn(
            'flex-shrink-0 w-5 h-5 flex items-center justify-center rounded',
            'text-muted-foreground hover:text-foreground hover:bg-muted/50',
            'transition-all duration-200',
            'mt-0.5'
          )}
        >
          <ChevronRight
            className={cn(
              'w-4 h-4 transition-transform duration-200',
              !isCollapsed && 'rotate-90'
            )}
          />
        </button>

        {/* Header Content */}
        <div
          data-toggle-header={blockId}
          contentEditable
          suppressContentEditableWarning
          onInput={handleHeaderChange}
          onKeyDown={(e) => {
            handleHeaderKeyDown(e);
            handleSlashKey(e);
          }}
          onFocus={onFocus}
          onBlur={onBlur}
          className={cn(
            'flex-1 outline-none min-h-[1.5em]',
            'text-foreground',
            !headerText && 'text-muted-foreground',
            blockProperties?.color && `text-[${blockProperties.color}]`
          )}
          style={{
            color: blockProperties?.color as string | undefined,
          }}
        >
          {headerText || 'Toggle'}
        </div>
      </div>

      {/* Toggle Body */}
      {!isCollapsed && (
        <div
          className={cn(
            'ml-6 pl-3 border-l-2 border-muted-foreground/20',
            'animate-in slide-in-from-top-1 duration-200'
          )}
        >
          <div
            data-toggle-body={blockId}
            contentEditable
            suppressContentEditableWarning
            onInput={handleBodyChange}
            onKeyDown={handleBodyKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            className={cn(
              'outline-none min-h-[1.5em] py-1',
              'text-muted-foreground',
              !bodyText && 'text-muted-foreground/50'
            )}
          >
            {bodyText || 'Empty toggle. Click to add content.'}
          </div>
        </div>
      )}
    </div>
  );
}

export default ToggleBlock;
