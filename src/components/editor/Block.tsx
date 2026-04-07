'use client';

import React, { useState, useCallback, useRef, KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import { BlockHandle } from './BlockHandle';
import { ParagraphBlock } from './blocks/ParagraphBlock';
import { HeadingBlock } from './blocks/HeadingBlock';
import { ListBlock } from './blocks/ListBlock';
import { PageEmbedBlock } from './blocks/PageEmbedBlock';
import { VideoBlock } from './blocks/VideoBlock';
import { AudioBlock } from './blocks/AudioBlock';
import { ImageBlock } from './blocks/ImageBlock';
import type { Block, BlockType, BlockContent, BlockProperties } from '@/types';

interface BlockProps {
  block: Block;
  index: number;
  isHovered: boolean;
  isDragging: boolean;
  isFocused: boolean;
  onHover: (blockId: string | null) => void;
  onDragStart: (blockId: string) => void;
  onDragEnd: () => void;
  onFocus: (blockId: string) => void;
  onAddBlock: (afterBlockId: string, type?: BlockType) => void;
  onDeleteBlock: (blockId: string) => void;
  onUpdateBlock: (blockId: string, updates: Partial<Block>) => void;
  onDuplicateBlock: (blockId: string) => void;
  onConvertBlock: (blockId: string, newType: BlockType) => void;
  onConvertToPageEmbed?: (blockId: string, pageId: string) => void;
  onSlashCommand: (blockId: string, position: { x: number; y: number }) => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>, blockId: string) => void;
  onIndent?: () => void;
  onOutdent?: () => void;
  dragOverIndex?: number | null;
  isEditMode?: boolean;
  onEnterEditMode?: (blockId: string) => void;
  onAlignBlock?: (blockId: string, alignment: 'left' | 'center' | 'right' | 'justify') => void;
  onTextStyle?: (blockId: string, property: keyof BlockProperties, value: string) => void;
  onClearStyle?: (blockId: string) => void;
  onPropertiesChange?: (blockId: string, properties: BlockProperties) => void;
  dragOverHorizontal?: { blockId: string; side: 'left' | 'right' } | null;
  isInColumn?: boolean;
  isAnyDragging?: boolean;
  workspaceId?: string;
  currentPageId?: string;
  onPageClick?: (pageId: string) => void;
}

