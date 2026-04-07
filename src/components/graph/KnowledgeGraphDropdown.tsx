'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Network, Plus, Trash2, Check, Edit3, Save, X, GitBranch, Layers } from 'lucide-react';
import { useGraphStore, type GraphCategory, type CustomCategory, type SavedSubgraph } from '@/store/graphStore';
import { cn } from '@/lib/utils';

interface KnowledgeGraphDropdownProps {
  onToggleGraph: () => void;
  isGraphVisible: boolean;
}

const CATEGORY_INFO: Record<GraphCategory, { label: string; color: string; description: string }> = {
  pages: { label: 'Pages', color: '#6366f1', description: 'Show all pages as rectangles' },
  tags: { label: 'Tags', color: '#f59e0b', description: 'Show tag pages as triangles' },
  objects: { label: 'Objects', color: '#22c55e', description: 'Show blocks as circles' },
};

export function KnowledgeGraphDropdown({ onToggleGraph, isGraphVisible }: KnowledgeGraphDropdownProps) {
  const {
    enabledCategories,
    toggleCategory,
    customCategories,
    createCustomCategory,
    deleteCustomCategory,
    startEditingCategory,
    stopEditingCategory,
    editingCategoryId,
    saveCustomCategoryNodes,
    selectedNodeOpacity,
    nonSelectedNodeOpacity,
    setSelectedNodeOpacity,
    setNonSelectedNodeOpacity,
    savedSubgraphs,
    createSavedSubgraph,
    deleteSavedSubgraph,
    toggleActiveSubgraph,
    activeSubgraphIds,
    subgraphOperation,
    setSubgraphOperation,
    selectedNodeId,
    connectedNodeIds,
  } = useGraphStore();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCreateSubgraphDialog, setShowCreateSubgraphDialog] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#6366f1');
  const [newCategoryShape, setNewCategoryShape] = useState<CustomCategory['shape']>('circle');
  const [newSubgraphName, setNewSubgraphName] = useState('');
  const [newSubgraphColor, setNewSubgraphColor] = useState('#3b82f6');

  const handleCreateCategory = async () => {
    if (newCategoryName.trim()) {
      const id = await createCustomCategory(newCategoryName.trim(), newCategoryColor, newCategoryShape);
      if (id) {
        // Automatically start editing to select nodes
        startEditingCategory(id);
      }
      setNewCategoryName('');
      setNewCategoryColor('#6366f1');
      setNewCategoryShape('circle');
      setShowCreateDialog(false);
      onToggleGraph();
    }
  };

  const handleCreateSubgraph = async () => {
    if (newSubgraphName.trim()) {
      await createSavedSubgraph(newSubgraphName.trim(), newSubgraphColor);
      setNewSubgraphName('');
      setNewSubgraphColor('#3b82f6');
      setShowCreateSubgraphDialog(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={isGraphVisible ? 'secondary' : 'ghost'}
            className={cn(
              'h-8 w-full justify-start gap-2 px-2 text-sm',
              isGraphVisible && 'bg-primary/10 text-primary'
            )}
          >
            <Network className="h-4 w-4" />
            <span>Knowledge Graph</span>
            {isGraphVisible && (
              <span className="ml-auto text-xs bg-primary/20 px-1.5 py-0.5 rounded">
                {enabledCategories.length} on
              </span>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-80">
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            Toggle Categories
          </DropdownMenuLabel>
          
          {/* Built-in Categories */}
          {(Object.keys(CATEGORY_INFO) as GraphCategory[]).map((category) => {
            const info = CATEGORY_INFO[category];
            const isEnabled = enabledCategories.includes(category);
            
            return (
              <DropdownMenuItem
                key={category}
                onClick={() => toggleCategory(category)}
                className="flex items-center gap-2"
              >
                <div
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: info.color, opacity: isEnabled ? 1 : 0.3 }}
                />
                <div className="flex-1">
                  <span className={cn(!isEnabled && 'text-muted-foreground')}>
                    {info.label}
                  </span>
                  <p className="text-xs text-muted-foreground">{info.description}</p>
                </div>
                {isEnabled && (
                  <Check className="h-4 w-4 ml-auto text-primary" />
                )}
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuSeparator />

          {/* Custom Categories */}
          {customCategories.length > 0 && (
            <>
              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                Custom Categories
              </DropdownMenuLabel>
              {customCategories.map((cat) => {
                const isEnabled = enabledCategories.includes(cat.id as GraphCategory);
                const isEditing = editingCategoryId === cat.id;
                
                return (
                  <div key={cat.id} className="flex items-center gap-1 px-2">
                    <DropdownMenuItem
                      onClick={() => toggleCategory(cat.id as GraphCategory)}
                      className="flex-1 flex items-center gap-2"
                    >
                      <div
                        className="w-3 h-3 rounded-sm"
                        style={{ backgroundColor: cat.color, opacity: isEnabled ? 1 : 0.3 }}
                      />
                      <span className={cn(!isEnabled && 'text-muted-foreground')}>
                        {cat.name}
                      </span>
                      {cat.nodeIds.length > 0 && (
                        <span className="text-xs text-muted-foreground">({cat.nodeIds.length})</span>
                      )}
                      {isEnabled && (
                        <Check className="h-4 w-4 ml-auto text-primary" />
                      )}
                    </DropdownMenuItem>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        startEditingCategory(cat.id);
                        onToggleGraph();
                      }}
                    >
                      <Edit3 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await deleteCustomCategory(cat.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
              <DropdownMenuSeparator />
            </>
          )}

          {/* Create Custom Category */}
          <DropdownMenuItem onClick={() => setShowCreateDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Custom Category
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          {/* Saved Subgraphs */}
          {savedSubgraphs.length > 0 && (
            <>
              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                Saved Subgraphs
              </DropdownMenuLabel>
              {savedSubgraphs.map((subgraph) => {
                const isActive = activeSubgraphIds.has(subgraph.id);
                return (
                  <div key={subgraph.id} className="flex items-center gap-1 px-2">
                    <DropdownMenuItem
                      onClick={() => toggleActiveSubgraph(subgraph.id)}
                      className="flex-1 flex items-center gap-2"
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: subgraph.color, opacity: isActive ? 1 : 0.3 }}
                      />
                      <span className={cn(!isActive && 'text-muted-foreground')}>
                        {subgraph.name}
                      </span>
                      <span className="text-xs text-muted-foreground">({subgraph.nodeIds.length})</span>
                      {isActive && (
                        <Check className="h-4 w-4 ml-auto text-primary" />
                      )}
                    </DropdownMenuItem>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-destructive"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await deleteSavedSubgraph(subgraph.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
              
              {/* Subgraph Operations */}
              <div className="px-2 py-1.5">
                <Label className="text-xs">Operation</Label>
                <div className="flex gap-2 mt-1">
                  <Button
                    variant={subgraphOperation === 'union' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSubgraphOperation('union')}
                    className="flex-1 h-7 text-xs"
                  >
                    Union
                  </Button>
                  <Button
                    variant={subgraphOperation === 'intersection' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSubgraphOperation('intersection')}
                    className="flex-1 h-7 text-xs"
                  >
                    Intersection
                  </Button>
                </div>
              </div>
              
              <DropdownMenuSeparator />
            </>
          )}

          {/* Save Current Selection as Subgraph */}
          {selectedNodeId && (
            <DropdownMenuItem onClick={() => setShowCreateSubgraphDialog(true)}>
              <Save className="h-4 w-4 mr-2" />
              Save Selection as Subgraph
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {/* Transparency Controls */}
          <div className="px-2 py-1.5 space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs">Selected node opacity</Label>
                <span className="text-xs text-muted-foreground">{Math.round(selectedNodeOpacity * 100)}%</span>
              </div>
              <Slider
                value={[selectedNodeOpacity * 100]}
                onValueChange={([v]) => setSelectedNodeOpacity(v / 100)}
                min={20}
                max={100}
                step={5}
                className="w-full"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <Label className="text-xs">Non-selected opacity</Label>
                <span className="text-xs text-muted-foreground">{Math.round(nonSelectedNodeOpacity * 100)}%</span>
              </div>
              <Slider
                value={[nonSelectedNodeOpacity * 100]}
                onValueChange={([v]) => setNonSelectedNodeOpacity(v / 100)}
                min={5}
                max={80}
                step={5}
                className="w-full"
              />
            </div>
          </div>

          <DropdownMenuSeparator />

          {/* Open Graph Button */}
          <DropdownMenuItem
            onClick={onToggleGraph}
            className="bg-primary/10 text-primary font-medium"
          >
            <Network className="h-4 w-4 mr-2" />
            {isGraphVisible ? 'Hide Knowledge Graph' : 'Show Knowledge Graph'}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Custom Category Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Custom Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="w-12 h-8 p-1"
                />
                <Input
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Shape</Label>
              <div className="flex gap-2 flex-wrap">
                {(['circle', 'square', 'triangle', 'diamond', 'pentagon'] as const).map((shape) => (
                  <Button
                    key={shape}
                    variant={newCategoryShape === shape ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setNewCategoryShape(shape)}
                  >
                    {shape}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCategory} disabled={!newCategoryName.trim()}>
              Create & Select Nodes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Subgraph Dialog */}
      <Dialog open={showCreateSubgraphDialog} onOpenChange={setShowCreateSubgraphDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Save Selection as Subgraph</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={newSubgraphName}
                onChange={(e) => setNewSubgraphName(e.target.value)}
                placeholder="Subgraph name"
              />
            </div>
            <div className="space-y-2">
              <Label>Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newSubgraphColor}
                  onChange={(e) => setNewSubgraphColor(e.target.value)}
                  className="w-12 h-8 p-1"
                />
                <Input
                  value={newSubgraphColor}
                  onChange={(e) => setNewSubgraphColor(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              This will save the selected node and its {connectedNodeIds.size} connected nodes.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateSubgraphDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateSubgraph} disabled={!newSubgraphName.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Editing Mode Banner */}
      {editingCategoryId && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 z-50">
          <Edit3 className="h-4 w-4" />
          <span className="text-sm">Select nodes for the category</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={async () => {
              await saveCustomCategoryNodes(editingCategoryId, false);
            }}
          >
            <Save className="h-4 w-4 mr-1" /> Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={stopEditingCategory}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </>
  );
}

export default KnowledgeGraphDropdown;
