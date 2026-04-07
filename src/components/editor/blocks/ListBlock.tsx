'use client';

import React, { useRef, useEffect, useCallback, KeyboardEvent, useLayoutEffect } from 'react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import type { BlockContent, BlockProperties } from '@/types';

interface ListBlockProps {
  blockId: string;
  blockType: 'bulletList' | 'numberedList' | 'todoList';
  content: BlockContent;
  index?: number; // For numbered lists
  indentLevel?: number;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onSlashCommand: () => void;
  onIndent?: () => void;
  onOutdent?: () => void;
  onCheckedChange?: (checked: boolean) => void;
  blockProperties?: BlockProperties;
}

const listPlaceholders: Record<'bulletList' | 'numberedList' | 'todoList', string> = {
  bulletList: 'List item',
  numberedList: 'List item',
  todoList: 'To-do',
};

export function ListBlock({
  blockId,
  blockType,
  content,
  index = 1,
  indentLevel = 0,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  onIndent,
  onOutdent,
  onCheckedChange,
  blockProperties,
}: ListBlockProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);
  const isInternalChangeRef = useRef(false);

  // Get plain text from content
  const getText = useCallback(() => {
    if (content.text) return content.text;
    if (content.richText) {
      return content.richText.map(seg => seg.text).join('');
    }
    return '';
  }, [content]);

  // Initialize content on mount and when block changes (but not during typing)
  const contentText = getText();
  const blockIdRef = useRef(blockId);
  
  useLayoutEffect(() => {
    // Only sync if this is a different block OR if text changed externally
    if (editorRef.current) {
      const blockChanged = blockIdRef.current !== blockId;
      
      if (blockChanged) {
        // Block changed, sync the content
        blockIdRef.current = blockId;
        editorRef.current.innerText = contentText;
        return;
      }
      
      // Check if this is an external change (not from typing)
      if (!isInternalChangeRef.current) {
        const currentDomText = editorRef.current.innerText;
        if (currentDomText !== contentText) {
          editorRef.current.innerText = contentText;
        }
      }
    }
    
    // Reset internal change flag after sync
    isInternalChangeRef.current = false;
  }, [blockId, contentText]);

  // Handle focus
  useEffect(() => {
    if (isFocused && editorRef.current) {
      editorRef.current.focus();
    }
  }, [isFocused]);

  // Handle input changes
  const handleInput = useCallback(() => {
    if (!editorRef.current || isComposingRef.current) return;
    
    const text = editorRef.current.innerText;
    isInternalChangeRef.current = true;
    onContentChange({ ...content, text });
  }, [content, onContentChange]);

  // Apply format to selected text
  const applyFormat = useCallback((action: string) => {
    switch (action) {
      case 'bold':
        document.execCommand('bold');
        break;
      case 'italic':
        document.execCommand('italic');
        break;
      case 'underline':
        document.execCommand('underline');
        break;
      case 'strikethrough':
        document.execCommand('strikeThrough');
        break;
    }
    handleInput();
  }, [handleInput]);

  // Handle key down
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    // Handle Tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        onOutdent?.();
      } else {
        onIndent?.();
      }
      return;
    }
    
    // Handle slash command
    if (e.key === '/' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const text = editorRef.current?.innerText || '';
      if (text.length === 0) {
        e.preventDefault();
        onSlashCommand();
        return;
      }
    }
    
    // Handle formatting shortcuts
    if (e.key === 'b' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      applyFormat('bold');
      return;
    }
    
    if (e.key === 'i' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      applyFormat('italic');
      return;
    }
    
    if (e.key === 'u' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      applyFormat('underline');
      return;
    }
    
    if (e.key === 's' && (e.ctrlKey || e.metaKey) && e.shiftKey) {
      e.preventDefault();
      applyFormat('strikethrough');
      return;
    }

    onKeyDown(e);
  }, [onKeyDown, onSlashCommand, onIndent, onOutdent, applyFormat]);

  // Handle composition events
  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false;
    handleInput();
  }, [handleInput]);

  // Handle paste
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  }, []);

  const text = contentText;
  const isEmpty = text.length === 0;

  // Build inline styles from block properties
  const getBlockStyle = (): React.CSSProperties => {
    const style: React.CSSProperties = {};
    
    if (blockProperties?.color && blockProperties.color !== 'inherit') {
      style.color = blockProperties.color;
    }
    if (blockProperties?.backgroundColor && blockProperties.backgroundColor !== 'transparent') {
      style.backgroundColor = blockProperties.backgroundColor;
    }
    if (blockProperties?.fontSize) {
      style.fontSize = blockProperties.fontSize;
    }
    if (blockProperties?.fontWeight) {
      style.fontWeight = blockProperties.fontWeight;
    }
    if (blockProperties?.fontStyle) {
      style.fontStyle = blockProperties.fontStyle as 'normal' | 'italic';
    }
    if (blockProperties?.textDecoration) {
      style.textDecoration = blockProperties.textDecoration as React.CSSProperties['textDecoration'];
    }
    if (blockProperties?.gradient) {
      style.background = blockProperties.gradient;
      style.WebkitBackgroundClip = 'text';
      style.backgroundClip = 'text';
      style.WebkitTextFillColor = 'transparent';
    }
    
    return style;
  };

  // Render bullet or number marker
  const renderMarker = () => {
    if (blockType === 'bulletList') {
      return (
        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-current" />
        </span>
      );
    }
    
    if (blockType === 'numberedList') {
      return (
        <span className="flex-shrink-0 w-5 text-muted-foreground text-sm">
          {index}.
        </span>
      );
    }
    
    if (blockType === 'todoList') {
      return (
        <Checkbox
          checked={content.checked || false}
          onCheckedChange={(checked) => onCheckedChange?.(checked as boolean)}
          className="flex-shrink-0 mt-0.5"
        />
      );
    }
    
    return null;
  };

  return (
    <div
      className={cn(
        'flex items-start gap-1',
        indentLevel > 0 && 'ml-6'
      )}
      style={{ marginLeft: indentLevel * 24 }}
    >
      {renderMarker()}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-block-id={blockId}
        data-block-type={blockType}
        className={cn(
          'flex-1 outline-none min-h-[24px] text-foreground',
          blockType === 'todoList' && content.checked && 'text-muted-foreground line-through',
          'empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground empty:before:pointer-events-none',
          isEmpty && 'before:content-[attr(data-placeholder)] before:text-muted-foreground before:pointer-events-none'
        )}
        style={{ lineHeight: '1.5', ...getBlockStyle() }}
        data-placeholder={listPlaceholders[blockType]}
        onInput={handleInput}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onPaste={handlePaste}
      />
    </div>
  );
}

export default ListBlock;