export function Block({
  block,
  index,
  isHovered,
  isDragging,
  isFocused,
  onHover,
  onDragStart,
  onDragEnd,
  onFocus,
  onAddBlock,
  onDeleteBlock,
  onUpdateBlock,
  onDuplicateBlock,
  onConvertBlock,
  onConvertToPageEmbed,
  onSlashCommand,
  onKeyDown,
  onIndent,
  onOutdent,
  dragOverIndex,
  isEditMode = false,
  onEnterEditMode,
  onAlignBlock,
  onTextStyle,
  onClearStyle,
  onPropertiesChange,
  dragOverHorizontal,
  isInColumn = false,
  isAnyDragging = false,
  workspaceId,
  currentPageId,
  onPageClick,
}: BlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const [isLocalDragging, setIsLocalDragging] = useState(false);

  // Handle drag start - called when dragging the entire block
  const handleDragStart = useCallback((e: React.DragEvent) => {
    // Don't start drag if in edit mode
    if (isEditMode) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', block.id);
    e.dataTransfer.effectAllowed = 'move';
    setIsLocalDragging(true);
    onDragStart(block.id);
  }, [block.id, onDragStart, isEditMode]);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setIsLocalDragging(false);
    onDragEnd();
  }, [onDragEnd]);

  // Handle double click to toggle edit mode
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isEditMode) {
      // Already in edit mode, exit and make draggable
      onEnterEditMode?.(''); // Empty string to exit edit mode
    } else {
      // Not in edit mode, enter edit mode
      onEnterEditMode?.(block.id);
      onFocus(block.id);
    }
  }, [block.id, onFocus, onEnterEditMode, isEditMode]);

  // Handle single click - could show visual feedback or prepare for drag
  const handleClick = useCallback((e: React.MouseEvent) => {
    // Single click does nothing special - drag is handled by native drag API
    // Just update hover state
    if (!isEditMode) {
      onHover(block.id);
    }
  }, [block.id, onHover, isEditMode]);

  // Handle content change
  const handleContentChange = useCallback((content: BlockContent) => {
    onUpdateBlock(block.id, { content });
  }, [block.id, onUpdateBlock]);

  // Handle focus
  const handleFocus = useCallback(() => {
    onFocus(block.id);
  }, [block.id, onFocus]);

  // Handle blur
  const handleBlur = useCallback(() => {
    // Blur handling can be added here if needed
  }, []);

  // Handle slash command
  const handleSlashCommand = useCallback(() => {
    if (blockRef.current) {
      const rect = blockRef.current.getBoundingClientRect();
      onSlashCommand(block.id, { x: rect.left, y: rect.bottom });
    }
  }, [block.id, onSlashCommand]);

  // Handle key down
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown(e, block.id);
  }, [block.id, onKeyDown]);

  // Handle text style change
  const handleTextStyle = useCallback((property: keyof BlockProperties, value: string) => {
    onTextStyle?.(block.id, property, value);
  }, [block.id, onTextStyle]);

  // Handle clear style
  const handleClearStyle = useCallback(() => {
    onClearStyle?.(block.id);
  }, [block.id, onClearStyle]);

  // Render block content based on type
  const renderBlockContent = () => {
    switch (block.type) {
      case 'paragraph':
        return (
          <ParagraphBlock
            blockId={block.id}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onSlashCommand={handleSlashCommand}
            blockProperties={block.properties}
          />
        );
      
      case 'heading1':
      case 'heading2':
      case 'heading3':
        return (
          <HeadingBlock
            blockId={block.id}
            blockType={block.type}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onSlashCommand={handleSlashCommand}
            blockProperties={block.properties}
          />
        );
      
      case 'bulletList':
      case 'numberedList':
      case 'todoList':
        return (
          <ListBlock
            blockId={block.id}
            blockType={block.type}
            content={block.content}
            index={index}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onSlashCommand={handleSlashCommand}
            onIndent={onIndent}
            onOutdent={onOutdent}
            onCheckedChange={(checked) => 
              onUpdateBlock(block.id, { 
                content: { ...block.content, checked } 
              })
            }
            blockProperties={block.properties}
          />
        );
      
      // Placeholder for other block types
      case 'divider':
        return (
          <hr className="border-t border-border my-2" />
        );
      
      case 'quote':
        return (
          <blockquote className="border-l-4 border-muted-foreground/20 pl-4 italic">
            <ParagraphBlock
              blockId={block.id}
              content={block.content}
              placeholder="Quote..."
              isFocused={isFocused}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onContentChange={handleContentChange}
              onKeyDown={handleKeyDown}
              onSlashCommand={handleSlashCommand}
              blockProperties={block.properties}
            />
          </blockquote>
        );
      
      case 'code':
        return (
          <pre className="bg-muted p-4 rounded-md font-mono text-sm overflow-x-auto">
            <ParagraphBlock
              blockId={block.id}
              content={block.content}
              placeholder="Code..."
              isFocused={isFocused}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onContentChange={handleContentChange}
              onKeyDown={handleKeyDown}
              onSlashCommand={handleSlashCommand}
              blockProperties={block.properties}
            />
          </pre>
        );
      
      case 'pageEmbed':
        return (
          <PageEmbedBlock
            blockId={block.id}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            workspaceId={workspaceId}
            onPageClick={onPageClick}
          />
        );
      
      case 'video':
        return (
          <VideoBlock
            blockId={block.id}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            workspaceId={workspaceId}
          />
        );
      
      case 'audio':
        return (
          <AudioBlock
            blockId={block.id}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            workspaceId={workspaceId}
          />
        );
      
      case 'image':
        return (
          <ImageBlock
            blockId={block.id}
            content={block.content}
            properties={block.properties}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            onPropertiesChange={(props) => onPropertiesChange?.(block.id, props)}
            workspaceId={workspaceId}
          />
        );
      
      default:
        return (
          <ParagraphBlock
            blockId={block.id}
            content={block.content}
            isFocused={isFocused}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onContentChange={handleContentChange}
            onKeyDown={handleKeyDown}
            onSlashCommand={handleSlashCommand}
            blockProperties={block.properties}
          />
        );
    }
  };

  // Check if this block is the target of a horizontal drop
  const isHorizontalDropTarget = dragOverHorizontal?.blockId === block.id;
  const horizontalDropSide = dragOverHorizontal?.side;

  return (
    <div
      ref={blockRef}
      data-block-id={block.id}
      data-block-index={index}
      draggable={!isEditMode}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDoubleClick={handleDoubleClick}
      onClick={handleClick}
      className={cn(
        'group relative py-1 rounded transition-colors duration-100',
        'select-none', // Prevent text selection during drag
        !isEditMode && 'cursor-grab active:cursor-grabbing',
        isEditMode && 'cursor-text',
        isHovered && !isDragging && 'bg-accent/50',
        isLocalDragging && 'opacity-50',
        // For blocks in columns, don't use negative margins
        isInColumn ? 'px-2 flex-1 min-w-0' : 'px-8 -mx-8',
        // Show border indicator when dragging over this block's position
        // But not for index 0 since the top indicator handles that
        isDragging && dragOverIndex === index && index > 0 && !isHorizontalDropTarget && 'border-t-2 border-foreground'
      )}
      onMouseEnter={() => onHover(block.id)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Vertical drop indicator on the left */}
      {isAnyDragging && isHorizontalDropTarget && horizontalDropSide === 'left' && (
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-foreground rounded -translate-x-1" />
      )}
      
      {/* Vertical drop indicator on the right */}
      {isAnyDragging && isHorizontalDropTarget && horizontalDropSide === 'right' && (
        <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-foreground rounded translate-x-1" />
      )}
      
      {/* Block Handle - Menu only, not for drag */}
      <BlockHandle
        blockId={block.id}
        blockType={block.type}
        blockProperties={block.properties}
        isDragging={isLocalDragging}
        isHovered={isHovered}
        onAddBlock={() => onAddBlock(block.id, 'paragraph')}
        onDeleteBlock={() => onDeleteBlock(block.id)}
        onDuplicateBlock={() => onDuplicateBlock(block.id)}
        onConvertBlock={(newType) => onConvertBlock(block.id, newType)}
        onConvertToPageEmbed={onConvertToPageEmbed ? (pageId) => onConvertToPageEmbed(block.id, pageId) : undefined}
        onAlignBlock={(alignment) => onAlignBlock?.(block.id, alignment)}
        onTextStyle={handleTextStyle}
        onClearStyle={handleClearStyle}
        workspaceId={workspaceId}
        currentPageId={currentPageId}
      />
      
      {/* Block Content - editable in edit mode */}
      <div 
        className={cn(
          'min-h-[1.5em]',
          !isEditMode && 'pointer-events-none', // Prevent interaction when not in edit mode
          block.properties?.alignment === 'center' && 'text-center',
          block.properties?.alignment === 'right' && 'text-right',
          block.properties?.alignment === 'justify' && 'text-justify'
        )}
      >
        {renderBlockContent()}
      </div>
    </div>
  );
}

export default Block;
