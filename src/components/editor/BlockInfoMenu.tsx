'use client';

import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { BlockType } from '@/types';
import {
  MoreVertical,
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  FileText,
  X,
  ChevronRight,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface BlockInfoMenuProps {
  blockId: string;
  blockType: BlockType;
  isHovered: boolean;
  onPageClick?: (pageId: string) => void;
}

// Block type icons
const blockTypeIcons: Record<string, React.ReactNode> = {
  paragraph: <Type className="h-4 w-4" />,
  heading1: <Heading1 className="h-4 w-4" />,
  heading2: <Heading2 className="h-4 w-4" />,
  heading3: <Heading3 className="h-4 w-4" />,
  bulletList: <List className="h-4 w-4" />,
  numberedList: <ListOrdered className="h-4 w-4" />,
  todoList: <CheckSquare className="h-4 w-4" />,
  quote: <Quote className="h-4 w-4" />,
  code: <Code className="h-4 w-4" />,
  divider: <Minus className="h-4 w-4" />,
  pageEmbed: <FileText className="h-4 w-4" />,
};

// Block type labels
const blockTypeLabels: Record<string, string> = {
  paragraph: 'Text',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  bulletList: 'Bulleted List',
  numberedList: 'Numbered List',
  todoList: 'To-do List',
  quote: 'Quote',
  code: 'Code',
  divider: 'Divider',
  pageEmbed: 'Page Embed',
};

interface ReferenceData {
  block: {
    id: string;
    type: string;
    page: { id: string; title: string; icon: string | null } | null;
    createdAt: string;
  };
  objectReferences: Array<{
    id: string;
    page: { id: string; title: string; icon: string | null };
    isForked: boolean;
    createdAt: string;
  }>;
  wikiLinkReferences: Array<{
    blockId: string;
    page: { id: string; title: string; icon: string | null } | null;
    displayText: string | null;
  }>;
  graphReferences: Array<{
    id: string;
    sourcePage: { id: string; title: string; icon: string | null } | null;
    sourceType: string;
    displayText: string | null;
  }>;
  summary: {
    totalObjectRefs: number;
    totalWikiRefs: number;
    totalGraphRefs: number;
    totalReferences: number;
  };
}

export function BlockInfoMenu({
  blockId,
  blockType,
  isHovered,
  onPageClick,
}: BlockInfoMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [referenceData, setReferenceData] = useState<ReferenceData | null>(null);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fetchedRef = useRef(false);

  // Fetch reference data
  const fetchReferences = useCallback(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    setLoading(true);
    fetch(`/api/blocks/${blockId}/references`)
      .then(res => res.json())
      .then(data => {
        setReferenceData(data);
      })
      .catch(err => {
        console.error('Failed to fetch references:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [blockId]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowDetails(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOpen) {
      setShowDetails(!showDetails);
    } else {
      setIsOpen(true);
      // Fetch references when opening
      if (!referenceData) {
        fetchReferences();
      }
    }
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    setShowDetails(false);
  };

  const handlePageClick = (pageId: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    onPageClick?.(pageId);
    setIsOpen(false);
    setShowDetails(false);
  };

  const showMenu = isHovered || isOpen;
  const refCount = referenceData?.summary.totalReferences || 0;

  return (
    <div
      ref={containerRef}
      className={cn(
        'absolute right-2 top-1/2 -translate-y-1/2 transition-opacity duration-150',
        showMenu ? 'opacity-100' : 'opacity-0'
      )}
    >
      {!isOpen ? (
        // Three-dot button (collapsed state)
        <button
          onClick={handleClick}
          className="h-6 w-6 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent rounded-sm transition-colors"
          title="Block info"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      ) : !showDetails ? (
        // Radial bubble (expanded state - shows summary)
        <div className="relative">
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-10 h-10 rounded-full bg-popover border shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
            onClick={handleClick}
          >
            <div className="relative">
              {/* Block type icon in center */}
              <div className="flex items-center justify-center">
                {blockTypeIcons[blockType] || <Type className="h-4 w-4" />}
              </div>
              
              {/* Reference count badge - positioned at top-right */}
              {refCount > 0 && (
                <div className="absolute -top-1 -right-2 min-w-[16px] h-4 bg-primary text-primary-foreground text-[10px] font-medium rounded-full flex items-center justify-center px-1">
                  {refCount}
                </div>
              )}
            </div>
          </div>
          
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-2.5 w-2.5" />
          </button>
          
          {/* Radial info items */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-200">
            <div className="bg-popover border rounded-md px-2 py-1 text-xs flex items-center gap-1.5 shadow-sm">
              {blockTypeIcons[blockType] || <Type className="h-3 w-3" />}
              <span>{blockTypeLabels[blockType] || blockType}</span>
            </div>
            <div className="bg-popover border rounded-md px-2 py-1 text-xs flex items-center gap-1.5 shadow-sm">
              <span className="text-muted-foreground">Refs:</span>
              <span className="font-medium">{refCount}</span>
            </div>
          </div>
        </div>
      ) : (
        // Details panel (shows all references)
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-72 bg-popover border rounded-lg shadow-xl animate-in fade-in slide-in-from-right-2 duration-200 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <div className="flex items-center gap-2">
              {blockTypeIcons[blockType] || <Type className="h-4 w-4" />}
              <span className="font-medium text-sm">Block References</span>
            </div>
            <button
              onClick={handleClose}
              className="w-6 h-6 rounded hover:bg-accent flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          
          {/* Content */}
          <div className="max-h-64 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="p-2">
                {/* Block location */}
                {referenceData?.block.page && (
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1 px-2">Located in</div>
                    <button
                      onClick={handlePageClick(referenceData.block.page.id)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm"
                    >
                      <span>{referenceData.block.page.icon || '📄'}</span>
                      <span className="truncate">{referenceData.block.page.title || 'Untitled'}</span>
                      <ExternalLink className="h-3 w-3 ml-auto text-muted-foreground" />
                    </button>
                  </div>
                )}
                
                {/* Object references */}
                {referenceData?.objectReferences && referenceData.objectReferences.length > 0 && (
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1 px-2">
                      Shared with ({referenceData.objectReferences.length})
                    </div>
                    {referenceData.objectReferences.map(ref => (
                      <button
                        key={ref.id}
                        onClick={handlePageClick(ref.page.id)}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm"
                      >
                        <span>{ref.page.icon || '📄'}</span>
                        <span className="truncate">{ref.page.title || 'Untitled'}</span>
                        {ref.isForked && (
                          <span className="text-[10px] text-muted-foreground ml-auto">forked</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Wiki-link references */}
                {referenceData?.wikiLinkReferences && referenceData.wikiLinkReferences.length > 0 && (
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1 px-2">
                      Wiki links ({referenceData.wikiLinkReferences.length})
                    </div>
                    {referenceData.wikiLinkReferences.map((ref, idx) => (
                      <button
                        key={`${ref.blockId}-${idx}`}
                        onClick={ref.page ? handlePageClick(ref.page.id) : undefined}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm"
                      >
                        <span>{ref.page?.icon || '📄'}</span>
                        <span className="truncate">{ref.page?.title || 'Untitled'}</span>
                        {ref.displayText && (
                          <span className="text-xs text-muted-foreground truncate">
                            &quot;{ref.displayText}&quot;
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Graph references */}
                {referenceData?.graphReferences && referenceData.graphReferences.length > 0 && (
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1 px-2">
                      Page references ({referenceData.graphReferences.length})
                    </div>
                    {referenceData.graphReferences.map(ref => (
                      <button
                        key={ref.id}
                        onClick={ref.sourcePage ? handlePageClick(ref.sourcePage.id) : undefined}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-accent text-sm"
                      >
                        <span>{ref.sourcePage?.icon || '📄'}</span>
                        <span className="truncate">{ref.sourcePage?.title || 'Untitled'}</span>
                        <span className="text-[10px] text-muted-foreground ml-auto">
                          {ref.sourceType}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                
                {/* No references */}
                {referenceData && referenceData.summary.totalReferences === 0 && (
                  <div className="text-center py-4 text-sm text-muted-foreground">
                    No references to this block
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Footer with summary */}
          <div className="border-t p-2 bg-muted/30 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Total references</span>
            <span className="font-medium">{refCount}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default BlockInfoMenu;
