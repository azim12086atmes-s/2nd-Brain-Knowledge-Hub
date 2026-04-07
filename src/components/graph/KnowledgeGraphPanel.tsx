'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Network,
  Plus,
  Trash2,
  Check,
  Edit3,
  Save,
  X,
  ChevronDown,
  ChevronRight,
  Settings2,
  FolderOpen,
} from 'lucide-react';
import { useGraphStore, type GraphCategory, type CustomCategory } from '@/store/graphStore';
import { cn } from '@/lib/utils';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { CategoryExplorer } from '@/components/explorer/CategoryExplorer';

interface KnowledgeGraphPanelProps {
  onToggleGraph: () => void;
  isGraphVisible: boolean;
  onPageSelect?: (pageId: string) => void;
}

const CATEGORY_INFO: Record<GraphCategory, { label: string; color: string; description: string }> = {
  pages: { label: 'Pages', color: '#6366f1', description: 'All pages' },
  tags: { label: 'Tags', color: '#f59e0b', description: 'Tag pages' },
  objects: { label: 'Objects', color: '#22c55e', description: 'Content blocks' },
};

export function KnowledgeGraphPanel({ onToggleGraph, isGraphVisible, onPageSelect }: KnowledgeGraphPanelProps) {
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
    selectedNodeId,
    connectedNodeIds,
    selectedNodeIdsForCategory,
  } = useGraphStore();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCategoryExplorer, setShowCategoryExplorer] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#6366f1');
  const [newCategoryShape, setNewCategoryShape] = useState<CustomCategory['shape']>('circle');
  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [subgraphsOpen, setSubgraphsOpen] = useState(false);
  const [includeConnected, setIncludeConnected] = useState(false);

  const handleCreateCategory = async () => {
    if (newCategoryName.trim()) {
      const id = await createCustomCategory(newCategoryName.trim(), newCategoryColor, 'custom');
      startEditingCategory(id);
      setNewCategoryName('');
      setNewCategoryColor('#6366f1');
      setNewCategoryShape('circle');
      setShowCreateDialog(false);
      onToggleGraph();
    }
  };

  return (
    <div className="flex flex-col border-t bg-muted/30">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/50">
        <div className="flex items-center gap-2">
          <Network className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-medium">Knowledge Graph</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowCategoryExplorer(true)}
            className="h-6 w-6 p-0"
            title="Open Category Explorer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={isGraphVisible ? 'secondary' : 'ghost'}
            size="sm"
            onClick={onToggleGraph}
            className="h-6 text-xs"
          >
            {isGraphVisible ? 'Hide' : 'Show'}
          </Button>
        </div>
      </div>

      {/* Panel Content */}
      <div className="flex-1 overflow-y-auto max-h-64 p-2 space-y-2">
        {/* Categories Section */}
        <Collapsible open={categoriesOpen} onOpenChange={setCategoriesOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/50 rounded">
            <span>Categories</span>
            {categoriesOpen ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1 pt-1">
            {/* Built-in Categories */}
            {(Object.keys(CATEGORY_INFO) as GraphCategory[]).map((category) => {
              const info = CATEGORY_INFO[category];
              const isEnabled = enabledCategories.includes(category);

              return (
                <Button
                  key={category}
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleCategory(category)}
                  className={cn(
                    'w-full justify-start gap-2 h-7 text-xs',
                    isEnabled && 'bg-primary/10'
                  )}
                >
                  <div
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: info.color, opacity: isEnabled ? 1 : 0.3 }}
                  />
                  <span className={cn(!isEnabled && 'text-muted-foreground')}>
                    {info.label}
                  </span>
                  {isEnabled && <Check className="h-3 w-3 ml-auto text-primary" />}
                </Button>
              );
            })}

            {/* Custom Categories */}
            {customCategories.length > 0 && (
              <div className="pt-1 border-t mt-1">
                {customCategories.map((cat) => {
                  const isEnabled = enabledCategories.includes(cat.id as GraphCategory);

                  return (
                    <div key={cat.id} className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleCategory(cat.id as GraphCategory)}
                        className={cn(
                          'flex-1 justify-start gap-2 h-7 text-xs',
                          isEnabled && 'bg-primary/10'
                        )}
                      >
                        <div
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: cat.color, opacity: isEnabled ? 1 : 0.3 }}
                        />
                        <span className={cn(!isEnabled && 'text-muted-foreground')}>
                          {cat.name}
                        </span>
                        {isEnabled && <Check className="h-3 w-3 ml-auto text-primary" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        onClick={() => {
                          startEditingCategory(cat.id);
                          onToggleGraph();
                        }}
                      >
                        <Edit3 className="h-2.5 w-2.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 text-destructive"
                        onClick={() => deleteCustomCategory(cat.id)}
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add Custom Category */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCreateDialog(true)}
              className="w-full justify-start gap-2 h-7 text-xs text-muted-foreground"
            >
              <Plus className="h-3 w-3" />
              New Category
            </Button>
          </CollapsibleContent>
        </Collapsible>

        {/* Filters Section */}
        <Collapsible open={filtersOpen} onOpenChange={setFiltersOpen}>
          <CollapsibleTrigger className="flex items-center justify-between w-full px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/50 rounded">
            <span>Filters & Opacity</span>
            {filtersOpen ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-2 pt-2">
            {/* Explanation */}
            <div className="px-2 py-1 text-[10px] text-muted-foreground bg-muted/50 rounded">
              Toggle categories above. Nodes in enabled categories use "Active" opacity, others use "Inactive" opacity.
            </div>
            
            {/* Selected Node Opacity */}
            <div className="space-y-1 px-2">
              <div className="flex justify-between">
                <Label className="text-[10px] font-medium">Active opacity</Label>
                <span className="text-[10px] text-muted-foreground">
                  {Math.round(selectedNodeOpacity * 100)}%
                </span>
              </div>
              <Slider
                value={[selectedNodeOpacity * 100]}
                onValueChange={([v]) => setSelectedNodeOpacity(v / 100)}
                min={20}
                max={100}
                step={5}
                className="w-full h-1"
              />
            </div>

            {/* Non-Selected Node Opacity */}
            <div className="space-y-1 px-2">
              <div className="flex justify-between">
                <Label className="text-[10px] font-medium">Inactive opacity</Label>
                <span className="text-[10px] text-muted-foreground">
                  {Math.round(nonSelectedNodeOpacity * 100)}%
                </span>
              </div>
              <Slider
                value={[nonSelectedNodeOpacity * 100]}
                onValueChange={([v]) => setNonSelectedNodeOpacity(v / 100)}
                min={5}
                max={80}
                step={5}
                className="w-full h-1"
              />
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Saved Subgraphs Section */}
        {savedSubgraphs.length > 0 && (
          <Collapsible open={subgraphsOpen} onOpenChange={setSubgraphsOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/50 rounded">
              <span>Saved Subgraphs</span>
              {subgraphsOpen ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 pt-1">
              {savedSubgraphs.map((subgraph) => {
                const isActive = activeSubgraphIds.has(subgraph.id);
                return (
                  <div key={subgraph.id} className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleActiveSubgraph(subgraph.id)}
                      className={cn(
                        'flex-1 justify-start gap-2 h-7 text-xs',
                        isActive && 'bg-primary/10'
                      )}
                    >
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: subgraph.color, opacity: isActive ? 1 : 0.3 }}
                      />
                      <span className={cn(!isActive && 'text-muted-foreground')}>
                        {subgraph.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        ({subgraph.nodeIds.length})
                      </span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 text-destructive"
                      onClick={() => deleteSavedSubgraph(subgraph.id)}
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </Button>
                  </div>
                );
              })}
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>

      {/* Create Custom Category Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-sm">Create Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Name</Label>
              <Input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Category name"
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="w-10 h-8 p-1"
                />
                <Input
                  value={newCategoryColor}
                  onChange={(e) => setNewCategoryColor(e.target.value)}
                  className="flex-1 h-8 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Shape</Label>
              <div className="flex gap-1 flex-wrap">
                {(['circle', 'square', 'triangle', 'diamond', 'pentagon'] as const).map((shape) => (
                  <Button
                    key={shape}
                    variant={newCategoryShape === shape ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setNewCategoryShape(shape)}
                    className="h-6 text-[10px] px-2"
                  >
                    {shape}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreateCategory} disabled={!newCategoryName.trim()}>
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Editing Mode Banner */}
      {editingCategoryId && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg flex items-center gap-3 z-50">
          <Edit3 className="h-4 w-4" />
          <span className="text-sm">
            Click nodes to toggle selection ({selectedNodeIdsForCategory.size} selected)
          </span>
          <label className="flex items-center gap-1.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={includeConnected}
              onChange={(e) => setIncludeConnected(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-primary-foreground/30"
            />
            <span>Include connected</span>
          </label>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              saveCustomCategoryNodes(editingCategoryId, includeConnected);
              setIncludeConnected(false);
            }}
          >
            <Save className="h-4 w-4 mr-1" /> Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              stopEditingCategory();
              setIncludeConnected(false);
            }}
            className="text-primary-foreground hover:bg-primary-foreground/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Category Explorer Dialog */}
      <CategoryExplorer
        open={showCategoryExplorer}
        onOpenChange={setShowCategoryExplorer}
        onPageSelect={onPageSelect}
      />
    </div>
  );
}

export default KnowledgeGraphPanel;
