'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useGraphStore } from '@/store/graphStore';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Network,
  Filter,
  Eye,
  EyeOff,
  Layers,
  Save,
  Trash2,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  Maximize,
  GitBranch,
  X,
  Circle,
  Square,
  Triangle,
  Hexagon,
} from 'lucide-react';
import type { KnowledgeGraphNode, KnowledgeGraphEdge, SavedSubgraph } from '@/types';

interface KnowledgeGraphViewProps {
  workspaceId: string;
  className?: string;
}

// Obsidian-like node configurations with different shapes
const NODE_CONFIGS = {
  page: { 
    size: 10,           // Base size
    color: '#6366f1',   // Indigo
    shape: 'circle' as const,
  },
  folder: { 
    size: 12, 
    color: '#8b5cf6',   // Purple
    shape: 'circle' as const,
  },
  database: { 
    size: 11, 
    color: '#ec4899',   // Pink
    shape: 'pentagon' as const,
  },
  tag: { 
    size: 8, 
    color: '#f59e0b',   // Amber
    shape: 'triangle' as const,
  },
  block: { 
    size: 6, 
    color: '#22c55e',   // Green
    shape: 'square' as const,
  },
};

// Legacy colors for edges
const EDGE_COLORS = {
  parent: '#6366f1',
  link: '#22c55e',
  tag: '#f59e0b',
  relation: '#8b5cf6',
};

// Generate polygon points for different shapes
function getShapePoints(
  shape: 'circle' | 'square' | 'triangle' | 'diamond' | 'pentagon' | 'hexagon' | 'rectangle',
  x: number,
  y: number,
  size: number
): string {
  switch (shape) {
    case 'square':
      const half = size * 0.8;
      return `${x - half},${y - half} ${x + half},${y - half} ${x + half},${y + half} ${x - half},${y + half}`;
    case 'rectangle':
      const w = size * 1.4;
      const h = size * 0.8;
      return `${x - w},${y - h} ${x + w},${y - h} ${x + w},${y + h} ${x - w},${y + h}`;
    case 'triangle':
      return `${x},${y - size} ${x + size * 0.866},${y + size * 0.5} ${x - size * 0.866},${y + size * 0.5}`;
    case 'diamond':
      return `${x},${y - size} ${x + size},${y} ${x},${y + size} ${x - size},${y}`;
    case 'pentagon':
      const points: string[] = [];
      for (let i = 0; i < 5; i++) {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        points.push(`${x + size * Math.cos(angle)},${y + size * Math.sin(angle)}`);
      }
      return points.join(' ');
    case 'hexagon':
      const hexPoints: string[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = (i * 2 * Math.PI) / 6;
        hexPoints.push(`${x + size * Math.cos(angle)},${y + size * Math.sin(angle)}`);
      }
      return hexPoints.join(' ');
    default:
      return '';
  }
}

// Render node shape based on type (Obsidian-like)
function renderNodeShape(
  x: number,
  y: number,
  nodeType: string,
  size: number,
  color: string,
  opacity: number,
  isSelected: boolean,
  isHovered: boolean
): React.ReactNode {
  const config = NODE_CONFIGS[nodeType as keyof typeof NODE_CONFIGS] || NODE_CONFIGS.page;
  const actualSize = size * (isHovered ? 1.4 : 1);
  const shape = config.shape;

  const key = `${x}-${y}-${nodeType}`;

  switch (shape) {
    case 'circle':
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={actualSize}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#fff' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-200"
        />
      );
    case 'square':
      return (
        <rect
          key={key}
          x={x - actualSize * 0.7}
          y={y - actualSize * 0.7}
          width={actualSize * 1.4}
          height={actualSize * 1.4}
          rx={2}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#fff' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-200"
        />
      );
    case 'triangle':
      return (
        <polygon
          key={key}
          points={getShapePoints('triangle', x, y, actualSize)}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#fff' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-200"
        />
      );
    case 'pentagon':
      return (
        <polygon
          key={key}
          points={getShapePoints('pentagon', x, y, actualSize)}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#fff' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-200"
        />
      );
    default:
      return (
        <circle
          key={key}
          cx={x}
          cy={y}
          r={actualSize}
          fill={color}
          fillOpacity={opacity}
          stroke={isSelected ? '#fff' : 'none'}
          strokeWidth={isSelected ? 2 : 0}
          className="transition-all duration-200"
        />
      );
  }
}

