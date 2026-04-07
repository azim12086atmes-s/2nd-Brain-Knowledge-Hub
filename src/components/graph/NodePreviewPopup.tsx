'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent, 
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Image,
  Link,
  Video,
  Database,
  X,
  ExternalLink,
  Folder,
  Tag,
  File,
  LucideIcon,
} from 'lucide-react';
import type { KnowledgeGraphNode } from '@/store/graphStore';

// Object subtype to icon mapping
const objectSubtypeIcons: Record<string, LucideIcon> = {
  text: FileText,
  image: Image,
  url: Link,
  video: Video,
  database: Database,
};

// Node type to icon mapping
const nodeTypeIcons: Record<string, LucideIcon> = {
  page: FileText,
  folder: Folder,
  database: Database,
  tag: Tag,
  block: File,
};

interface NodePreviewPopupProps {
  node: KnowledgeGraphNode | null;
  position: { x: number; y: number };
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  className?: string;
}

export function NodePreviewPopup({
  node,
  position,
  isOpen,
  onOpen,
  onClose,
  className,
}: NodePreviewPopupProps) {
  if (!isOpen || !node) return null;

  // Get the appropriate icon
  const IconComponent = node.objectSubtype 
    ? objectSubtypeIcons[node.objectSubtype] || nodeTypeIcons[node.type] || File
    : nodeTypeIcons[node.type] || File;

  // Calculate popup position (offset from node)
  const popupStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${position.x + 40}px`,
    top: `${position.y - 20}px`,
    zIndex: 1000,
  };

  // Type label for display
  const typeLabel = node.objectSubtype 
    ? `${node.objectSubtype.charAt(0).toUpperCase() + node.objectSubtype.slice(1)} Object`
    : node.type.charAt(0).toUpperCase() + node.type.slice(1);

  return (
    <div style={popupStyle} className={cn('pointer-events-auto animate-in fade-in-0 slide-in-from-left-2 duration-200', className)}>
      <Card className="w-64 shadow-lg border-2 border-primary/20 bg-background/95 backdrop-blur-sm">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <IconComponent className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base leading-tight">
                  {node.label.length > 20 ? `${node.label.slice(0, 20)}...` : node.label}
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  {typeLabel}
                </CardDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 -mt-1 -mr-1"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="pb-3">
          {node.description ? (
            <p className="text-sm text-muted-foreground line-clamp-3">
              {node.description}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No description available
            </p>
          )}
          
          {node.icon && (
            <Badge variant="outline" className="mt-2 text-xs">
              {node.icon}
            </Badge>
          )}
        </CardContent>
        
        <CardFooter className="pt-0 gap-2">
          <Button
            size="sm"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            Open
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            Close
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export default NodePreviewPopup;
