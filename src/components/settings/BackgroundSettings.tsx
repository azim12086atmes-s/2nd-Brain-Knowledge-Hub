'use client';

import React, { useState, useCallback, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
import {
  Palette,
  Image as ImageIcon,
  Upload,
  Link,
  Sparkles,
  RefreshCw,
  Trash2,
  Square,
  Check,
  ChevronDown,
  Layers,
  Circle,
  Droplet,
} from 'lucide-react';

// Types
export type BackgroundType = 'color' | 'gradient' | 'pattern' | 'image' | 'frosted' | 'transparent';

export interface BackgroundConfig {
  type: BackgroundType;
  value: string | null;
  opacity: number;
  blur: number;
  borderRadius: number;
  borderWidth: number;
  borderColor: string;
  shadow: 'none' | 'subtle' | 'medium' | 'strong';
}

interface BackgroundSettingsProps {
  config: BackgroundConfig;
  onChange: (config: Partial<BackgroundConfig>) => void;
  className?: string;
  compact?: boolean;
}

// Color presets
const colorPresets = [
  { name: 'White', value: '#ffffff' },
  { name: 'Light Gray', value: '#f5f5f5' },
  { name: 'Gray', value: '#6b7280' },
  { name: 'Dark Gray', value: '#374151' },
  { name: 'Black', value: '#1f2937' },
  { name: 'Slate', value: '#64748b' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Teal', value: '#14b8a6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Pink', value: '#ec4899' },
];

// Gradient presets
const gradientPresets = [
  { name: 'Sunset', value: 'linear-gradient(135deg, #f97316, #ec4899)' },
  { name: 'Ocean', value: 'linear-gradient(135deg, #06b6d4, #3b82f6)' },
  { name: 'Forest', value: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
  { name: 'Royal', value: 'linear-gradient(135deg, #8b5cf6, #6366f1)' },
  { name: 'Fire', value: 'linear-gradient(135deg, #ef4444, #f97316)' },
  { name: 'Pink Dream', value: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  { name: 'Aurora', value: 'linear-gradient(135deg, #22c55e, #3b82f6, #8b5cf6)' },
  { name: 'Dawn', value: 'linear-gradient(135deg, #fbbf24, #f97316, #ef4444)' },
];

// Pattern presets (CSS patterns)
const patternPresets = [
  { name: 'Dots', value: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)', size: '20px 20px' },
  { name: 'Grid', value: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)', size: '20px 20px' },
  { name: 'Lines', value: 'repeating-linear-gradient(0deg, #e5e7eb, #e5e7eb 1px, transparent 1px, transparent 20px)', size: 'auto' },
  { name: 'Diagonal', value: 'repeating-linear-gradient(45deg, #e5e7eb, #e5e7eb 1px, transparent 1px, transparent 10px)', size: 'auto' },
];

// Shadow presets
const shadowPresets = [
  { name: 'None', value: 'none' },
  { name: 'Subtle', value: '0 1px 2px rgba(0,0,0,0.05)' },
  { name: 'Medium', value: '0 4px 6px rgba(0,0,0,0.1)' },
  { name: 'Strong', value: '0 10px 15px rgba(0,0,0,0.15)' },
] as const;

const defaultConfig: BackgroundConfig = {
  type: 'color',
  value: '#ffffff',
  opacity: 100,
  blur: 0,
  borderRadius: 0,
  borderWidth: 0,
  borderColor: '#e5e7eb',
  shadow: 'none',
};

export function BackgroundSettings({ 
  config, 
  onChange, 
  className,
  compact = false 
}: BackgroundSettingsProps) {
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentConfig = { ...defaultConfig, ...config };

  // Handle file upload
  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      onChange({ type: 'image', value: dataUrl });
    };
    reader.readAsDataURL(file);
  }, [onChange]);

  // Handle URL input
  const handleUrlSubmit = useCallback(() => {
    if (urlInput.trim()) {
      onChange({ type: 'image', value: urlInput.trim() });
      setUrlInput('');
      setShowUrlDialog(false);
    }
  }, [urlInput, onChange]);

  // Handle AI image generation
  const handleAIGenerate = useCallback(async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        onChange({ type: 'image', value: data.imageUrl });
        setAiPrompt('');
        setShowAIDialog(false);
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [aiPrompt, onChange]);

  // Compact mode - Dropdown based
  if (compact) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className={cn('h-8', className)}>
              <Layers className="h-4 w-4 mr-1" />
              Background
              <ChevronDown className="h-3 w-3 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {/* Type Selection */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <ImageIcon className="h-4 w-4 mr-2" />
                Type: {currentConfig.type}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => onChange({ type: 'transparent', value: null })}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Transparent
                  {currentConfig.type === 'transparent' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ type: 'color', value: '#ffffff' })}>
                  <Square className="h-4 w-4 mr-2" />
                  Color
                  {currentConfig.type === 'color' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ type: 'gradient', value: gradientPresets[0].value })}>
                  <Circle className="h-4 w-4 mr-2" />
                  Gradient
                  {currentConfig.type === 'gradient' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ type: 'pattern', value: patternPresets[0].value })}>
                  <Layers className="h-4 w-4 mr-2" />
                  Pattern
                  {currentConfig.type === 'pattern' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ type: 'image' })}>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  Image
                  {currentConfig.type === 'image' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onChange({ type: 'frosted' })}>
                  <Droplet className="h-4 w-4 mr-2" />
                  Frosted
                  {currentConfig.type === 'frosted' && <Check className="h-4 w-4 ml-auto" />}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Color/Gradient/Pattern Selection based on type */}
            {currentConfig.type === 'color' && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Palette className="h-4 w-4 mr-2" />
                  Color
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-48">
                  <div className="grid grid-cols-5 gap-1 p-2">
                    {colorPresets.map((color) => (
                      <button
                        key={color.value}
                        className={cn(
                          'w-6 h-6 rounded border border-border hover:scale-110 transition-transform',
                          currentConfig.value === color.value && 'ring-2 ring-primary'
                        )}
                        style={{ backgroundColor: color.value }}
                        onClick={() => onChange({ value: color.value })}
                        title={color.name}
                      />
                    ))}
                  </div>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

            {currentConfig.type === 'gradient' && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Circle className="h-4 w-4 mr-2" />
                  Gradient
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-48">
                  {gradientPresets.map((gradient) => (
                    <DropdownMenuItem
                      key={gradient.value}
                      onClick={() => onChange({ value: gradient.value })}
                      className="flex items-center gap-2"
                    >
                      <div 
                        className="w-6 h-4 rounded" 
                        style={{ background: gradient.value }}
                      />
                      {gradient.name}
                      {currentConfig.value === gradient.value && <Check className="h-4 w-4 ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

            {currentConfig.type === 'pattern' && (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Layers className="h-4 w-4 mr-2" />
                  Pattern
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-48">
                  {patternPresets.map((pattern) => (
                    <DropdownMenuItem
                      key={pattern.name}
                      onClick={() => onChange({ value: pattern.value })}
                    >
                      {pattern.name}
                      {currentConfig.value === pattern.value && <Check className="h-4 w-4 ml-auto" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            )}

            {/* Image upload options */}
            {currentConfig.type === 'image' && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowUrlDialog(true)}>
                  <Link className="h-4 w-4 mr-2" />
                  Paste URL
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowAIDialog(true)}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate with AI
                </DropdownMenuItem>
              </>
            )}

            <DropdownMenuSeparator />

            {/* Opacity */}
            <div className="px-2 py-1.5">
              <Label className="text-xs text-muted-foreground">Opacity</Label>
              <Slider
                value={[currentConfig.opacity]}
                onValueChange={([value]) => onChange({ opacity: value })}
                min={0}
                max={100}
                step={1}
                className="mt-1"
              />
            </div>

            {/* Shadow */}
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Square className="h-4 w-4 mr-2" />
                Shadow: {currentConfig.shadow}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {shadowPresets.map((shadow) => (
                  <DropdownMenuItem
                    key={shadow.name}
                    onClick={() => onChange({ shadow: shadow.name.toLowerCase() as 'none' | 'subtle' | 'medium' | 'strong' })}
                  >
                    {shadow.name}
                    {currentConfig.shadow === shadow.name.toLowerCase() && <Check className="h-4 w-4 ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>

            {/* Remove Background */}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onChange({ type: 'transparent', value: null })}
              className="text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Remove Background
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file);
          }}
        />

        {/* URL Dialog */}
        <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add image from URL</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="https://example.com/image.jpg"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUrlDialog(false)}>Cancel</Button>
              <Button onClick={handleUrlSubmit}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* AI Dialog */}
        <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Generate background image</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Input
                placeholder="Describe the image..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isGenerating && handleAIGenerate()}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAIDialog(false)}>Cancel</Button>
              <Button onClick={handleAIGenerate} disabled={isGenerating || !aiPrompt.trim()}>
                {isGenerating ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Generate
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // Full mode - Panel based
  return (
    <div className={cn('space-y-4 p-4 rounded-lg border bg-card', className)}>
      <h3 className="font-medium flex items-center gap-2">
        <Layers className="h-4 w-4" />
        Background Settings
      </h3>

      {/* Type Selection */}
      <div className="space-y-2">
        <Label className="text-sm">Type</Label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { type: 'color' as const, label: 'Color', icon: Square },
            { type: 'gradient' as const, label: 'Gradient', icon: Circle },
            { type: 'pattern' as const, label: 'Pattern', icon: Layers },
            { type: 'image' as const, label: 'Image', icon: ImageIcon },
            { type: 'frosted' as const, label: 'Frosted', icon: Droplet },
            { type: 'transparent' as const, label: 'None', icon: Trash2 },
          ].map(({ type, label, icon: Icon }) => (
            <Button
              key={type}
              variant={currentConfig.type === type ? 'default' : 'outline'}
              size="sm"
              className="h-auto py-2 flex-col gap-1"
              onClick={() => onChange({ type })}
            >
              <Icon className="h-4 w-4" />
              <span className="text-xs">{label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Color Selection */}
      {currentConfig.type === 'color' && (
        <div className="space-y-2">
          <Label className="text-sm">Color</Label>
          <div className="grid grid-cols-8 gap-1">
            {colorPresets.map((color) => (
              <button
                key={color.value}
                className={cn(
                  'w-6 h-6 rounded border hover:scale-110 transition-transform',
                  currentConfig.value === color.value && 'ring-2 ring-primary ring-offset-1'
                )}
                style={{ backgroundColor: color.value }}
                onClick={() => onChange({ value: color.value })}
                title={color.name}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Input
              type="color"
              value={currentConfig.value?.startsWith('#') ? currentConfig.value : '#ffffff'}
              onChange={(e) => onChange({ value: e.target.value })}
              className="w-10 h-8 p-0 border-0"
            />
            <Input
              value={currentConfig.value || ''}
              onChange={(e) => onChange({ value: e.target.value })}
              placeholder="#ffffff"
              className="flex-1"
            />
          </div>
        </div>
      )}

      {/* Gradient Selection */}
      {currentConfig.type === 'gradient' && (
        <div className="space-y-2">
          <Label className="text-sm">Gradient</Label>
          <div className="grid grid-cols-2 gap-2">
            {gradientPresets.map((gradient) => (
              <button
                key={gradient.value}
                className={cn(
                  'h-8 rounded border hover:ring-2 hover:ring-primary transition-all',
                  currentConfig.value === gradient.value && 'ring-2 ring-primary'
                )}
                style={{ background: gradient.value }}
                onClick={() => onChange({ value: gradient.value })}
                title={gradient.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Pattern Selection */}
      {currentConfig.type === 'pattern' && (
        <div className="space-y-2">
          <Label className="text-sm">Pattern</Label>
          <div className="grid grid-cols-2 gap-2">
            {patternPresets.map((pattern) => (
              <button
                key={pattern.name}
                className={cn(
                  'h-12 rounded border hover:ring-2 hover:ring-primary transition-all bg-white',
                  currentConfig.value === pattern.value && 'ring-2 ring-primary'
                )}
                style={{ 
                  backgroundImage: pattern.value,
                  backgroundSize: pattern.size,
                }}
                onClick={() => onChange({ value: pattern.value })}
                title={pattern.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Image Upload */}
      {currentConfig.type === 'image' && (
        <div className="space-y-2">
          <Label className="text-sm">Image</Label>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-1" />
              Upload
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowUrlDialog(true)}>
              <Link className="h-4 w-4 mr-1" />
              URL
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowAIDialog(true)}>
              <Sparkles className="h-4 w-4 mr-1" />
              AI
            </Button>
          </div>
          {currentConfig.value && (
            <div className="mt-2 relative">
              <img 
                src={currentConfig.value} 
                alt="Background preview"
                className="w-full h-24 object-cover rounded border"
              />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-1 right-1 h-6 w-6 p-0"
                onClick={() => onChange({ value: null })}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Opacity */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm">Opacity</Label>
          <span className="text-xs text-muted-foreground">{currentConfig.opacity}%</span>
        </div>
        <Slider
          value={[currentConfig.opacity]}
          onValueChange={([value]) => onChange({ opacity: value })}
          min={0}
          max={100}
          step={1}
        />
      </div>

      {/* Blur */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm">Blur</Label>
          <span className="text-xs text-muted-foreground">{currentConfig.blur}px</span>
        </div>
        <Slider
          value={[currentConfig.blur]}
          onValueChange={([value]) => onChange({ blur: value })}
          min={0}
          max={50}
          step={1}
        />
      </div>

      {/* Border */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm">Border</Label>
          <Switch
            checked={currentConfig.borderWidth > 0}
            onCheckedChange={(checked) => onChange({ borderWidth: checked ? 1 : 0 })}
          />
        </div>
        {currentConfig.borderWidth > 0 && (
          <div className="flex gap-2">
            <Input
              type="number"
              value={currentConfig.borderWidth}
              onChange={(e) => onChange({ borderWidth: parseInt(e.target.value) || 0 })}
              min={0}
              max={10}
              className="w-20"
            />
            <Input
              type="color"
              value={currentConfig.borderColor}
              onChange={(e) => onChange({ borderColor: e.target.value })}
              className="w-10 h-8 p-0 border-0"
            />
          </div>
        )}
      </div>

      {/* Shadow */}
      <div className="space-y-2">
        <Label className="text-sm">Shadow</Label>
        <div className="grid grid-cols-4 gap-2">
          {shadowPresets.map((shadow) => (
            <Button
              key={shadow.name}
              variant={currentConfig.shadow === shadow.name.toLowerCase() ? 'default' : 'outline'}
              size="sm"
              onClick={() => onChange({ shadow: shadow.name.toLowerCase() as 'none' | 'subtle' | 'medium' | 'strong' })}
            >
              {shadow.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Rounded Corners */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm">Corner Radius</Label>
          <span className="text-xs text-muted-foreground">{currentConfig.borderRadius}px</span>
        </div>
        <Slider
          value={[currentConfig.borderRadius]}
          onValueChange={([value]) => onChange({ borderRadius: value })}
          min={0}
          max={32}
          step={1}
        />
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
      />

      {/* URL Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add image from URL</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="https://example.com/image.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUrlDialog(false)}>Cancel</Button>
            <Button onClick={handleUrlSubmit}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AI Dialog */}
      <Dialog open={showAIDialog} onOpenChange={setShowAIDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Generate background image</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Describe the image..."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isGenerating && handleAIGenerate()}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAIDialog(false)}>Cancel</Button>
            <Button onClick={handleAIGenerate} disabled={isGenerating || !aiPrompt.trim()}>
              {isGenerating ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
              Generate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default BackgroundSettings;
