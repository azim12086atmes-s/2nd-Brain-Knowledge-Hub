'use client';

import React, { useRef, useState, useCallback, useMemo } from 'react';
import { cn } from '@/lib/utils';
import type { KnowledgeGraphNode, KnowledgeGraphEdge, Page } from '@/types';

interface MiniKnowledgeGraphProps {
  pages: Page[];
  activePageId?: string | null;
  onPageSelect?: (pageId: string) => void;
  onExpand?: () => void;
  className?: string;
}

// Obsidian-like shape rendering
const NODE_CONFIGS = {
  page: { size: 8, color: '#6366f1' },      // Indigo - small circle
  folder: { size: 10, color: '#8b5cf6' },    // Purple - slightly larger circle
  database: { size: 9, color: '#ec4899' },   // Pink - diamond
  tag: { size: 6, color: '#f59e0b' },        // Amber - small diamond
};

// Render different shapes
function renderNodeShape(
  x: number,
  y: number,
  node: KnowledgeGraphNode,
  isActive: boolean,
  isHovered: boolean
): React.ReactNode {
  const config = NODE_CONFIGS[node.type as keyof typeof NODE_CONFIGS] || NODE_CONFIGS.page;
  const size = config.size * (isHovered ? 1.3 : 1);
  const color = node.color || config.color;

  const key = `${node.id}-${x}-${y}`;

  // Determine shape based on node type
  switch (node.type) {
    case 'database':
      // Diamond shape for databases
      return (
        <polygon
          key={key}
          points={`${x},${y - size} ${x + size},${y} ${x},${y + size} ${x - size},${y}`}
          fill={color}
          stroke={isActive ? '#fff' : 'none'}
          strokeWidth={isActive ? 2 : 0}
          opacity={isHovered ? 1 : 0.8}
          className="transition-all duration-200"
        />
      );
    case 'tag':
      // Small triangle for tags
      return (
        <polygon
          key={key}
          points={`${x},${y - size} ${x + size * 0.866},${y + size * 0.5} ${x - size * 0.866},${y + size * 0.5}`}
          fill={color}
          stroke={isActive ? '#fff' : 'none'}
          strokeWidth={isActive ? 1.5 : 0}
          opacity={isHovered ? 1 : 0.7}
          className="transition-all duration-200"
        />
      );
    case 'block':
      // Small rectangle for blocks
      return (
        <rect
          key={key}
          x={x - size * 0.7}
          y={y - size * 0.5}
          width={size * 1.4}
          height={size}
          rx={2}
          fill={color}
          stroke={isActive ? '#fff' : 'none'}
          strokeWidth={isActive ? 1.5 : 0}
          opacity={isHovered ? 1 : 0.7}
          className="transition-all duration-200"
        />
      );
    default:
      // Circle for pages and folders (Obsidian default)
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={size}
          fill={color}
          stroke={isActive ? '#fff' : 'none'}
          strokeWidth={isActive ? 2 : 0}
          opacity={isHovered ? 1 : 0.8}
          className="transition-all duration-200"
        />
      );
  }
}

