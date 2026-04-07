"use client";

import * as React from "react";
import { Plus, X, Tag as TagIcon, Palette, Edit2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Tag } from "@/types";

// Predefined colors for tags
const tagColors = [
  { name: 'Gray', value: '#6b7280' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Yellow', value: '#ca8a04' },
  { name: 'Green', value: '#16a34a' },
  { name: 'Teal', value: '#0d9488' },
  { name: 'Blue', value: '#2563eb' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Purple', value: '#9333ea' },
  { name: 'Pink', value: '#db2777' },
];

interface TagManagerProps {
  tags: Tag[];
  onCreateTag?: (name: string, color: string) => void;
  onUpdateTag?: (id: string, updates: Partial<Tag>) => void;
  onDeleteTag?: (id: string) => void;
  className?: string;
}

export function TagManager({
  tags,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
  className,
}: TagManagerProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [newTagName, setNewTagName] = React.useState("");
  const [newTagColor, setNewTagColor] = React.useState(tagColors[0].value);
  const [editingTag, setEditingTag] = React.useState<Tag | null>(null);

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      onCreateTag?.(newTagName.trim(), newTagColor);
      setNewTagName("");
      setNewTagColor(tagColors[0].value);
    }
  };

  const handleUpdateTag = () => {
    if (editingTag) {
      onUpdateTag?.(editingTag.id, { name: editingTag.name, color: editingTag.color });
      setEditingTag(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className={cn("gap-2", className)}>
          <TagIcon className="h-4 w-4" />
          Manage Tags
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Manage Tags</DialogTitle>
          <DialogDescription>
            Create and organize tags for your workspace.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Existing Tags */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Existing Tags</label>
            {tags.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tags created yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <DropdownMenu key={tag.id}>
                    <DropdownMenuTrigger asChild>
                      <Badge
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        style={{ backgroundColor: tag.color, color: 'white' }}
                      >
                        {tag.name}
                      </Badge>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditingTag(tag)}>
                        <Edit2 className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => onDeleteTag?.(tag.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
              </div>
            )}
          </div>

          {/* Edit Tag Form */}
          {editingTag && (
            <div className="space-y-3 p-3 border rounded-lg">
              <label className="text-sm font-medium">Edit Tag</label>
              <div className="flex gap-2">
                <Input
                  value={editingTag.name}
                  onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                  placeholder="Tag name"
                  className="flex-1"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {tagColors.map((color) => (
                  <button
                    key={color.value}
                    className={cn(
                      "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                      editingTag.color === color.value ? "border-foreground" : "border-transparent"
                    )}
                    style={{ backgroundColor: color.value }}
                    onClick={() => setEditingTag({ ...editingTag, color: color.value })}
                    title={color.name}
                  />
                ))}
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" size="sm" onClick={() => setEditingTag(null)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleUpdateTag}>
                  Save
                </Button>
              </div>
            </div>
          )}

          {/* Create New Tag Form */}
          {!editingTag && (
            <div className="space-y-3">
              <label className="text-sm font-medium">Create New Tag</label>
              <div className="flex gap-2">
                <Input
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Tag name"
                  className="flex-1"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs text-muted-foreground flex items-center gap-1">
                  <Palette className="h-3 w-3" />
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {tagColors.map((color) => (
                    <button
                      key={color.value}
                      className={cn(
                        "w-6 h-6 rounded-full border-2 transition-transform hover:scale-110",
                        newTagColor === color.value ? "border-foreground" : "border-transparent"
                      )}
                      style={{ backgroundColor: color.value }}
                      onClick={() => setNewTagColor(color.value)}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
              <Button onClick={handleCreateTag} disabled={!newTagName.trim()}>
                <Plus className="h-4 w-4 mr-2" />
                Create Tag
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Tag Selector Component - for selecting tags to apply to pages/blocks
interface TagSelectorProps {
  tags: Tag[];
  selectedTagIds: string[];
  onTagToggle: (tagId: string) => void;
  onCreateTag?: (name: string, color: string) => void;
  className?: string;
}

export function TagSelector({
  tags,
  selectedTagIds,
  onTagToggle,
  onCreateTag,
  className,
}: TagSelectorProps) {
  const [showCreateInput, setShowCreateInput] = React.useState(false);
  const [newTagName, setNewTagName] = React.useState("");
  const [newTagColor, setNewTagColor] = React.useState(tagColors[0].value);

  const handleCreateTag = () => {
    if (newTagName.trim() && onCreateTag) {
      onCreateTag(newTagName.trim(), newTagColor);
      setNewTagName("");
      setShowCreateInput(false);
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap gap-1">
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => onTagToggle(tag.id)}
            className={cn(
              "px-2 py-0.5 rounded text-xs font-medium transition-all",
              selectedTagIds.includes(tag.id)
                ? "ring-2 ring-offset-1"
                : "opacity-70 hover:opacity-100"
            )}
            style={{
              backgroundColor: tag.color,
              color: 'white',
              ringColor: tag.color,
            }}
          >
            {tag.name}
          </button>
        ))}
        
        {/* Create new tag button */}
        {showCreateInput ? (
          <div className="flex gap-1 items-center">
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="Tag name"
              className="px-2 py-0.5 text-xs border rounded w-24"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateTag();
                if (e.key === 'Escape') {
                  setShowCreateInput(false);
                  setNewTagName("");
                }
              }}
            />
            <button
              onClick={handleCreateTag}
              className="text-xs text-primary hover:underline"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCreateInput(true)}
            className="px-2 py-0.5 rounded text-xs border border-dashed text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
          >
            <Plus className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
}

// Tag Display Component - for showing applied tags
interface TagDisplayProps {
  tags: Tag[];
  onRemoveTag?: (tagId: string) => void;
  className?: string;
  maxVisible?: number;
}

export function TagDisplay({
  tags,
  onRemoveTag,
  className,
  maxVisible = 3,
}: TagDisplayProps) {
  const visibleTags = tags.slice(0, maxVisible);
  const remainingTags = tags.slice(maxVisible);

  if (tags.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {visibleTags.map((tag) => (
        <Badge
          key={tag.id}
          className="text-[10px] px-1.5 py-0 gap-1"
          style={{ backgroundColor: tag.color, color: 'white' }}
        >
          {tag.name}
          {onRemoveTag && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveTag(tag.id);
              }}
              className="ml-0.5 hover:opacity-70"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </Badge>
      ))}
      
      {remainingTags.length > 0 && (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
          +{remainingTags.length}
        </Badge>
      )}
    </div>
  );
}

export default TagManager;
