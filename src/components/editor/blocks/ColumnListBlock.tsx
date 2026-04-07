'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Plus, Columns, Trash2, GripVertical } from 'lucide-react';
import type { BlockContent, BlockProperties } from '@/types';

interface Column {
  id: string;
  blocks: string[]; // Block IDs in this column
  width: string; // e.g., '50%', '33%'
}

interface ColumnListBlockProps {
  blockId: string;
  content: BlockContent;
  properties: BlockProperties;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onContentChange: (content: BlockContent) => void;
  onPropertiesChange: (properties: BlockProperties) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  children?: React.ReactNode[];
  columnChildren?: React.ReactNode[];
}

export function ColumnListBlock({
  blockId,
  content,
  properties,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onPropertiesChange,
  onKeyDown,
  children,
  columnChildren,
}: ColumnListBlockProps) {
  // Get columns from content or default to 2 columns
  const [columnCount, setColumnCount] = useState(() => {
    const cols = content.columns;
    return Array.isArray(cols) ? cols.length : 2;
  });

  const [columnWidths, setColumnWidths] = useState<string[]>(() => {
    const cols = content.columns as Array<{ width: string }> | undefined;
    if (cols) {
      return cols.map(c => c.width);
    }
    // Default equal widths
    const defaultWidth = `${100 / columnCount}%`;
    return Array(columnCount).fill(defaultWidth);
  });

  // Generate column IDs
  const columnIds = Array.from({ length: columnCount }, (_, i) => `${blockId}-col-${i}`);

  // Handle adding a column
  const handleAddColumn = useCallback(() => {
    if (columnCount >= 4) return; // Max 4 columns
    
    const newCount = columnCount + 1;
    setColumnCount(newCount);
    
    // Redistribute widths equally
    const newWidth = `${100 / newCount}%`;
    const newWidths = Array(newCount).fill(newWidth);
    setColumnWidths(newWidths);
    
    const newColumns = newWidths.map((width, i) => ({
      id: `${blockId}-col-${i}`,
      width,
      blocks: []
    }));
    
    onContentChange({
      ...content,
      columns: newColumns,
    });
  }, [blockId, columnCount, content, onContentChange]);

  // Handle removing a column
  const handleRemoveColumn = useCallback(() => {
    if (columnCount <= 1) return; // Min 1 column
    
    const newCount = columnCount - 1;
    setColumnCount(newCount);
    
    // Redistribute widths equally
    const newWidth = `${100 / newCount}%`;
    const newWidths = Array(newCount).fill(newWidth);
    setColumnWidths(newWidths);
    
    const newColumns = newWidths.map((width, i) => ({
      id: `${blockId}-col-${i}`,
      width,
      blocks: []
    }));
    
    onContentChange({
      ...content,
      columns: newColumns,
    });
  }, [blockId, columnCount, content, onContentChange]);

  // Handle column width resize
  const handleResize = useCallback((index: number, newWidth: string) => {
    const newWidths = [...columnWidths];
    newWidths[index] = newWidth;
    // Adjust sibling column to maintain total width
    const siblingIndex = index === 0 ? 1 : index - 1;
    if (siblingIndex < newWidths.length) {
      const totalWidth = parseFloat(newWidths[index]) + parseFloat(newWidths[siblingIndex]);
      newWidths[siblingIndex] = `${totalWidth - parseFloat(newWidth)}%`;
    }
    setColumnWidths(newWidths);
  }, [columnWidths]);

  return (
    <div className="group/columns relative">
      {/* Column List Toolbar */}
      <div className="absolute -top-6 right-0 flex items-center gap-1 opacity-0 group-hover/columns:opacity-100 transition-opacity z-10">
        <span className="text-xs text-muted-foreground mr-2">
          {columnCount} column{columnCount > 1 ? 's' : ''}
        </span>
        
        {columnCount < 4 && (
          <button
            onClick={handleAddColumn}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-muted text-muted-foreground"
            title="Add column"
          >
            <Plus className="w-3 h-3" />
          </button>
        )}
        
        {columnCount > 1 && (
          <button
            onClick={handleRemoveColumn}
            className="w-5 h-5 flex items-center justify-center rounded hover:bg-muted text-muted-foreground"
            title="Remove column"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Columns Container */}
      <div className="flex gap-4">
        {columnIds.map((colId, index) => (
          <div
            key={colId}
            data-column-id={colId}
            className={cn(
              'flex-1 min-w-0',
              'border border-dashed border-transparent hover:border-muted-foreground/30',
              'rounded-md p-2 transition-colors',
              'relative'
            )}
            style={{
              width: columnWidths[index],
              flex: `0 0 ${columnWidths[index]}`,
            }}
          >
            {/* Column Drop Zone */}
            <div
              className={cn(
                'min-h-[60px]',
                !columnChildren?.[index] && 'flex items-center justify-center'
              )}
            >
              {columnChildren?.[index] || (
                <div className="text-sm text-muted-foreground/50 italic text-center py-4">
                  Drop blocks here
                </div>
              )}
            </div>

            {/* Resize Handle (except for last column) */}
            {index < columnCount - 1 && (
              <div
                className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/20 transition-colors"
                title="Drag to resize"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ColumnListBlock;