export function MiniKnowledgeGraph({
  pages,
  activePageId,
  onPageSelect,
  onExpand,
  className,
}: MiniKnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Transform pages to graph nodes using useMemo
  const nodes = useMemo<KnowledgeGraphNode[]>(() => {
    return pages.map((page) => ({
      id: page.id,
      type: page.type === 'folder' ? 'folder' : page.type === 'database' ? 'database' : 'page',
      label: page.title || 'Untitled',
      icon: page.icon,
      color: page.isFavorite ? '#f59e0b' : undefined, // Favorite pages get amber color
    }));
  }, [pages]);

  // Create edges from page hierarchy using useMemo
  const edges = useMemo<KnowledgeGraphEdge[]>(() => {
    const graphEdges: KnowledgeGraphEdge[] = [];
    pages.forEach((page) => {
      if (page.parentId) {
        graphEdges.push({
          id: `edge-${page.id}-${page.parentId}`,
          source: page.parentId,
          target: page.id,
          type: 'parent',
        });
      }
    });
    return graphEdges;
  }, [pages]);

  // Calculate layout using useMemo
  const positions = useMemo(() => {
    if (nodes.length === 0) return new Map<string, { x: number; y: number }>();

    const width = 220;
    const height = 160;
    const centerX = width / 2;
    const centerY = height / 2;

    // Simple circular layout for mini view
    const newPositions = new Map<string, { x: number; y: number }>();
    const radius = Math.min(width, height) / 2 - 20;

    nodes.forEach((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI - Math.PI / 2;
      newPositions.set(node.id, {
        x: centerX + radius * Math.cos(angle) * 0.8,
        y: centerY + radius * Math.sin(angle) * 0.8,
      });
    });

    return newPositions;
  }, [nodes]);

  // Drag handlers for panning
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleZoom = (delta: number) => {
    setZoom((z) => Math.max(0.5, Math.min(2, z + delta)));
  };

  const handleNodeClick = (node: KnowledgeGraphNode) => {
    onPageSelect?.(node.id);
  };

  return (
    <div className={cn('relative', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1 mb-1">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <circle cx="4" cy="8" r="2" />
            <circle cx="20" cy="8" r="2" />
            <circle cx="4" cy="16" r="2" />
            <circle cx="20" cy="16" r="2" />
            <line x1="6" y1="8" x2="9" y2="10" />
            <line x1="18" y1="8" x2="15" y2="10" />
            <line x1="6" y1="16" x2="9" y2="14" />
            <line x1="18" y1="16" x2="15" y2="14" />
          </svg>
          Knowledge Graph
        </span>
        <button
          onClick={onExpand}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Expand
        </button>
      </div>

      {/* Mini Graph Canvas */}
      <div className="relative rounded-md border bg-muted/30 overflow-hidden" style={{ height: '160px' }}>
        <svg
          ref={svgRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Background pattern */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="0.5" fill="currentColor" opacity="0.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {edges.map((edge) => {
              const sourcePos = positions.get(edge.source);
              const targetPos = positions.get(edge.target);
              if (!sourcePos || !targetPos) return null;

              return (
                <line
                  key={edge.id}
                  x1={sourcePos.x}
                  y1={sourcePos.y}
                  x2={targetPos.x}
                  y2={targetPos.y}
                  stroke="currentColor"
                  strokeWidth={1}
                  strokeOpacity={0.2}
                  className="text-muted-foreground"
                />
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const pos = positions.get(node.id);
              if (!pos) return null;

              const isActive = activePageId === node.id;
              const isHovered = hoveredNodeId === node.id;

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  className="cursor-pointer"
                >
                  {/* Glow effect for active/hovered */}
                  {(isActive || isHovered) && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={12}
                      fill={node.color || NODE_CONFIGS[node.type as keyof typeof NODE_CONFIGS]?.color || NODE_CONFIGS.page.color}
                      opacity={0.2}
                      className="animate-pulse"
                    />
                  )}
                  
                  {renderNodeShape(pos.x, pos.y, node, isActive, isHovered)}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Zoom controls */}
        <div className="absolute bottom-1 right-1 flex gap-0.5">
          <button
            onClick={() => handleZoom(0.1)}
            className="p-1 rounded bg-background/80 hover:bg-background text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="8" y1="11" x2="14" y2="11" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
          <button
            onClick={() => handleZoom(-0.1)}
            className="p-1 rounded bg-background/80 hover:bg-background text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="8" y1="11" x2="14" y2="11" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </div>

        {/* Node count */}
        <div className="absolute top-1 right-1 text-xs text-muted-foreground bg-background/80 px-1.5 py-0.5 rounded">
          {nodes.length}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 px-2 py-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-indigo-500" />
          Page
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 bg-pink-500 rotate-45" style={{ transform: 'rotate(45deg)' }} />
          Database
        </span>
        <span className="flex items-center gap-1">
          <span className="w-0 h-0 border-l-[4px] border-r-[4px] border-b-[6px] border-l-transparent border-r-transparent border-b-amber-500" />
          Tag
        </span>
      </div>
    </div>
  );
}

export default MiniKnowledgeGraph;