export function KnowledgeGraphView({ workspaceId, className }: KnowledgeGraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // View state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [newSubgraphName, setNewSubgraphName] = useState('');
  const [newSubgraphCategory, setNewSubgraphCategory] = useState('');

  // Graph store
  const {
    nodes,
    edges,
    isLoading,
    error,
    selectedNodeId,
    hoveredNodeId,
    relationshipMode,
    showObjects,
    showTagsSubtree,
    selectedNodeOpacity,
    nonSelectedNodeOpacity,
    savedSubgraphs,
    activeSubgraphIds,
    subgraphOperation,
    setGraph,
    setLoading,
    setError,
    selectNode,
    hoverNode,
    toggleRelationshipMode,
    setShowObjects,
    setShowTagsSubtree,
    setSelectedNodeOpacity,
    setNonSelectedNodeOpacity,
    setSavedSubgraphs,
    addSavedSubgraph,
    removeSavedSubgraph,
    toggleActiveSubgraph,
    setSubgraphOperation,
    getFilteredNodes,
    getActiveNodeIds,
  } = useGraphStore();

  // Fetch graph data
  useEffect(() => {
    const fetchGraphData = async () => {
      setLoading(true);
      try {
        // Fetch pages for nodes
        const pagesRes = await fetch(`/api/pages?workspaceId=${workspaceId}`);
        const pagesData = await pagesRes.json();

        // Fetch saved subgraphs
        const subgraphsRes = await fetch(`/api/saved-subgraphs?workspaceId=${workspaceId}`);
        const subgraphsData = await subgraphsRes.json();

        // Transform pages to nodes with proper types
        const graphNodes: KnowledgeGraphNode[] = (pagesData.pages || []).map((page: any) => ({
          id: page.id,
          type: page.type === 'folder' ? 'folder' : page.type === 'database' ? 'database' : 'page',
          label: page.title || 'Untitled',
          icon: page.icon,
          color: page.isFavorite ? '#f59e0b' : undefined, // Favorites get amber color
        }));

        // Create edges from page hierarchy
        const graphEdges: KnowledgeGraphEdge[] = [];
        (pagesData.pages || []).forEach((page: any) => {
          if (page.parentId) {
            graphEdges.push({
              id: `edge-${page.id}-${page.parentId}`,
              source: page.parentId,
              target: page.id,
              type: 'parent',
            });
          }
        });

        setGraph({ nodes: graphNodes, edges: graphEdges });
        setSavedSubgraphs(subgraphsData.data || []);
      } catch (err) {
        setError('Failed to load graph data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (workspaceId) {
      fetchGraphData();
    }
  }, [workspaceId, setGraph, setLoading, setError, setSavedSubgraphs]);

  // Calculate node positions using force simulation (simplified)
  const [nodePositions, setNodePositions] = useState<Map<string, { x: number; y: number }>>(new Map());

  useEffect(() => {
    if (nodes.length === 0) return;

    // Simple force-directed layout approximation
    const positions = new Map<string, { x: number; y: number }>();
    const filteredNodes = getFilteredNodes();
    
    // Group by hierarchy level
    const levels = new Map<string | null, KnowledgeGraphNode[]>();
    filteredNodes.forEach(node => {
      const parentEdge = edges.find(e => e.target === node.id && e.type === 'parent');
      const parentId = parentEdge?.source || null;
      if (!levels.has(parentId)) {
        levels.set(parentId, []);
      }
      levels.get(parentId)!.push(node);
    });

    // Position nodes in a radial layout
    const centerX = 500;
    const centerY = 400;
    const radiusStep = 150;

    // Root level (no parent)
    const rootNodes = levels.get(null) || [];
    rootNodes.forEach((node, index) => {
      const angle = (index / Math.max(rootNodes.length, 1)) * 2 * Math.PI - Math.PI / 2;
      positions.set(node.id, {
        x: centerX + 50 * Math.cos(angle),
        y: centerY + 50 * Math.sin(angle),
      });
    });

    // Child levels
    let currentRadius = radiusStep;
    levels.forEach((nodesAtLevel, parentId) => {
      if (parentId === null) return;
      
      const parentPos = positions.get(parentId);
      if (!parentPos) return;

      nodesAtLevel.forEach((node, index) => {
        const angle = (index / Math.max(nodesAtLevel.length, 1)) * Math.PI - Math.PI / 2;
        positions.set(node.id, {
          x: parentPos.x + currentRadius * Math.cos(angle) * 0.5,
          y: parentPos.y + currentRadius * Math.sin(angle) * 0.5,
        });
      });
    });

    // Fallback: simple grid for any nodes without positions
    const cols = Math.ceil(Math.sqrt(filteredNodes.length));
    filteredNodes.forEach((node, index) => {
      if (!positions.has(node.id)) {
        const row = Math.floor(index / cols);
        const col = index % cols;
        positions.set(node.id, {
          x: 100 + col * 150,
          y: 100 + row * 120,
        });
      }
    });

    setNodePositions(positions);
  }, [nodes, edges, getFilteredNodes]);

  // Pan handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 0 && e.target === svgRef.current) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }, [pan]);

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

  // Zoom handlers
  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.2, 3));
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.2, 0.3));
  const handleZoomReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Node click handler
  const handleNodeClick = useCallback((node: KnowledgeGraphNode) => {
    selectNode(node.id);
  }, [selectNode]);

  // Save subgraph handler
  const handleSaveSubgraph = async () => {
    if (!newSubgraphName.trim()) return;

    const activeNodeIds = Array.from(getActiveNodeIds());
    
    try {
      const res = await fetch('/api/saved-subgraphs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workspaceId,
          name: newSubgraphName,
          category: newSubgraphCategory || null,
          nodeIds: activeNodeIds,
          filterConfig: {
            showObjects,
            showTagsSubtree,
          },
        }),
      });

      const data = await res.json();
      addSavedSubgraph(data.data);
      setSaveDialogOpen(false);
      setNewSubgraphName('');
      setNewSubgraphCategory('');
    } catch (err) {
      console.error('Failed to save subgraph:', err);
    }
  };

  // Delete subgraph handler
  const handleDeleteSubgraph = async (id: string) => {
    try {
      await fetch(`/api/saved-subgraphs?id=${id}`, { method: 'DELETE' });
      removeSavedSubgraph(id);
    } catch (err) {
      console.error('Failed to delete subgraph:', err);
    }
  };

  // Render helpers
  const filteredNodes = getFilteredNodes();
  const activeNodeIds = getActiveNodeIds();

  const getNodeOpacity = (nodeId: string) => {
    if (activeNodeIds.size > 0) {
      return activeNodeIds.has(nodeId) ? selectedNodeOpacity : nonSelectedNodeOpacity;
    }
    if (selectedNodeId === nodeId) {
      return selectedNodeOpacity;
    }
    return 1;
  };

  if (isLoading) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <div className="flex flex-col items-center gap-4">
          <Network className="h-12 w-12 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Loading knowledge graph...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn('flex items-center justify-center h-full', className)}>
        <div className="flex flex-col items-center gap-4 text-center">
          <X className="h-12 w-12 text-destructive" />
          <p className="text-destructive">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Network className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">Knowledge Graph</span>
          <Badge variant="secondary" className="ml-1">
            {filteredNodes.length} nodes
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Relationship Mode Toggle */}
          <Button
            variant={relationshipMode ? 'default' : 'outline'}
            size="sm"
            onClick={toggleRelationshipMode}
            className="gap-1"
          >
            <GitBranch className="h-4 w-4" />
            Relationship
          </Button>

          {/* Filters */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Filter className="h-4 w-4" />
                Filters
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuCheckboxItem
                checked={showObjects}
                onCheckedChange={setShowObjects}
              >
                <Eye className="h-4 w-4 mr-2" />
                Show Objects
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={showTagsSubtree}
                onCheckedChange={setShowTagsSubtree}
              >
                <Layers className="h-4 w-4 mr-2" />
                Show Tags Subtree
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5">
                <Label className="text-xs">Selected Opacity</Label>
                <Slider
                  value={[selectedNodeOpacity * 100]}
                  onValueChange={([v]) => setSelectedNodeOpacity(v / 100)}
                  min={0}
                  max={100}
                  step={5}
                  className="mt-1"
                />
              </div>
              <div className="px-2 py-1.5">
                <Label className="text-xs">Non-selected Opacity</Label>
                <Slider
                  value={[nonSelectedNodeOpacity * 100]}
                  onValueChange={([v]) => setNonSelectedNodeOpacity(v / 100)}
                  min={0}
                  max={100}
                  step={5}
                  className="mt-1"
                />
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Saved Subgraphs */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Save className="h-4 w-4" />
                Saved
                {activeSubgraphIds.size > 0 && (
                  <Badge variant="secondary" className="ml-1 h-4 px-1 text-xs">
                    {activeSubgraphIds.size}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              {savedSubgraphs.length === 0 ? (
                <div className="px-2 py-4 text-center text-sm text-muted-foreground">
                  No saved views yet
                </div>
              ) : (
                <>
                  {savedSubgraphs.map((subgraph) => (
                    <div
                      key={subgraph.id}
                      className="flex items-center justify-between px-2 py-1.5 hover:bg-accent rounded-sm"
                    >
                      <label className="flex items-center gap-2 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={activeSubgraphIds.has(subgraph.id)}
                          onChange={() => toggleActiveSubgraph(subgraph.id)}
                          className="rounded"
                        />
                        <span className="text-sm">{subgraph.name}</span>
                        {subgraph.category && (
                          <Badge variant="outline" className="text-xs">
                            {subgraph.category}
                          </Badge>
                        )}
                      </label>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => handleDeleteSubgraph(subgraph.id)}
                      >
                        <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  ))}
                  <DropdownMenuSeparator />
                  <div className="px-2 py-1.5">
                    <Label className="text-xs">Combine Method</Label>
                    <div className="flex gap-1 mt-1">
                      <Button
                        variant={subgraphOperation === 'union' ? 'default' : 'outline'}
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => setSubgraphOperation('union')}
                      >
                        Union
                      </Button>
                      <Button
                        variant={subgraphOperation === 'intersection' ? 'default' : 'outline'}
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => setSubgraphOperation('intersection')}
                      >
                        Intersect
                      </Button>
                    </div>
                  </div>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSaveDialogOpen(true)}>
                <Save className="h-4 w-4 mr-2" />
                Save Current View...
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 border-l pl-2">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleZoomReset}>
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Graph Canvas */}
      <div ref={containerRef} className="flex-1 overflow-hidden bg-muted/30 relative">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-30">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="0.5" fill="currentColor" className="text-muted-foreground" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#smallGrid)" />
          </svg>
        </div>

        <svg
          ref={svgRef}
          className="w-full h-full cursor-grab active:cursor-grabbing relative z-10"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {edges
              .filter((edge) => {
                const sourcePos = nodePositions.get(edge.source);
                const targetPos = nodePositions.get(edge.target);
                return sourcePos && targetPos;
              })
              .map((edge) => {
                const sourcePos = nodePositions.get(edge.source)!;
                const targetPos = nodePositions.get(edge.target)!;
                const edgeColor = EDGE_COLORS[edge.type] || '#6b7280';

                return (
                  <line
                    key={edge.id}
                    x1={sourcePos.x}
                    y1={sourcePos.y}
                    x2={targetPos.x}
                    y2={targetPos.y}
                    stroke={edgeColor}
                    strokeWidth={1.5}
                    strokeOpacity={0.4}
                    className="transition-all duration-200"
                  />
                );
              })}

            {/* Nodes */}
            {filteredNodes.map((node) => {
              const pos = nodePositions.get(node.id);
              if (!pos) return null;

              const config = NODE_CONFIGS[node.type as keyof typeof NODE_CONFIGS] || NODE_CONFIGS.page;
              const color = node.color || config.color;
              const opacity = getNodeOpacity(node.id);
              const isSelected = selectedNodeId === node.id;
              const isHovered = hoveredNodeId === node.id;

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  onMouseEnter={() => hoverNode(node.id)}
                  onMouseLeave={() => hoverNode(null)}
                  className="cursor-pointer"
                >
                  {/* Concentric rings for POV node in relationship mode */}
                  {relationshipMode && selectedNodeId === node.id && (
                    <>
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={config.size + 15}
                        fill="none"
                        stroke={color}
                        strokeWidth={2}
                        strokeOpacity={0.3}
                      />
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={config.size + 25}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        strokeOpacity={0.3}
                      />
                    </>
                  )}

                  {/* Glow effect for hovered/selected nodes */}
                  {(isHovered || isSelected) && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={config.size + 8}
                      fill={color}
                      opacity={0.2}
                      className="animate-pulse"
                    />
                  )}

                  {/* Node shape */}
                  {renderNodeShape(
                    pos.x,
                    pos.y,
                    node.type,
                    config.size,
                    color,
                    opacity,
                    isSelected,
                    isHovered
                  )}

                  {/* Label (shown on hover or for selected nodes) */}
                  {(isHovered || isSelected) && (
                    <g>
                      {/* Label background */}
                      <rect
                        x={pos.x - 50}
                        y={pos.y + config.size + 8}
                        width={100}
                        height={20}
                        rx={4}
                        fill="rgba(0,0,0,0.7)"
                      />
                      {/* Label text */}
                      <text
                        x={pos.x}
                        y={pos.y + config.size + 20}
                        textAnchor="middle"
                        fontSize={11}
                        fill="white"
                        fontWeight={500}
                        className="pointer-events-none select-none"
                      >
                        {node.label.length > 16 ? `${node.label.slice(0, 16)}...` : node.label}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-background/90 backdrop-blur-sm rounded-lg p-3 border text-xs">
          <div className="font-medium mb-2">Node Types</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span className="flex items-center gap-2">
              <Circle className="h-3 w-3 text-indigo-500" />
              Page
            </span>
            <span className="flex items-center gap-2">
              <Circle className="h-3 w-3 text-purple-500" />
              Folder
            </span>
            <span className="flex items-center gap-2">
              <Hexagon className="h-3 w-3 text-pink-500" />
              Database
            </span>
            <span className="flex items-center gap-2">
              <Triangle className="h-3 w-3 text-amber-500" />
              Tag
            </span>
          </div>
        </div>
      </div>

      {/* Save Subgraph Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Save Current View</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                placeholder="My important pages"
                value={newSubgraphName}
                onChange={(e) => setNewSubgraphName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Category (optional)</Label>
              <Input
                placeholder="Work, Personal, etc."
                value={newSubgraphCategory}
                onChange={(e) => setNewSubgraphCategory(e.target.value)}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              This will save {activeNodeIds.size > 0 ? activeNodeIds.size : filteredNodes.length} selected nodes.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveSubgraph} disabled={!newSubgraphName.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default KnowledgeGraphView;
