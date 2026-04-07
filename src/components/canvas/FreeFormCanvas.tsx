'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  RotateCw,
  Trash2,
  Copy,
  Lock,
  Unlock,
  MoreHorizontal,
  Layers,
} from 'lucide-react';
import type { Block } from '@/types';

// Free-form object type
export interface FreeFormObject {
  id: string;
  blockId: string;
  pageId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  locked: boolean;
  groupId: string | null;
  block: Block;
}

// Alignment guide type
export interface AlignmentGuide {
  id: string;
  type: 'center' | 'edge' | 'spacing';
  axis: 'x' | 'y';
  position: number;
  start: number;
  end: number;
}

interface FreeFormCanvasProps {
  objects: FreeFormObject[];
  selectedObjectId: string | null;
  onSelectObject: (id: string | null) => void;
  onUpdateObject: (id: string, updates: Partial<FreeFormObject>) => void;
  onDeleteObject: (id: string) => void;
  onDuplicateObject: (id: string) => void;
  className?: string;
  snapToGrid?: boolean;
  gridSize?: number;
  showGrid?: boolean;
}

const HANDLE_SIZE = 8;
const ROTATION_HANDLE_OFFSET = 30;

export function FreeFormCanvas({
  objects,
  selectedObjectId,
  onSelectObject,
  onUpdateObject,
  onDeleteObject,
  onDuplicateObject,
  className,
  snapToGrid = true,
  gridSize = 20,
  showGrid = true,
}: FreeFormCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [objectStart, setObjectStart] = useState({ x: 0, y: 0, width: 0, height: 0, rotation: 0 });
  const [alignmentGuides, setAlignmentGuides] = useState<AlignmentGuide[]>([]);
  
  const selectedObject = objects.find(o => o.id === selectedObjectId);

  const snapValue = useCallback((value: number) => {
    if (!snapToGrid) return value;
    return Math.round(value / gridSize) * gridSize;
  }, [snapToGrid, gridSize]);

  const calculateAlignmentGuides = useCallback((obj: FreeFormObject) => {
    const guides: AlignmentGuide[] = [];
    const threshold = 8;
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return guides;

    const objCenterX = obj.x + obj.width / 2;
    const objCenterY = obj.y + obj.height / 2;
    const canvasCenterX = canvasRect.width / 2;
    const canvasCenterY = canvasRect.height / 2;

    // Center alignment to canvas
    if (Math.abs(objCenterX - canvasCenterX) < threshold) {
      guides.push({
        id: 'canvas-center-x',
        type: 'center',
        axis: 'x',
        position: canvasCenterX,
        start: 0,
        end: canvasRect.height,
      });
    }
    if (Math.abs(objCenterY - canvasCenterY) < threshold) {
      guides.push({
        id: 'canvas-center-y',
        type: 'center',
        axis: 'y',
        position: canvasCenterY,
        start: 0,
        end: canvasRect.width,
      });
    }

    // Check alignment with other objects
    objects.forEach(other => {
      if (other.id === obj.id) return;

      const otherCenterX = other.x + other.width / 2;
      const otherCenterY = other.y + other.height / 2;

      if (Math.abs(objCenterX - otherCenterX) < threshold) {
        guides.push({
          id: `center-x-${other.id}`,
          type: 'center',
          axis: 'x',
          position: otherCenterX,
          start: Math.min(obj.y, other.y),
          end: Math.max(obj.y + obj.height, other.y + other.height),
        });
      }
      if (Math.abs(objCenterY - otherCenterY) < threshold) {
        guides.push({
          id: `center-y-${other.id}`,
          type: 'center',
          axis: 'y',
          position: otherCenterY,
          start: Math.min(obj.x, other.x),
          end: Math.max(obj.x + obj.width, other.x + other.width),
        });
      }

      // Edge alignment
      if (Math.abs(obj.x - other.x) < threshold) {
        guides.push({
          id: `left-${other.id}`,
          type: 'edge',
          axis: 'x',
          position: other.x,
          start: Math.min(obj.y, other.y),
          end: Math.max(obj.y + obj.height, other.y + other.height),
        });
      }
      if (Math.abs(obj.x + obj.width - other.x - other.width) < threshold) {
        guides.push({
          id: `right-${other.id}`,
          type: 'edge',
          axis: 'x',
          position: other.x + other.width,
          start: Math.min(obj.y, other.y),
          end: Math.max(obj.y + obj.height, other.y + other.height),
        });
      }
      if (Math.abs(obj.y - other.y) < threshold) {
        guides.push({
          id: `top-${other.id}`,
          type: 'edge',
          axis: 'y',
          position: other.y,
          start: Math.min(obj.x, other.x),
          end: Math.max(obj.x + obj.width, other.x + other.width),
        });
      }
      if (Math.abs(obj.y + obj.height - other.y - other.height) < threshold) {
        guides.push({
          id: `bottom-${other.id}`,
          type: 'edge',
          axis: 'y',
          position: other.y + other.height,
          start: Math.min(obj.x, other.x),
          end: Math.max(obj.x + obj.width, other.x + other.width),
        });
      }
    });

    return guides;
  }, [objects]);

  const handleObjectMouseDown = useCallback((e: React.MouseEvent, obj: FreeFormObject) => {
    if (obj.locked) return;
    e.stopPropagation();
    
    onSelectObject(obj.id);
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setObjectStart({ x: obj.x, y: obj.y, width: obj.width, height: obj.height, rotation: obj.rotation });
  }, [onSelectObject]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent, handle: string) => {
    if (!selectedObject || selectedObject.locked) return;
    e.stopPropagation();
    
    setIsResizing(true);
    setResizeHandle(handle);
    setDragStart({ x: e.clientX, y: e.clientY });
    setObjectStart({
      x: selectedObject.x,
      y: selectedObject.y,
      width: selectedObject.width,
      height: selectedObject.height,
      rotation: selectedObject.rotation,
    });
  }, [selectedObject]);

  const handleRotationMouseDown = useCallback((e: React.MouseEvent) => {
    if (!selectedObject || selectedObject.locked) return;
    e.stopPropagation();
    
    setIsRotating(true);
    setObjectStart({
      x: selectedObject.x,
      y: selectedObject.y,
      width: selectedObject.width,
      height: selectedObject.height,
      rotation: selectedObject.rotation,
    });
  }, [selectedObject]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!selectedObject) return;

      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;

      if (isDragging) {
        let newX = snapValue(objectStart.x + deltaX);
        let newY = snapValue(objectStart.y + deltaY);
        
        const tempObj = { ...selectedObject, x: newX, y: newY };
        const guides = calculateAlignmentGuides(tempObj);
        setAlignmentGuides(guides);
        
        guides.forEach(guide => {
          if (guide.type === 'center' && guide.axis === 'x') {
            newX = guide.position - selectedObject.width / 2;
          }
          if (guide.type === 'center' && guide.axis === 'y') {
            newY = guide.position - selectedObject.height / 2;
          }
        });

        onUpdateObject(selectedObject.id, { x: newX, y: newY });
      }

      if (isResizing && resizeHandle) {
        let newX = objectStart.x;
        let newY = objectStart.y;
        let newWidth = objectStart.width;
        let newHeight = objectStart.height;

        if (resizeHandle.includes('e')) {
          newWidth = Math.max(50, snapValue(objectStart.width + deltaX));
        }
        if (resizeHandle.includes('w')) {
          const widthDelta = snapValue(deltaX);
          newWidth = Math.max(50, objectStart.width - widthDelta);
          newX = snapValue(objectStart.x + widthDelta);
        }
        if (resizeHandle.includes('s')) {
          newHeight = Math.max(30, snapValue(objectStart.height + deltaY));
        }
        if (resizeHandle.includes('n')) {
          const heightDelta = snapValue(deltaY);
          newHeight = Math.max(30, objectStart.height - heightDelta);
          newY = snapValue(objectStart.y + heightDelta);
        }

        if (e.shiftKey) {
          const aspectRatio = objectStart.width / objectStart.height;
          if (resizeHandle.includes('e') || resizeHandle.includes('w')) {
            newHeight = newWidth / aspectRatio;
          } else {
            newWidth = newHeight * aspectRatio;
          }
        }

        onUpdateObject(selectedObject.id, {
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
        });
      }

      if (isRotating && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const centerX = selectedObject.x + selectedObject.width / 2;
        const centerY = selectedObject.y + selectedObject.height / 2;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const angle = Math.atan2(mouseY - centerY, mouseX - centerX) * (180 / Math.PI) + 90;
        const snappedAngle = snapToGrid ? Math.round(angle / 15) * 15 : angle;
        
        onUpdateObject(selectedObject.id, { rotation: snappedAngle });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setIsRotating(false);
      setResizeHandle(null);
      setAlignmentGuides([]);
    };

    if (isDragging || isResizing || isRotating) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, isRotating, selectedObject, dragStart, objectStart, resizeHandle, snapValue, onUpdateObject, calculateAlignmentGuides, snapToGrid]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onSelectObject(null);
    }
  }, [onSelectObject]);

  const renderBlockContent = (block: Block) => {
    const content = block.content;
    const text = content?.text || '';
    
    switch (block.type) {
      case 'heading1':
        return <h1 className="text-2xl font-bold">{text}</h1>;
      case 'heading2':
        return <h2 className="text-xl font-bold">{text}</h2>;
      case 'heading3':
        return <h3 className="text-lg font-semibold">{text}</h3>;
      case 'bulletList':
        return (
          <div className="flex items-start gap-2">
            <span className="text-lg">•</span>
            <span>{text}</span>
          </div>
        );
      case 'numberedList':
        return <div className="flex items-start gap-2"><span>1.</span><span>{text}</span></div>;
      case 'todoList':
        return (
          <div className="flex items-start gap-2">
            <input type="checkbox" checked={!!content?.checked} readOnly className="mt-1" />
            <span className={content?.checked ? 'line-through opacity-50' : ''}>{text}</span>
          </div>
        );
      case 'quote':
        return <blockquote className="border-l-4 border-muted-foreground/30 pl-4 italic">{text}</blockquote>;
      case 'code':
        return <pre className="bg-muted p-2 rounded font-mono text-sm">{text}</pre>;
      case 'divider':
        return <hr className="border-t border-border" />;
      default:
        return <p>{text}</p>;
    }
  };

  const sortedObjects = [...objects].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      ref={canvasRef}
      className={cn(
        'relative w-full h-full min-h-[500px] overflow-auto bg-background',
        showGrid && 'bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)]',
        className
      )}
      style={{
        backgroundSize: showGrid ? `${gridSize}px ${gridSize}px` : undefined,
      }}
      onClick={handleCanvasClick}
    >
      {/* Alignment Guides */}
      {alignmentGuides.map((guide) => (
        <div
          key={guide.id}
          className={cn(
            'absolute pointer-events-none',
            guide.type === 'center' ? 'bg-primary' : 'bg-blue-500',
            guide.axis === 'x' ? 'w-px' : 'h-px'
          )}
          style={{
            left: guide.axis === 'x' ? guide.position : guide.start,
            top: guide.axis === 'y' ? guide.position : guide.start,
            height: guide.axis === 'x' ? guide.end - guide.start : 1,
            width: guide.axis === 'y' ? guide.end - guide.start : 1,
          }}
        />
      ))}

      {/* Objects */}
      {sortedObjects.map((obj) => {
        const isSelected = obj.id === selectedObjectId;
        const block = obj.block;

        return (
          <div
            key={obj.id}
            className={cn(
              'absolute cursor-move',
              isSelected && 'ring-2 ring-primary',
              obj.locked && 'cursor-not-allowed opacity-75'
            )}
            style={{
              left: obj.x,
              top: obj.y,
              width: obj.width,
              height: obj.height,
              transform: `rotate(${obj.rotation}deg)`,
              zIndex: obj.zIndex,
            }}
            onMouseDown={(e) => handleObjectMouseDown(e, obj)}
          >
            {/* Content */}
            <div className="w-full h-full p-2 overflow-hidden bg-card border rounded shadow-sm">
              {renderBlockContent(block)}
            </div>

            {/* Selection Handles */}
            {isSelected && !obj.locked && (
              <>
                {/* Resize Handles */}
                {['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].map((handle) => {
                  const isCorner = handle.length === 2;
                  const cursor = {
                    nw: 'cursor-nw-resize',
                    n: 'cursor-n-resize',
                    ne: 'cursor-ne-resize',
                    e: 'cursor-e-resize',
                    se: 'cursor-se-resize',
                    s: 'cursor-s-resize',
                    sw: 'cursor-sw-resize',
                    w: 'cursor-w-resize',
                  }[handle];

                  const style: React.CSSProperties = {
                    position: 'absolute',
                    width: HANDLE_SIZE,
                    height: HANDLE_SIZE,
                    background: 'white',
                    border: '2px solid hsl(var(--primary))',
                    borderRadius: isCorner ? 0 : '50%',
                    ...(handle.includes('n') && { top: -HANDLE_SIZE / 2 }),
                    ...(handle.includes('s') && { bottom: -HANDLE_SIZE / 2 }),
                    ...(handle.includes('w') && { left: -HANDLE_SIZE / 2 }),
                    ...(handle.includes('e') && { right: -HANDLE_SIZE / 2 }),
                    ...(handle === 'n' || handle === 's') && { left: '50%', transform: 'translateX(-50%)' },
                    ...(handle === 'e' || handle === 'w') && { top: '50%', transform: 'translateY(-50%)' },
                  };

                  return (
                    <div
                      key={handle}
                      className={cn('text-primary', cursor)}
                      style={style}
                      onMouseDown={(e) => handleResizeMouseDown(e, handle)}
                    />
                  );
                })}

                {/* Rotation Handle */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 cursor-grab"
                  style={{ top: -ROTATION_HANDLE_OFFSET }}
                  onMouseDown={handleRotationMouseDown}
                >
                  <div className="w-6 h-6 bg-white border-2 border-primary rounded-full flex items-center justify-center">
                    <RotateCw className="w-3 h-3 text-primary" />
                  </div>
                </div>

                {/* Toolbar */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-1 bg-background border rounded-lg shadow-lg p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => { e.stopPropagation(); onDuplicateObject(obj.id); }}
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={(e) => { e.stopPropagation(); onUpdateObject(obj.id, { locked: !obj.locked }); }}
                    title={obj.locked ? 'Unlock' : 'Lock'}
                  >
                    {obj.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => e.stopPropagation()}>
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onUpdateObject(obj.id, { zIndex: obj.zIndex + 1 })}>
                        <Layers className="h-4 w-4 mr-2" />
                        Bring Forward
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onUpdateObject(obj.id, { zIndex: Math.max(0, obj.zIndex - 1) })}>
                        <Layers className="h-4 w-4 mr-2" />
                        Send Backward
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => onDeleteObject(obj.id)} className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default FreeFormCanvas;
