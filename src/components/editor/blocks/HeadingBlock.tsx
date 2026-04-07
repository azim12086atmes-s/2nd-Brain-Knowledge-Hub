'use client';

import React, { useRef, useEffect, useCallback, KeyboardEvent, useLayoutEffect } from 'react';
import { cn } from '@/lib/utils';
import type { BlockContent, BlockProperties } from '@/types';

interface HeadingBlockProps {
  blockId: string;
  blockType: 'heading1' | 'heading2' | 'heading3';
  content: BlockContent;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onSlashCommand: () => void;
  blockProperties?: BlockProperties;
}

const headingStyles: Record<'heading1' | 'heading2' | 'heading3', {
  className: string;
  placeholder: string;
  tag: 'h1' | 'h2' | 'h3';
  lineHeight: string;
  minHeight: string;
}> = {
  heading1: {
    className: 'text-4xl font-bold',
    placeholder: 'Heading 1',
    tag: 'h1',
    lineHeight: '1.2',
    minHeight: '36px',
  },
  heading2: {
    className: 'text-2xl font-semibold',
    placeholder: 'Heading 2',
    tag: 'h2',
    lineHeight: '1.3',
    minHeight: '28px',
  },
  heading3: {
    className: 'text-xl font-medium',
    placeholder: 'Heading 3',
    tag: 'h3',
    lineHeight: '1.4',
    minHeight: '24px',
  },
};

export function HeadingBlock({
  blockId,
  blockType,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  blockProperties,
}: HeadingBlockProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);
  const isInternalChangeRef = useRef(false);
  const style = headingStyles[blockType];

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
    // Handle slash command - trigger on any '/' key press
    if (e.key === '/' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // Don't prevent default - let the '/' be typed first
      // Trigger slash command after a small delay
      setTimeout(() => {
        onSlashCommand();
      }, 0);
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
  }, [onKeyDown, onSlashCommand, applyFormat]);

  // Handle composition events (for IME input)
  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(() => {
    isComposingRef.current = false;
    handleInput();
  }, [handleInput]);

  // Handle paste - strip formatting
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

  return (
    <div
      ref={editorRef}
      contentEditable
      suppressContentEditableWarning
      data-block-id={blockId}
      data-block-type={blockType}
      className={cn(
        'outline-none text-foreground',
        style.className,
        'empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/50 empty:before:pointer-events-none',
        isEmpty && 'before:content-[attr(data-placeholder)] before:text-muted-foreground/50 before:pointer-events-none'
      )}
      style={{ lineHeight: style.lineHeight, minHeight: style.minHeight, ...getBlockStyle() }}
      data-placeholder={style.placeholder}
      onInput={handleInput}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={handleKeyDown}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onPaste={handlePaste}
    />
  );
}

export default HeadingBlock;
