'use client';

import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { 
  useGraphStore, 
  type GraphCategory, 
  type KnowledgeGraphNode, 
  type KnowledgeGraphEdge,
  SELECTION_RING_COLORS,
} from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Network,
  X,
  FileText,
  Image,
  Link,
  Video,
  Database,
  Folder,
  Tag,
  File,
  LucideIcon,
} from 'lucide-react';
import { NodePreviewPopup } from './NodePreviewPopup';

interface InteractiveKnowledgeGraphProps {
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
  onPageSelect?: (pageId: string) => void;
  className?: string;
}

// Category styling
const CATEGORY_STYLES: Record<GraphCategory, { color: string; size: number }> = {
  pages: { color: '#6366f1', size: 24 },
  tags: { color: '#f59e0b', size: 18 },
  objects: { color: '#22c55e', size: 16 },
};

// Node type to category mapping
const nodeTypeToCategory: Record<string, GraphCategory> = {
  page: 'pages',
  folder: 'pages',
  database: 'pages', // Database pages now fall under 'pages' category
  tag: 'tags',
  block: 'objects',
};

// Object subtype to Lucide icon mapping
const objectSubtypeIcons: Record<string, LucideIcon> = {
  text: FileText,
  image: Image,
  url: Link,
  video: Video,
  database: Database,
};

// Node type to Lucide icon mapping
const nodeTypeIcons: Record<string, LucideIcon> = {
  page: FileText,
  folder: Folder,
  database: Database,
  tag: Tag,
  block: File,
};

// Edge color for links (only one type now)
const LINK_COLOR = '#22c55e'; // Green for page links

// Render colored rings for connected nodes based on which selected nodes they're connected to
// Each ring color corresponds to a selected node this node is connected to
function renderConnectedNodeRings(
  x: number,
  y: number,
  baseSize: number,
  connectedSelectedNodes: string[], // IDs of selected nodes this node is connected to
  allSelectedNodes: string[] // All selected node IDs (to determine order/color)
): React.ReactNode {
  if (connectedSelectedNodes.length === 0) return null;
  
  const rings: React.ReactNode[] = [];
  const ringSpacing = 5;
  const baseRadius = baseSize + 6;
  
  // For each connected selected node, render a ring with that node's selection color
  connectedSelectedNodes.forEach((connectedNodeId, ringIndex) => {
    const selectionOrder = allSelectedNodes.indexOf(connectedNodeId);
    if (selectionOrder < 0) return;
    
    const radius = baseRadius + ringSpacing * ringIndex;
    const color = SELECTION_RING_COLORS[selectionOrder % SELECTION_RING_COLORS.length];
    
    rings.push(
      <circle
        key={`connected-ring-${connectedNodeId}`}
        cx={x}
        cy={y}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={2}
        strokeOpacity={0.6}
        className="transition-all duration-200"
      />
    );
  });
  
  return <g>{rings}</g>;
}

// Render selection ring for selected nodes
function renderSelectionRing(
  x: number,
  y: number,
  baseSize: number,
  selectionOrder: number
): React.ReactNode {
  const color = SELECTION_RING_COLORS[selectionOrder % SELECTION_RING_COLORS.length];
  const radius = baseSize + 8;
  
  return (
    <circle
      cx={x}
      cy={y}
      r={radius}
      fill="none"
      stroke={color}
      strokeWidth={2.5}
      strokeOpacity={0.8}
      className="transition-all duration-200"
    />
  );
}

// Render node shape based on requirements:
// Pages = rectangle, Objects = circle
function renderNodeShape(
  x: number,
  y: number,
  category: GraphCategory,
  size: number,
  color: string,
  opacity: number,
  isSelected: boolean,
  isHovered: boolean
): React.ReactNode {
  const actualSize = size * (isHovered ? 1.15 : 1);
  const key = `${x}-${y}-${category}`;

  switch (category) {
    case 'pages':
      // Rectangle for pages
      const width = actualSize * 1.6;
      const height = actualSize * 1.2;
      return (
        <rect
          key={key}
          x={x - width / 2}
          y={y - height / 2}
          width={width}
          height={height}
          rx={4}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#000' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-150"
        />
      );
    case 'objects':
      // Circle for objects
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={actualSize}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#000' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-150"
        />
      );
    case 'tags':
      // Triangle for tags
      return (
        <polygon
          key={key}
          points={`${x},${y - actualSize} ${x + actualSize * 0.866},${y + actualSize * 0.5} ${x - actualSize * 0.866},${y + actualSize * 0.5}`}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#000' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-150"
        />
      );
    default:
      return (
        <rect
          key={key}
          x={x - actualSize * 0.8}
          y={y - actualSize * 0.6}
          width={actualSize * 1.6}
          height={actualSize * 1.2}
          rx={4}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#000' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-150"
        />
      );
  }
}

