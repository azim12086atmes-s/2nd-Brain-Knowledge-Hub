'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { MentionPopup, type PagePreview, type BlockPreview } from './MentionPopup';

// Wiki link regex: matches [[pageId|displayText]] or [[pageId]]
const WIKI_LINK_REGEX = /\[\[([a-z0-9]{25})(?:\|([^\]]*))?\]\]/g;

// Block reference regex: matches [blockId|displayText] or ((blockId))
const BLOCK_REF_REGEX = /(?:\[([a-z0-9]{25})\|([^\]]*)\]|\(\(([a-z0-9]{25})\)\))/g;

interface ParsedMention {
  id: string;
  type: 'page' | 'block';
  displayText: string;
  startIndex: number;
  endIndex: number;
}

interface MentionRendererProps {
  text: string;
  onPageClick?: (pageId: string) => void;
  onBlockClick?: (blockId: string, pageId: string) => void;
  className?: string;
  isEditing?: boolean;
}

/**
 * Parse text and extract all mentions (wiki links and block references)
 */
function parseMentions(text: string): ParsedMention[] {
  const mentions: ParsedMention[] = [];
  
  // Parse wiki links [[pageId|text]] or [[pageId]]
  let match;
  WIKI_LINK_REGEX.lastIndex = 0;
  while ((match = WIKI_LINK_REGEX.exec(text)) !== null) {
    mentions.push({
      id: match[1],
      type: 'page',
      displayText: match[2] || match[1],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
  }
  
  // Parse block references [blockId|text] or ((blockId))
  BLOCK_REF_REGEX.lastIndex = 0;
  while ((match = BLOCK_REF_REGEX.exec(text)) !== null) {
    const blockId = match[1] || match[3];
    const displayText = match[2] || blockId;
    mentions.push({
      id: blockId,
      type: 'block',
      displayText,
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
  }
  
  // Sort by start index
  return mentions.sort((a, b) => a.startIndex - b.startIndex);
}

/**
 * Component to render text with clickable mentions and hover previews
 */
export function MentionRenderer({
  text,
  onPageClick,
  onBlockClick,
  className,
  isEditing = false,
}: MentionRendererProps) {
  const [activeMention, setActiveMention] = useState<ParsedMention | null>(null);
  const [popupPosition, setPopupPosition] = useState({ x: 0, y: 0 });
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  // Parse mentions from text
  const mentions = React.useMemo(() => parseMentions(text), [text]);

  // Handle mention hover
  const handleMentionHover = useCallback((mention: ParsedMention, event: React.MouseEvent) => {
    // Clear any existing timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    // Set a small delay before showing popup
    hoverTimeoutRef.current = setTimeout(() => {
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      setPopupPosition({ x: rect.left, y: rect.bottom });
      setActiveMention(mention);
      setIsPopupVisible(true);
    }, 300);
  }, []);

  // Handle mention leave
  const handleMentionLeave = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  }, []);

  // Handle mention click
  const handleMentionClick = useCallback((mention: ParsedMention) => {
    if (mention.type === 'page') {
      onPageClick?.(mention.id);
    } else {
      // For blocks, we need to get the pageId from the preview
      // For now, just trigger the popup
      setIsPopupVisible(true);
    }
  }, [onPageClick]);

  // Close popup
  const handleClosePopup = useCallback(() => {
    setIsPopupVisible(false);
    setActiveMention(null);
  }, []);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  // If editing or no mentions, return plain text
  if (isEditing || mentions.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Build rendered content with mentions highlighted
  const renderContent = () => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;

    mentions.forEach((mention, index) => {
      // Add text before this mention
      if (mention.startIndex > lastIndex) {
        parts.push(
          <span key={`text-${index}`}>
            {text.slice(lastIndex, mention.startIndex)}
          </span>
        );
      }

      // Add the mention
      parts.push(
        <span
          key={`mention-${mention.id}-${index}`}
          className={cn(
            'inline-flex items-center gap-0.5 px-0.5 rounded',
            'text-primary underline decoration-primary/30 underline-offset-2',
            'hover:bg-primary/10 hover:decoration-primary cursor-pointer',
            'transition-colors duration-150'
          )}
          onMouseEnter={(e) => handleMentionHover(mention, e)}
          onMouseLeave={handleMentionLeave}
          onClick={() => handleMentionClick(mention)}
        >
          {mention.displayText}
        </span>
      );

      lastIndex = mention.endIndex;
    });

    // Add remaining text after last mention
    if (lastIndex < text.length) {
      parts.push(
        <span key="text-end">{text.slice(lastIndex)}</span>
      );
    }

    return parts;
  };

  return (
    <>
      <span ref={containerRef} className={className}>
        {renderContent()}
      </span>

      {/* Popup portal */}
      {isPopupVisible && activeMention && createPortal(
        <MentionPopup
          pageId={activeMention.type === 'page' ? activeMention.id : undefined}
          blockId={activeMention.type === 'block' ? activeMention.id : undefined}
          position={popupPosition}
          isVisible={isPopupVisible}
          onOpenPage={onPageClick}
          onOpenBlock={onBlockClick}
          onClose={handleClosePopup}
        />,
        document.body
      )}
    </>
  );
}

export default MentionRenderer;
