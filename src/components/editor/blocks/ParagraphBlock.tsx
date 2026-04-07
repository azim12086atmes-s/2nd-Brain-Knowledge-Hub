'use client';

import React, { useRef, useEffect, useCallback, KeyboardEvent, useLayoutEffect } from 'react';
import { cn } from '@/lib/utils';
import type { BlockContent, BlockProperties } from '@/types';
import type { FormatAction } from '../TextFormatToolbar';

interface ParagraphBlockProps {
  blockId: string;
  content: BlockContent;
  placeholder?: string;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onSlashCommand: () => void;
  blockProperties?: BlockProperties;
  onFormatAction?: (action: FormatAction, value?: string) => void;
}

export function ParagraphBlock({
  blockId,
  content,
  placeholder = "Type '/' for commands...",
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  blockProperties,
  onFormatAction,
}: ParagraphBlockProps) {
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
  const applyFormat = useCallback((action: FormatAction, value?: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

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
      case 'color':
        document.execCommand('foreColor', false, value);
        break;
      case 'backgroundColor':
        document.execCommand('hiliteColor', false, value);
        break;
      case 'fontSize': {
        if (value) {
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            
            if (!range.collapsed) {
              // Get the selected text
              const selectedText = sel.toString();
              
              // Delete the selected content (this removes all existing formatting)
              range.deleteContents();
              
              // Create a clean span with the new font size
              // Use inline-block with line-height: normal to prevent affecting parent line-height
              const span = document.createElement('span');
              span.style.fontSize = value;
              span.style.lineHeight = 'normal';
              span.style.display = 'inline-block';
              span.style.verticalAlign = 'text-bottom';
              span.textContent = selectedText;
              range.insertNode(span);
              
              // Restore selection to the new span
              range.selectNodeContents(span);
              sel.removeAllRanges();
              sel.addRange(range);
            }
          }
        } else {
          // Default size - remove font-size styling
          document.execCommand('removeFormat');
        }
        break;
      }
      case 'gradient':
        // For gradient, wrap selection in a span with gradient text
        if (value) {
          const selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            if (!range.collapsed) {
              const span = document.createElement('span');
              span.style.background = value;
              span.style.webkitBackgroundClip = 'text';
              span.style.backgroundClip = 'text';
              span.style.webkitTextFillColor = 'transparent';
              range.surroundContents(span);
            }
          }
        } else {
          // Remove gradient - this is tricky, we need to unwrap
          document.execCommand('removeFormat');
        }
        break;
      case 'uppercase':
      case 'lowercase':
      case 'titleCase':
      case 'caseSwap':
        // Transform case of selected text
        const selectedText = selection.toString();
        if (selectedText) {
          let transformed = selectedText;
          switch (action) {
            case 'uppercase':
              transformed = selectedText.toUpperCase();
              break;
            case 'lowercase':
              transformed = selectedText.toLowerCase();
              break;
            case 'titleCase':
              transformed = selectedText.replace(/\w\S*/g, txt => 
                txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
              );
              break;
            case 'caseSwap':
              transformed = selectedText.split('').map(char => 
                char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
              ).join('');
              break;
          }
          document.execCommand('insertText', false, transformed);
        }
        break;
      case 'clearFormat':
        document.execCommand('removeFormat');
        break;
    }
    
    // Trigger content change
    handleInput();
  }, [handleInput]);

  // Expose applyFormat to parent via ref or callback
  useEffect(() => {
    if (onFormatAction) {
      // Store the function reference for parent to call
      (editorRef.current as HTMLDivElement & { __applyFormat?: typeof applyFormat }).__applyFormat = applyFormat;
    }
  }, [onFormatAction, applyFormat]);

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
      data-block-type="paragraph"
      className={cn(
        'outline-none min-h-[24px] text-foreground',
        'empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground empty:before:pointer-events-none',
        isEmpty && 'before:content-[attr(data-placeholder)] before:text-muted-foreground before:pointer-events-none'
      )}
      style={{ lineHeight: '24px', ...getBlockStyle() }}
      data-placeholder={placeholder}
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

export default ParagraphBlock;