export function InteractiveKnowledgeGraph({
  nodes: nodesProp,
  edges: edgesProp,
  onPageSelect,
  className,
}: InteractiveKnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // View state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Touch state for pinch-to-zoom
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);
  const [initialPinchDistance, setInitialPinchDistance] = useState<number | null>(null);
  const [initialZoom, setInitialZoom] = useState(1);

  // Graph store
  const {
    enabledCategories,
    selectedNodeId,
    hoveredNodeId,
    previewNodeId,
    connectedNodeIds,
    handleNodeClick,
    clearPreview,
    hoverNode,
    getNodeOpacity,
    getActiveNodeIds,
    editingCategoryId,
    selectedNodeIdsForCategory,
    // Multi-selection for visualization
    multiSelectedNodes,
    clearMultiSelection,
    getSelectionColor,
    getSelectionOrder,
    getConnectedSelectedNodes,
    // Sync edges to store for multi-select visualization
    setEdges,
  } = useGraphStore();

  // Use edges and nodes directly from props (managed by page.tsx)
  const edges = edgesProp;
  const nodes = nodesProp;

  // Update dimensions on mount and resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth || 800,
          height: containerRef.current.clientHeight || 600,
        });
      }
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Sync edges to store for multi-select visualization
  useEffect(() => {
    setEdges(edgesProp);
  }, [edgesProp, setEdges]);

  // Calculate node positions with force-directed layout
  const positions = useMemo(() => {
    if (nodes.length === 0) return new Map<string, { x: number; y: number }>();

    const { width, height } = dimensions;
    const centerX = width / 2;
    const centerY = height / 2;

    const newPositions = new Map<string, { x: number; y: number }>();

    // Simple force-directed positioning
    const radius = Math.min(width, height) * 0.35;
    nodes.forEach((node, index) => {
      const angle = (index / nodes.length) * 2 * Math.PI - Math.PI / 2;
      newPositions.set(node.id, {
        x: centerX + radius * Math.cos(angle) * 0.6,
        y: centerY + radius * Math.sin(angle) * 0.6,
      });
    });

    return newPositions;
  }, [nodes, dimensions]);

  // Pan handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 && e.target === svgRef.current) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      clearPreview();
      clearMultiSelection();
    }
  }, [pan, clearPreview, clearMultiSelection]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  }, [isPanning, panStart]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Touch handlers for mobile
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      // Single touch - start panning
      const touch = e.touches[0];
      setTouchStart({ x: touch.clientX, y: touch.clientY });
      setIsPanning(true);
      setPanStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
      clearPreview();
      clearMultiSelection();
    } else if (e.touches.length === 2) {
      // Two touches - start pinch zoom
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      setInitialPinchDistance(distance);
      setInitialZoom(zoom);
      setIsPanning(false);
    }
  }, [pan, zoom, clearPreview, clearMultiSelection]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1 && isPanning && touchStart) {
      // Single touch - pan
      const touch = e.touches[0];
      setPan({
        x: touch.clientX - panStart.x,
        y: touch.clientY - panStart.y,
      });
    } else if (e.touches.length === 2 && initialPinchDistance !== null) {
      // Two touches - pinch zoom
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > 0) {
        const scale = distance / initialPinchDistance;
        const newZoom = Math.min(Math.max(initialZoom * scale, 0.3), 3);
        setZoom(newZoom);
      }
    }
  }, [isPanning, touchStart, panStart, initialPinchDistance, initialZoom]);

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
    setTouchStart(null);
    setInitialPinchDistance(null);
  }, []);

  // Zoom handlers
  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.2, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.2, 0.3));
  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Node interaction with click tracking
  const onNodeClick = useCallback((node: KnowledgeGraphNode, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const isMultiSelect = e.ctrlKey || e.metaKey; // Ctrl or Cmd key
    const action = handleNodeClick(node.id, isMultiSelect);
    if (action === 'open' && node.type !== 'block') {
      onPageSelect?.(node.id);
    }
  }, [handleNodeClick, onPageSelect]);

  // Get active node IDs from saved subgraphs
  const activeNodeIds = useMemo(() => getActiveNodeIds(), [getActiveNodeIds]);

  // Get the preview node data
  const previewNode = useMemo(() => {
    if (!previewNodeId) return null;
    return nodes.find((n) => n.id === previewNodeId) || null;
  }, [previewNodeId, nodes]);

  // Get preview node position for popup
  const previewNodePosition = useMemo(() => {
    if (!previewNodeId) return { x: 0, y: 0 };
    const pos = positions.get(previewNodeId);
    if (!pos) return { x: 0, y: 0 };
    // Apply transform to get screen coordinates
    return {
      x: pos.x * zoom + pan.x,
      y: pos.y * zoom + pan.y,
    };
  }, [previewNodeId, positions, zoom, pan]);

  if (nodes.length === 0) {
    return (
      <div className={cn('flex items-center justify-center h-full bg-muted/30', className)}>
        <div className="text-center">
          <Network className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">No pages found. Create some pages to see the knowledge graph.</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={cn('relative h-full bg-muted/20 overflow-hidden', className)}>
      {/* Background pattern */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        <defs>
          <pattern id="graphGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.5" fill="currentColor" className="text-muted-foreground" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#graphGrid)" />
      </svg>

      {/* Main SVG */}
      <svg
        ref={svgRef}
        className="w-full h-full cursor-grab active:cursor-grabbing relative z-10 touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* SVG Definitions for arrow markers */}
        <defs>
          <marker
            id="arrow-link"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path
              d="M 0 0 L 10 5 L 0 10 z"
              fill={LINK_COLOR}
              fillOpacity={0.6}
            />
          </marker>
        </defs>
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Edges - only actual page links */}
          {edges.map((edge) => {
            const sourcePos = positions.get(edge.source);
            const targetPos = positions.get(edge.target);
            if (!sourcePos || !targetPos) return null;

            // Check if edge is connected to any multi-selected node
            const isConnectedToMultiSelected = multiSelectedNodes.includes(edge.source) || multiSelectedNodes.includes(edge.target);
            
            // Get the selection colors for the connected selected nodes
            const sourceSelectionOrder = multiSelectedNodes.indexOf(edge.source);
            const targetSelectionOrder = multiSelectedNodes.indexOf(edge.target);
            
            // If connected to selected node, use that node's color
            let edgeColor = LINK_COLOR;
            if (isConnectedToMultiSelected) {
              const order = sourceSelectionOrder >= 0 ? sourceSelectionOrder : targetSelectionOrder;
              edgeColor = SELECTION_RING_COLORS[order % SELECTION_RING_COLORS.length];
            }
            
            // Calculate edge endpoint offset to avoid overlapping with node
            const dx = targetPos.x - sourcePos.x;
            const dy = targetPos.y - sourcePos.y;
            const length = Math.sqrt(dx * dx + dy * dy);
            const nodeRadius = 20; // Approximate node radius
            
            // Normalize and offset
            const offsetX = (dx / length) * nodeRadius;
            const offsetY = (dy / length) * nodeRadius;
            
            // Adjusted start and end points
            const x1 = sourcePos.x + offsetX;
            const y1 = sourcePos.y + offsetY;
            const x2 = targetPos.x - offsetX;
            const y2 = targetPos.y - offsetY;

            return (
              <g key={edge.id}>
                {/* Main edge line with arrow */}
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={edgeColor}
                  strokeWidth={isConnectedToMultiSelected ? 3 : 2}
                  strokeOpacity={isConnectedToMultiSelected ? 0.8 : 0.5}
                  markerEnd="url(#arrow-link)"
                  className="transition-all duration-150"
                />
                {/* Highlight for connected edges */}
                {isConnectedToMultiSelected && (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={edgeColor}
                    strokeWidth={5}
                    strokeOpacity={0.25}
                    className="pointer-events-none"
                  />
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const pos = positions.get(node.id);
            if (!pos) return null;

            const category = nodeTypeToCategory[node.type] || 'pages';
            const style = CATEGORY_STYLES[category];
            const color = node.color || style.color;
            const isSelected = selectedNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const isConnected = connectedNodeIds.has(node.id);
            const isPreview = previewNodeId === node.id;
            const isInActiveSubgraph = activeNodeIds.has(node.id);
            const isEditingSelected = !!(editingCategoryId && selectedNodeIdsForCategory.has(node.id));
            const opacity = getNodeOpacity(node, isSelected || isInActiveSubgraph || isEditingSelected);
            
            // Multi-selection state for visualization
            const selectionOrder = getSelectionOrder(node.id);
            const isMultiSelected = selectionOrder >= 0;
            
            // Get connected selected nodes for this node (for colored rings)
            const connectedSelectedNodes = multiSelectedNodes.length > 0 && isConnected && !isMultiSelected
              ? getConnectedSelectedNodes(node.id)
              : [];
            
            // Get the appropriate icon component
            const IconComponent = node.objectSubtype 
              ? objectSubtypeIcons[node.objectSubtype] 
              : nodeTypeIcons[node.type] || File;

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={(e) => onNodeClick(node, e)}
                onMouseEnter={() => hoverNode(node.id)}
                onMouseLeave={() => hoverNode(null)}
                className="cursor-pointer"
              >
                {/* Selection ring for multi-selected nodes */}
                {isMultiSelected && renderSelectionRing(0, 0, style.size, selectionOrder)}

                {/* Colored rings for connected nodes - each ring = connected to a different selected node */}
                {connectedSelectedNodes.length > 0 && 
                  renderConnectedNodeRings(0, 0, style.size, connectedSelectedNodes, multiSelectedNodes)
                }

                {/* Preview indicator (pulsing dashed circle) */}
                {isPreview && (
                  <circle
                    cx={0}
                    cy={0}
                    r={style.size + 12}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeOpacity={0.8}
                    strokeDasharray="4,2"
                    className="animate-pulse"
                  />
                )}

                {/* Editing mode selection ring */}
                {isEditingSelected && (
                  <circle
                    cx={0}
                    cy={0}
                    r={style.size + 8}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth={2}
                    strokeOpacity={0.6}
                    className="transition-all duration-150"
                  />
                )}

                {/* Node shape */}
                <g transform={`translate(${-pos.x}, ${-pos.y})`}>
                  {renderNodeShape(
                    pos.x,
                    pos.y,
                    category,
                    style.size,
                    color,
                    opacity,
                    isSelected || isEditingSelected || isMultiSelected,
                    isHovered
                  )}
                </g>

                {/* Label */}
                <g transform={`translate(0, ${style.size + 8})`}>
                  <rect
                    x={-40}
                    y={0}
                    width={80}
                    height={18}
                    rx={3}
                    fill="white"
                    fillOpacity={isHovered || isSelected || isPreview || isEditingSelected || isMultiSelected ? 0.95 : 0.85}
                    stroke={isSelected || isPreview || isEditingSelected || isMultiSelected ? '#000' : 'none'}
                    strokeWidth={0.5}
                  />
                  <text
                    x={0}
                    y={12}
                    textAnchor="middle"
                    fontSize={10}
                    fill="#374151"
                    fontWeight={isSelected || isPreview || isEditingSelected || isMultiSelected ? 600 : 400}
                    className="select-none pointer-events-none"
                  >
                    {node.label.length > 12 ? `${node.label.slice(0, 12)}...` : node.label}
                  </text>
                </g>

                {/* Type-specific icon (using foreignObject for React components) */}
                {!node.icon && (
                  <foreignObject
                    x={-8}
                    y={-8}
                    width={16}
                    height={16}
                    className="pointer-events-none"
                  >
                    <IconComponent 
                      className="w-4 h-4"
                      style={{ color: '#ffffff' }}
                    />
                  </foreignObject>
                )}

                {/* Custom emoji icon (if provided) */}
                {node.icon && (
                  <text
                    x={0}
                    y={4}
                    textAnchor="middle"
                    fontSize={12}
                    className="select-none pointer-events-none"
                  >
                    {node.icon}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Node Preview Popup */}
      <NodePreviewPopup
        node={previewNode}
        position={previewNodePosition}
        isOpen={!!previewNodeId}
        onOpen={() => {
          if (previewNode && previewNode.type !== 'block') {
            onPageSelect?.(previewNode.id);
            clearPreview();
          }
        }}
        onClose={clearPreview}
        className="z-40"
      />

      {/* Zoom controls - larger on mobile for touch */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-background/90 backdrop-blur-sm rounded-lg p-1 md:p-1 border shadow-sm z-20">
        <Button variant="ghost" size="icon" className="h-11 w-11 md:h-8 md:w-8" onClick={handleZoomOut}>
          <ZoomOut className="h-5 w-5 md:h-4 md:w-4" />
        </Button>
        <span className="text-sm md:text-xs text-muted-foreground w-14 md:w-12 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="ghost" size="icon" className="h-11 w-11 md:h-8 md:w-8" onClick={handleZoomIn}>
          <ZoomIn className="h-5 w-5 md:h-4 md:w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-11 w-11 md:h-8 md:w-8" onClick={handleZoomReset}>
          <Maximize className="h-5 w-5 md:h-4 md:w-4" />
        </Button>
      </div>

      {/* Status bar - simplified on mobile */}
      <div className="absolute top-4 left-4 flex items-center gap-2 bg-background/90 backdrop-blur-sm rounded-lg px-2 md:px-3 py-1.5 md:py-2 border shadow-sm z-20">
        <Network className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium hidden sm:inline">
          {editingCategoryId ? 'Select Nodes for Category' : 'Knowledge Graph'}
        </span>
        <Badge variant="secondary" className="text-xs">
          {nodes.length} nodes
        </Badge>
        {enabledCategories.length > 0 && (
          <Badge variant="outline" className="text-xs hidden md:flex">
            {enabledCategories.length} categories
          </Badge>
        )}
        {editingCategoryId && (
          <Badge variant="default" className="text-xs bg-green-600">
            {selectedNodeIdsForCategory.size} selected
          </Badge>
        )}
        {multiSelectedNodes.length > 0 && !editingCategoryId && (
          <Badge variant="default" className="text-xs">
            {multiSelectedNodes.length} selected
          </Badge>
        )}
        {previewNodeId && !editingCategoryId && (
          <Badge variant="default" className="text-xs animate-pulse hidden md:flex">
            Tap again to open
          </Badge>
        )}
      </div>

      {/* Multi-select instructions - hidden on mobile */}
      {!editingCategoryId && (
        <div className="absolute top-16 left-4 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded z-20 hidden md:block">
          Ctrl/Cmd + Click to multi-select and visualize connections
        </div>
      )}

      {/* Legend - hidden on mobile, use bottom sheet or menu instead */}
      <div className="absolute top-4 right-4 bg-background/90 backdrop-blur-sm rounded-lg p-2 border shadow-sm z-20 hidden md:block">
        <div className="text-xs font-medium mb-1.5 text-muted-foreground">Active Categories</div>
        <div className="flex gap-2">
          {enabledCategories.map((cat) => {
            const style = CATEGORY_STYLES[cat];
            if (!style) return null;
            return (
              <div key={cat} className="flex items-center gap-1 text-xs">
                <div
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: style.color }}
                />
                <span className="capitalize">{cat}</span>
              </div>
            );
          })}
        </div>
        
        {/* Connection Legend */}
        <div className="mt-2 pt-2 border-t">
          <div className="text-xs font-medium mb-1 text-muted-foreground">Connections</div>
          <div className="flex items-center gap-1 text-xs">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: LINK_COLOR }}
            />
            <span>Page Links</span>
          </div>
        </div>

        {/* Selection Colors Legend (when multi-selected) */}
        {multiSelectedNodes.length > 0 && (
          <div className="mt-2 pt-2 border-t">
            <div className="text-xs font-medium mb-1 text-muted-foreground">Selection Colors</div>
            <div className="flex flex-wrap gap-1">
              {multiSelectedNodes.map((nodeId, index) => {
                const node = nodes.find(n => n.id === nodeId);
                if (!node) return null;
                return (
                  <div key={nodeId} className="flex items-center gap-1 text-xs">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: SELECTION_RING_COLORS[index % SELECTION_RING_COLORS.length] }}
                    />
                    <span>{node.label.slice(0, 8)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default InteractiveKnowledgeGraph;
