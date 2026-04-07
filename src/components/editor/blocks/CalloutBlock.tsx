'use client';

import React, { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Info, AlertTriangle, CheckCircle, XCircle, Lightbulb, MessageCircle } from 'lucide-react';
import type { BlockContent, BlockProperties } from '@/types';

// Callout types with their icons and colors
const CALLOUT_TYPES = [
  { id: 'info', icon: Info, bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800', iconColor: 'text-blue-500' },
  { id: 'warning', icon: AlertTriangle, bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-200 dark:border-yellow-800', iconColor: 'text-yellow-500' },
  { id: 'success', icon: CheckCircle, bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-800', iconColor: 'text-green-500' },
  { id: 'error', icon: XCircle, bg: 'bg-red-50 dark:bg-red-950/30', border: 'border-red-200 dark:border-red-800', iconColor: 'text-red-500' },
  { id: 'idea', icon: Lightbulb, bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-200 dark:border-purple-800', iconColor: 'text-purple-500' },
  { id: 'note', icon: MessageCircle, bg: 'bg-gray-50 dark:bg-gray-950/30', border: 'border-gray-200 dark:border-gray-800', iconColor: 'text-gray-500' },
];

interface CalloutBlockProps {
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

export function CalloutBlock({
  blockId,
  content,
  isFocused,
  onFocus,
  onBlur,
  onContentChange,
  onKeyDown,
  onSlashCommand,
  blockProperties,
}: CalloutBlockProps) {
  // Get callout type from content or default to 'info'
  const [calloutType, setCalloutType] = useState(() => {
    const type = content.emoji || 'info';
    return CALLOUT_TYPES.find(t => t.id === type) || CALLOUT_TYPES[0];
  });
  
  const [text, setText] = useState(content.text || '');
  const [showTypePicker, setShowTypePicker] = useState(false);

  const Icon = calloutType.icon;

  // Handle text change
  const handleTextChange = useCallback((e: React.FormEvent<HTMLDivElement>) => {
    const newText = e.currentTarget.textContent || '';
    setText(newText);
    onContentChange({
      ...content,
      text: newText,
      emoji: calloutType.id,
    });
  }, [content, calloutType, onContentChange]);

  // Handle type change
  const handleTypeChange = useCallback((typeId: string) => {
    const newType = CALLOUT_TYPES.find(t => t.id === typeId) || CALLOUT_TYPES[0];
    setCalloutType(newType);
    onContentChange({
      ...content,
      text,
      emoji: typeId,
    });
    setShowTypePicker(false);
  }, [content, text, onContentChange]);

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
        'group/callout relative flex gap-3 p-4 rounded-lg border',
        calloutType.bg,
        calloutType.border
      )}
    >
      {/* Icon */}
      <div className="relative flex-shrink-0">
        <button
          onClick={() => setShowTypePicker(!showTypePicker)}
          className={cn(
            'w-6 h-6 flex items-center justify-center rounded-full',
            calloutType.iconColor,
            'hover:bg-muted/50 transition-colors'
          )}
          title="Change callout type"
        >
          <Icon className="w-5 h-5" />
        </button>

        {/* Type Picker */}
        {showTypePicker && (
          <div
            className="absolute top-full left-0 mt-1 p-2 bg-popover rounded-lg shadow-lg border border-border z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-3 gap-1">
              {CALLOUT_TYPES.map((type) => {
                const TypeIcon = type.icon;
                return (
                  <button
                    key={type.id}
                    onClick={() => handleTypeChange(type.id)}
                    className={cn(
                      'w-8 h-8 flex items-center justify-center rounded-lg transition-colors',
                      type.bg,
                      'hover:scale-110',
                      calloutType.id === type.id && 'ring-2 ring-foreground'
                    )}
                    title={type.id.charAt(0).toUpperCase() + type.id.slice(1)}
                  >
                    <TypeIcon className={cn('w-4 h-4', type.iconColor)} />
                  </button>
                );
              })}
            </div>
          </div>
        )}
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
          'flex-1 outline-none min-h-[1.5em]',
          !text && 'text-muted-foreground'
        )}
      >
        {text || 'Type something...'}
      </div>
    </div>
  );
}

export default CalloutBlock;
