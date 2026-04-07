'use client';

import React, { useCallback, useRef, useState, KeyboardEvent, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Block } from './Block';
import { TextFormatToolbar, FormatAction } from './TextFormatToolbar';
import { SlashCommand } from './SlashCommand';
import { useEditorStore } from '@/store/editorStore';
import type { Block as BlockType, BlockType as BlockTypeEnum, BlockContent, BlockProperties } from '@/types';

// Utility function to generate unique IDs
function generateId(): string {
  return `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

interface BlockEditorProps {
  pageId: string;
  initialBlocks?: BlockType[];
  className?: string;
  readOnly?: boolean;
  onBlocksChange?: (blocks: BlockType[]) => void;
  onBlocksSaved?: () => void; // Called when blocks are saved to backend
  workspaceId?: string;
  onPageClick?: (pageId: string) => void;
}

// Create a default empty block
function createEmptyBlock(pageId: string, order: number, type: BlockTypeEnum = 'paragraph'): BlockType {
  return {
    id: generateId(),
    pageId,
    type,
    content: { text: '' },
    properties: {},
    parentId: null,
    order,
    isDeleted: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function BlockEditor({
  pageId,
  initialBlocks = [],
  className,
  readOnly = false,
  onBlocksChange,
  onBlocksSaved,
  workspaceId,
  onPageClick,
}: BlockEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragOverIndexRef = useRef<number | null>(null);
  const isInitializedRef = useRef(false);
  
  // Local state for blocks
  const [localBlocks, setLocalBlocks] = useState<BlockType[]>(() => {
    if (initialBlocks.length > 0) {
      return initialBlocks;
    }
    // Create initial empty block if no blocks
    return [createEmptyBlock(pageId, 0)];
  });

  const [hoveredBlockId, setHoveredBlockId] = useState<string | null>(null);
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [editModeBlockId, setEditModeBlockId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dragOverHorizontal, setDragOverHorizontal] = useState<{ blockId: string; side: 'left' | 'right' } | null>(null);
  const [savingBlockIds, setSavingBlockIds] = useState<Set<string>>(new Set());

  // Slash command state
  const [slashCommandOpen, setSlashCommandOpen] = useState(false);
  const [slashCommandPosition, setSlashCommandPosition] = useState({ x: 0, y: 0 });
  const [slashCommandBlockId, setSlashCommandBlockId] = useState<string | null>(null);

  // Sync with initial blocks when they change (e.g., page switch)
  useEffect(() => {
    if (initialBlocks.length > 0) {
      setLocalBlocks(initialBlocks);
      isInitializedRef.current = true;
    }
  }, [initialBlocks]);

  // Save block to backend
  const saveBlockToBackend = useCallback(async (block: BlockType, isNew: boolean = false) => {
    try {
      setSavingBlockIds(prev => new Set(prev).add(block.id));
      
      const url = isNew ? '/api/blocks' : `/api/blocks/${block.id}`;
      const method = isNew ? 'POST' : 'PUT';
      
      // For new blocks, we need to use the actual block ID from the response
      const body = isNew ? {
        pageId: block.pageId,
        type: block.type,
        content: block.content,
        properties: block.properties,
        order: block.order,
      } : {
        type: block.type,
        content: block.content,
        properties: block.properties,
        order: block.order,
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      
      if (isNew && data.block) {
        // Update local block with the real ID from database
        setLocalBlocks(prev => prev.map(b => 
          b.id === block.id ? { ...b, id: data.block.id } : b
        ));
      }
      
      // Always sync graph on any block save - rebuildFromPages will correctly
      // rebuild all edges from scratch. This handles:
      // - pageEmbed blocks added/changed/removed
      // - Wiki links [[page]] added OR removed
      // - Block type changes that affect references
      onBlocksSaved?.();
    } catch (error) {
      console.error('Failed to save block:', error);
    } finally {
      setSavingBlockIds(prev => {
        const next = new Set(prev);
        next.delete(block.id);
        return next;
      });
    }
  }, [onBlocksSaved]);

  // Delete block from backend
  const deleteBlockFromBackend = useCallback(async (blockId: string) => {
    try {
      // Only delete from backend if it's not a client-generated ID
      if (!blockId.startsWith('block-')) {
        await fetch(`/api/blocks/${blockId}`, { method: 'DELETE' });
      }
    } catch (error) {
      console.error('Failed to delete block:', error);
    }
  }, []);

  // Get block index by ID
  const getBlockIndex = useCallback((blockId: string) => {
    return localBlocks.findIndex(b => b.id === blockId);
  }, [localBlocks]);

  // Notify parent of changes
  const notifyChange = useCallback((blocks: BlockType[]) => {
    onBlocksChange?.(blocks);
  }, [onBlocksChange]);

  // Add a new block
  const handleAddBlock = useCallback((afterBlockId: string, type: BlockTypeEnum = 'paragraph') => {
    const afterIndex = getBlockIndex(afterBlockId);
    const newBlock = createEmptyBlock(pageId, afterIndex + 1, type);
    
    setLocalBlocks(prev => {
      const newBlocks = [...prev];
      newBlocks.splice(afterIndex + 1, 0, newBlock);
      // Update order values
      const updated = newBlocks.map((block, index) => ({
        ...block,
        order: index,
      }));
      notifyChange(updated);
      return updated;
    });
    
    // Save to backend
    saveBlockToBackend(newBlock, true);
    
    // Focus the new block
    setFocusedBlockId(newBlock.id);
  }, [pageId, getBlockIndex, notifyChange, saveBlockToBackend]);

  // Delete a block
  const handleDeleteBlock = useCallback((blockId: string) => {
    // Delete from backend first
    deleteBlockFromBackend(blockId);
    
    setLocalBlocks(prev => {
      if (prev.length === 1) {
        // Don't delete the last block, just clear it
        const cleared = [{ ...prev[0], content: { text: '' } }];
        notifyChange(cleared);
        return cleared;
      }
      
      const index = prev.findIndex(b => b.id === blockId);
      const newBlocks = prev.filter(b => b.id !== blockId);
      
      // Focus previous block or next block
      if (newBlocks.length > 0) {
        const focusIndex = Math.max(0, index - 1);
        setFocusedBlockId(newBlocks[focusIndex].id);
      }
      
      const updated = newBlocks.map((block, i) => ({ ...block, order: i }));
      notifyChange(updated);
      return updated;
    });
    
    // Always sync graph on block deletion - we can't reliably know if the
    // database version had wiki links or pageEmbed references since local
    // state might be out of sync (debounced saves, race conditions, etc.)
    // The rebuildFromPages will correctly handle this by rebuilding from
    // the actual database state.
    onBlocksSaved?.();
  }, [localBlocks, notifyChange, deleteBlockFromBackend, onBlocksSaved]);

  // Update a block (with debounced save)
  const handleUpdateBlock = useCallback((blockId: string, updates: Partial<BlockType>) => {
    setLocalBlocks(prev => {
      const updated = prev.map(block =>
        block.id === blockId
          ? { ...block, ...updates, updatedAt: new Date() }
          : block
      );
      notifyChange(updated);
      
      // Find the updated block and save to backend
      const updatedBlock = updated.find(b => b.id === blockId);
      if (updatedBlock) {
        // Debounce: save after a short delay
        setTimeout(() => {
          saveBlockToBackend(updatedBlock, false);
        }, 500);
      }
      
      return updated;
    });
  }, [notifyChange, saveBlockToBackend]);

  // Duplicate a block
  const handleDuplicateBlock = useCallback((blockId: string) => {
    const index = getBlockIndex(blockId);
    const block = localBlocks[index];
    
    if (!block) return;
    
    const newBlock: BlockType = {
      ...block,
      id: generateId(), // New client ID
      order: index + 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    setLocalBlocks(prev => {
      const newBlocks = [...prev];
      newBlocks.splice(index + 1, 0, newBlock);
      const updated = newBlocks.map((b, i) => ({ ...b, order: i }));
      notifyChange(updated);
      return updated;
    });
    
    // Save to backend
    saveBlockToBackend(newBlock, true);
    setFocusedBlockId(newBlock.id);
  }, [localBlocks, getBlockIndex, notifyChange, saveBlockToBackend]);

  // Convert block type
  const handleConvertBlock = useCallback((blockId: string, newType: BlockTypeEnum) => {
    handleUpdateBlock(blockId, { type: newType });
  }, [handleUpdateBlock]);

  // Convert block to page embed with a specific page
  const handleConvertToPageEmbed = useCallback((blockId: string, pageId: string) => {
    handleUpdateBlock(blockId, {
      type: 'pageEmbed',
      content: {
        pageId,
        viewType: 'card',
        config: {},
      },
    });
  }, [handleUpdateBlock]);

  // Align block
  const handleAlignBlock = useCallback((blockId: string, alignment: 'left' | 'center' | 'right' | 'justify') => {
    handleUpdateBlock(blockId, {
      properties: {
        ...localBlocks.find(b => b.id === blockId)?.properties,
        alignment,
      },
    });
  }, [localBlocks, handleUpdateBlock]);

  // Handle text style change (block-level formatting)
  const handleTextStyle = useCallback((blockId: string, property: keyof BlockProperties, value: string) => {
    const block = localBlocks.find(b => b.id === blockId);
    if (!block) return;
    
    handleUpdateBlock(blockId, {
      properties: {
        ...block.properties,
        [property]: value,
      },
    });
  }, [localBlocks, handleUpdateBlock]);

  // Handle clear style (reset all formatting)
  const handleClearStyle = useCallback((blockId: string) => {
    const block = localBlocks.find(b => b.id === blockId);
    if (!block) return;
    
    // Keep alignment but clear other text formatting
    const { alignment, columnGroupId, columnOrder } = block.properties;
    handleUpdateBlock(blockId, {
      properties: {
        alignment,
        columnGroupId,
        columnOrder,
      },
    });
  }, [localBlocks, handleUpdateBlock]);

  // Handle format action from floating toolbar (selected text formatting)
  const handleFormatAction = useCallback((action: FormatAction, value?: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    // Apply the format using execCommand for rich text editing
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
        if (value) {
          document.execCommand('foreColor', false, value);
        }
        break;
      case 'backgroundColor':
        if (value) {
          document.execCommand('hiliteColor', false, value);
        }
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
        if (value) {
          const sel = window.getSelection();
          if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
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
          document.execCommand('removeFormat');
        }
        break;
      case 'uppercase':
      case 'lowercase':
      case 'titleCase':
      case 'caseSwap':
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
  }, []);

  // Handle slash command
  const handleSlashCommand = useCallback((blockId: string, position: { x: number; y: number }) => {
    setSlashCommandBlockId(blockId);
    setSlashCommandPosition(position);
    setSlashCommandOpen(true);
  }, []);

  // Handle slash command selection
  const handleSlashCommandSelect = useCallback((type: BlockTypeEnum, pageId?: string) => {
    setSlashCommandOpen(false);
    setSlashCommandBlockId(null);

    if (!slashCommandBlockId) return;

    if (type === 'pageEmbed' && pageId) {
      // Convert current block to pageEmbed with selected page
      handleUpdateBlock(slashCommandBlockId, {
        type: 'pageEmbed',
        content: {
          pageId,
          viewType: 'card',
          config: {},
        },
      });
    } else {
      // Convert to other block type
      handleConvertBlock(slashCommandBlockId, type);
    }
  }, [slashCommandBlockId, handleUpdateBlock, handleConvertBlock]);

  // Handle slash command close
  const handleSlashCommandClose = useCallback(() => {
    setSlashCommandOpen(false);
    setSlashCommandBlockId(null);
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent<HTMLDivElement>, blockId: string) => {
    const index = getBlockIndex(blockId);
    const block = localBlocks[index];
    
    switch (e.key) {
      case 'Enter':
        if (!e.shiftKey) {
          e.preventDefault();
          // Create new block of same type for lists, otherwise paragraph
          const newType: BlockTypeEnum = 
            ['bulletList', 'numberedList', 'todoList'].includes(block?.type || '')
              ? block.type
              : 'paragraph';
          handleAddBlock(blockId, newType);
        }
        break;
        
      case 'Backspace':
        // If block is empty and not the only block, delete it
        const blockContent = block?.content;
        const isEmpty = !blockContent?.text || blockContent.text.length === 0;
        if (isEmpty && localBlocks.length > 1) {
          e.preventDefault();
          handleDeleteBlock(blockId);
        }
        break;
        
      case 'ArrowUp':
        if (index > 0) {
          e.preventDefault();
          setFocusedBlockId(localBlocks[index - 1].id);
        }
        break;
        
      case 'ArrowDown':
        if (index < localBlocks.length - 1) {
          e.preventDefault();
          setFocusedBlockId(localBlocks[index + 1].id);
        }
        break;
    }
  }, [localBlocks, getBlockIndex, handleAddBlock, handleDeleteBlock]);

  // Handle drag start
  const handleDragStart = useCallback((blockId: string) => {
    setIsDragging(true);
    setDraggedBlockId(blockId);
    // Exit edit mode when starting drag
    setEditModeBlockId(null);
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    setDraggedBlockId(null);
    setDragOverIndex(null);
    setDragOverHorizontal(null);
  }, []);

  // Handle entering/exiting edit mode
  const handleEnterEditMode = useCallback((blockId: string) => {
    if (blockId === '') {
      // Exit edit mode
      setEditModeBlockId(null);
    } else {
      setEditModeBlockId(blockId);
    }
  }, []);

  // Handle focus - also enters edit mode for backward compatibility
  const handleFocus = useCallback((blockId: string) => {
    setFocusedBlockId(blockId);
    // When focusing via keyboard/tab, also enter edit mode
    setEditModeBlockId(blockId);
  }, []);

  // Handle drag over container
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    // Calculate drop position based on mouse position
    if (containerRef.current) {
      const blockElements = containerRef.current.querySelectorAll('[data-block-id]');
      let newDropIndex = localBlocks.length;
      let newHorizontalDrop: { blockId: string; side: 'left' | 'right' } | null = null;
      
      // Find the block that the mouse is currently over
      let closestBlock: { element: Element; index: number; rect: DOMRect } | null = null;
      
      blockElements.forEach((el, idx) => {
        const blockRect = el.getBoundingClientRect();
        
        // Check if mouse is vertically within this block
        if (e.clientY >= blockRect.top && e.clientY <= blockRect.bottom) {
          // Check if this is the closest block horizontally
          if (!closestBlock || 
              Math.abs(e.clientX - (blockRect.left + blockRect.width / 2)) < 
              Math.abs(e.clientX - (closestBlock.rect.left + closestBlock.rect.width / 2))) {
            closestBlock = { element: el, index: idx, rect: blockRect };
          }
        }
      });
      
      if (closestBlock) {
        const { element, index, rect } = closestBlock;
        const blockId = element.getAttribute('data-block-id') || '';
        
        // Calculate horizontal position within the block
        const relativeX = e.clientX - rect.left;
        const horizontalThreshold = rect.width * 0.25; // 25% from edges
        
        if (relativeX < horizontalThreshold) {
          // Left side - show vertical line on left
          newHorizontalDrop = { blockId, side: 'left' };
          newDropIndex = index;
        } else if (relativeX > rect.width - horizontalThreshold) {
          // Right side - show vertical line on right
          newHorizontalDrop = { blockId, side: 'right' };
          newDropIndex = index;
        } else {
          // Middle area - show horizontal line (vertical drop)
          const blockMiddle = rect.top + rect.height / 2;
          if (e.clientY < blockMiddle) {
            newDropIndex = index;
          } else {
            newDropIndex = index + 1;
          }
        }
      } else {
        // Mouse is not over any block, find the position based on Y coordinate
        blockElements.forEach((el, idx) => {
          const blockRect = el.getBoundingClientRect();
          const blockMiddle = blockRect.top + blockRect.height / 2;
          
          if (e.clientY < blockMiddle) {
            newDropIndex = Math.min(newDropIndex, idx);
          }
        });
      }
      
      setDragOverIndex(newDropIndex);
      setDragOverHorizontal(newHorizontalDrop);
    }
  }, [localBlocks.length]);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    const draggedId = e.dataTransfer.getData('text/plain');
    if (!draggedId || dragOverIndex === null) return;
    
    const fromIndex = getBlockIndex(draggedId);
    const draggedBlock = localBlocks.find(b => b.id === draggedId);
    
    // Handle horizontal drop (side by side arrangement)
    if (dragOverHorizontal && dragOverHorizontal.blockId !== draggedId) {
      const targetBlock = localBlocks.find(b => b.id === dragOverHorizontal.blockId);
      
      if (targetBlock && draggedBlock) {
        // Check if target is already in a column group
        const existingColumnGroupId = (targetBlock.properties as Record<string, unknown>)?.columnGroupId as string | undefined;
        const columnGroupId = existingColumnGroupId || `col-${Date.now()}`;
        
        // Get existing column blocks count for ordering
        const existingColumnBlocks = localBlocks.filter(
          b => (b.properties as Record<string, unknown>)?.columnGroupId === existingColumnGroupId
        );
        const maxOrder = Math.max(...existingColumnBlocks.map(
          b => (b.properties as Record<string, unknown>)?.columnOrder as number || 0
        ), -1);
        
        // Remove dragged block from its old column group
        const oldColumnGroupId = (draggedBlock.properties as Record<string, unknown>)?.columnGroupId as string | undefined;
        let blocksToUpdate = [...localBlocks];
        
        // If dragged block was in a column group, handle cleanup
        if (oldColumnGroupId && oldColumnGroupId !== columnGroupId) {
          const oldColumnBlocks = blocksToUpdate.filter(
            b => (b.properties as Record<string, unknown>)?.columnGroupId === oldColumnGroupId
          );
          
          // If only one block remains in old group, dissolve it
          if (oldColumnBlocks.length === 2) {
            blocksToUpdate = blocksToUpdate.map(block => {
              const props = block.properties as Record<string, unknown> || {};
              if (props.columnGroupId === oldColumnGroupId) {
                const { columnGroupId: _, columnOrder: __, ...restProps } = props;
                return { ...block, properties: restProps };
              }
              return block;
            });
          }
        }
        
        // Update both blocks
        const updatedBlocks = blocksToUpdate.map(block => {
          if (block.id === targetBlock.id && !existingColumnGroupId) {
            // Target block - only update if not already in a column
            return {
              ...block,
              properties: {
                ...block.properties,
                columnGroupId,
                columnOrder: dragOverHorizontal.side === 'left' ? 1 : 0,
              },
            };
          }
          if (block.id === draggedId) {
            // Dragged block - add to column
            return {
              ...block,
              properties: {
                ...block.properties,
                columnGroupId,
                columnOrder: dragOverHorizontal.side === 'left' ? 0 : maxOrder + 1,
              },
            };
          }
          return block;
        });
        
        // Move dragged block next to target block
        const targetIndex = updatedBlocks.findIndex(b => b.id === targetBlock.id);
        const currentDraggedIndex = updatedBlocks.findIndex(b => b.id === draggedId);
        const [movedBlock] = updatedBlocks.splice(currentDraggedIndex, 1);
        const insertIndex = currentDraggedIndex < targetIndex ? targetIndex : targetIndex + 1;
        updatedBlocks.splice(insertIndex, 0, movedBlock);
        
        const finalBlocks = updatedBlocks.map((block, index) => ({
          ...block,
          order: index,
        }));
        
        setLocalBlocks(finalBlocks);
        notifyChange(finalBlocks);
        
        // Save affected blocks
        const updatedDragged = finalBlocks.find(b => b.id === draggedId);
        const updatedTarget = finalBlocks.find(b => b.id === targetBlock.id);
        if (updatedDragged) saveBlockToBackend(updatedDragged, false);
        if (updatedTarget && !existingColumnGroupId) saveBlockToBackend(updatedTarget, false);
      }
      
      handleDragEnd();
      return;
    }
    
    // Regular vertical drop - remove from column group if present
    const toIndex = dragOverIndex;
    
    if (fromIndex === toIndex || fromIndex === -1) return;
    
    setLocalBlocks(prev => {
      const newBlocks = [...prev];
      const [removed] = newBlocks.splice(fromIndex, 1);
      
      // Remove column group properties when doing vertical drop
      const props = removed.properties as Record<string, unknown> || {};
      const oldColumnGroupId = props.columnGroupId as string | undefined;
      
      let cleanedRemoved = removed;
      if (oldColumnGroupId) {
        const { columnGroupId: _, columnOrder: __, ...restProps } = props;
        cleanedRemoved = { ...removed, properties: restProps };
        
        // Check if we need to dissolve the old column group
        const oldColumnBlocks = newBlocks.filter(
          b => (b.properties as Record<string, unknown>)?.columnGroupId === oldColumnGroupId
        );
        
        if (oldColumnBlocks.length === 1) {
          // Only one block remains, dissolve the column
          newBlocks.forEach((block, idx) => {
            const blockProps = block.properties as Record<string, unknown> || {};
            if (blockProps.columnGroupId === oldColumnGroupId) {
              const { columnGroupId: _, columnOrder: __, ...restProps } = blockProps;
              newBlocks[idx] = { ...block, properties: restProps };
            }
          });
        }
      }
      
      newBlocks.splice(toIndex, 0, cleanedRemoved);
      const updated = newBlocks.map((block, index) => ({
        ...block,
        order: index,
      }));
      notifyChange(updated);
      return updated;
    });
    
    handleDragEnd();
  }, [dragOverIndex, dragOverHorizontal, getBlockIndex, handleDragEnd, notifyChange, localBlocks, saveBlockToBackend]);

  // Handle click on empty area to add block
  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    // Only handle clicks on the container itself, not on blocks
    if (e.target === containerRef.current) {
      const lastBlock = localBlocks[localBlocks.length - 1];
      const isEmpty = !lastBlock?.content?.text;
      
      if (isEmpty) {
        // Focus the last empty block
        setFocusedBlockId(lastBlock.id);
      } else {
        // Add a new block at the end
        handleAddBlock(lastBlock.id);
      }
    }
  }, [localBlocks, handleAddBlock]);

  // Group blocks for rendering (handle column groups)
  const renderBlocks = () => {
    const renderedBlockIds = new Set<string>();
    const result: React.ReactNode[] = [];

    localBlocks.forEach((block, index) => {
      if (renderedBlockIds.has(block.id)) return;

      const columnGroupId = (block.properties as Record<string, unknown>)?.columnGroupId as string | undefined;
      
      if (columnGroupId) {
        // Find all blocks in this column group
        const columnBlocks = localBlocks.filter(
          b => (b.properties as Record<string, unknown>)?.columnGroupId === columnGroupId
        ).sort((a, b) => {
          const orderA = (a.properties as Record<string, unknown>)?.columnOrder as number || 0;
          const orderB = (b.properties as Record<string, unknown>)?.columnOrder as number || 0;
          return orderA - orderB;
        });

        // Mark all blocks in this group as rendered
        columnBlocks.forEach(b => renderedBlockIds.add(b.id));

        // Render column group
        result.push(
          <div key={columnGroupId} className="flex gap-4 -mx-8 px-8">
            {columnBlocks.map((colBlock) => {
              const colIndex = localBlocks.findIndex(b => b.id === colBlock.id);
              return (
                <Block
                  key={colBlock.id}
                  block={colBlock}
                  index={colIndex}
                  isHovered={hoveredBlockId === colBlock.id}
                  isDragging={isDragging && draggedBlockId === colBlock.id}
                  isFocused={focusedBlockId === colBlock.id}
                  isEditMode={editModeBlockId === colBlock.id}
                  isInColumn={true}
                  isAnyDragging={isDragging}
                  onHover={setHoveredBlockId}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onFocus={handleFocus}
                  onEnterEditMode={handleEnterEditMode}
                  onAddBlock={handleAddBlock}
                  onDeleteBlock={handleDeleteBlock}
                  onUpdateBlock={handleUpdateBlock}
                  onDuplicateBlock={handleDuplicateBlock}
                  onConvertBlock={handleConvertBlock}
                  onConvertToPageEmbed={handleConvertToPageEmbed}
                  onAlignBlock={handleAlignBlock}
                  onTextStyle={handleTextStyle}
                  onClearStyle={handleClearStyle}
                  onSlashCommand={handleSlashCommand}
                  onKeyDown={handleKeyDown}
                  dragOverIndex={dragOverIndex}
                  dragOverHorizontal={dragOverHorizontal}
                  workspaceId={workspaceId}
                  currentPageId={pageId}
                  onPageClick={onPageClick}
                />
              );
            })}
          </div>
        );
      } else {
        // Regular block (not in a column)
        renderedBlockIds.add(block.id);
        result.push(
          <Block
            key={block.id}
            block={block}
            index={index}
            isHovered={hoveredBlockId === block.id}
            isDragging={isDragging && draggedBlockId === block.id}
            isFocused={focusedBlockId === block.id}
            isEditMode={editModeBlockId === block.id}
            isAnyDragging={isDragging}
            onHover={setHoveredBlockId}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onFocus={handleFocus}
            onEnterEditMode={handleEnterEditMode}
            onAddBlock={handleAddBlock}
            onDeleteBlock={handleDeleteBlock}
            onUpdateBlock={handleUpdateBlock}
            onDuplicateBlock={handleDuplicateBlock}
            onConvertBlock={handleConvertBlock}
            onConvertToPageEmbed={handleConvertToPageEmbed}
            onAlignBlock={handleAlignBlock}
            onTextStyle={handleTextStyle}
            onClearStyle={handleClearStyle}
            onSlashCommand={handleSlashCommand}
            onKeyDown={handleKeyDown}
            dragOverIndex={dragOverIndex}
            dragOverHorizontal={dragOverHorizontal}
            workspaceId={workspaceId}
            currentPageId={pageId}
            onPageClick={onPageClick}
          />
        );
      }
    });

    return result;
  };

  return (
    <>
      {/* Floating Text Format Toolbar */}
      <TextFormatToolbar onFormatAction={handleFormatAction} />

      {/* Slash Command Menu */}
      <SlashCommand
        isOpen={slashCommandOpen}
        position={slashCommandPosition}
        onSelect={handleSlashCommandSelect}
        onClose={handleSlashCommandClose}
        workspaceId={workspaceId}
        currentPageId={pageId}
      />
      
      <div
        ref={containerRef}
        className={cn(
          'min-h-[200px] cursor-text',
          className
        )}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleContainerClick}
      >
        {/* Drop indicator at the top */}
        {isDragging && dragOverIndex === 0 && !dragOverHorizontal && (
          <div className="h-0.5 bg-foreground my-1 rounded" />
        )}
        
        {/* Blocks */}
        <div className="relative">
          {renderBlocks()}
        </div>
        
        {/* Drop indicator at the end */}
        {isDragging && dragOverIndex === localBlocks.length && !dragOverHorizontal && (
          <div className="h-0.5 bg-foreground my-1 rounded" />
        )}
        
        {/* Clickable empty area indicator */}
        <div className="h-32" />
      </div>
    </>
  );
}

export default BlockEditor;
