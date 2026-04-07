/**
 * Storage Settings Component
 * Displays storage usage and allows configuration of offline storage
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  HardDrive, 
  Database, 
  Image as ImageIcon, 
  History, 
  RefreshCw, 
  Trash2, 
  AlertTriangle,
  CheckCircle,
  CloudOff,
  Cloud
} from 'lucide-react';
import { useStorageUsage, type StorageSettings } from '@/hooks/useStorageUsage';
import { useOffline } from '@/hooks/useOffline';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function StorageSettings() {
  const {
    usage,
    settings,
    isLoading,
    updateSettings,
    clearOldData,
    clearAllData,
    refreshUsage,
    formatBytes,
    percentUsed,
    isNearLimit,
    isOverLimit,
  } = useStorageUsage();

  const { isOnline, pendingSyncCount } = useOffline();

  const [isClearing, setIsClearing] = useState(false);
  const [showLimitSlider, setShowLimitSlider] = useState(settings.mode === 'limited');

  // Handle storage mode change
  const handleModeChange = async (mode: StorageSettings['mode']) => {
    await updateSettings({ mode });
    setShowLimitSlider(mode === 'limited');
  };

  // Handle storage limit change
  const handleLimitChange = async (value: number[]) => {
    await updateSettings({ maxTotalSizeMB: value[0] });
  };

  // Handle clear old data
  const handleClearOldData = async () => {
    setIsClearing(true);
    try {
      await clearOldData({ olderThanDays: 30, keepVersions: 10 });
    } finally {
      setIsClearing(false);
    }
  };

  // Handle clear all data
  const handleClearAll = async () => {
    setIsClearing(true);
    try {
      await clearAllData();
    } finally {
      setIsClearing(false);
    }
  };

  // Get progress bar color
  const getProgressColor = () => {
    if (isOverLimit) return 'bg-red-500';
    if (isNearLimit) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            {isOnline ? (
              <>
                <Cloud className="h-5 w-5 text-green-500" />
                Online
              </>
            ) : (
              <>
                <CloudOff className="h-5 w-5 text-orange-500" />
                Offline
              </>
            )}
          </CardTitle>
        </CardHeader>
        {pendingSyncCount > 0 && (
          <CardContent className="pt-0">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshCw className="h-4 w-4" />
              {pendingSyncCount} change{pendingSyncCount !== 1 ? 's' : ''} pending sync
            </div>
          </CardContent>
        )}
      </Card>

      {/* Storage Usage */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Storage Usage
          </CardTitle>
          <CardDescription>
            Manage how much data is stored on your device
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{formatBytes(usage.total)} used</span>
              <span>{formatBytes(usage.quota)} available</span>
            </div>
            <Progress 
              value={Math.min(percentUsed, 100)} 
              className="h-3"
            />
            {isOverLimit && (
              <div className="flex items-center gap-2 text-red-500 text-sm">
                <AlertTriangle className="h-4 w-4" />
                Storage almost full! Consider clearing old data.
              </div>
            )}
          </div>

          {/* Usage Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <HardDrive className="h-4 w-4 text-muted-foreground" />
                App Files (Cache)
              </div>
              <span className="text-sm font-medium">{formatBytes(usage.appFiles)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Database className="h-4 w-4 text-muted-foreground" />
                User Pages
              </div>
              <span className="text-sm font-medium">{formatBytes(usage.userPages)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
                Media (Images/Videos)
              </div>
              <span className="text-sm font-medium">{formatBytes(usage.media)}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <History className="h-4 w-4 text-muted-foreground" />
                Version History
              </div>
              <span className="text-sm font-medium">{formatBytes(usage.versions)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={refreshUsage}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleClearOldData}
              disabled={isClearing}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Old Data
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" disabled={isClearing}>
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All Offline Data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will remove all cached pages, media files, and version history from your device.
                    Your data will still be available on the server.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearAll}>
                    Clear All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>

      {/* Storage Mode */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Offline Storage Mode</CardTitle>
          <CardDescription>
            Choose what data to store offline
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup 
            value={settings.mode} 
            onValueChange={(value) => handleModeChange(value as StorageSettings['mode'])}
            className="space-y-4"
          >
            {/* Store All */}
            <div className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
              <RadioGroupItem value="all" id="mode-all" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="mode-all" className="font-medium cursor-pointer">
                  Store All Data
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Automatically cache all pages and media for offline access. 
                  Best for always-available content.
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">Auto-sync</Badge>
                  <Badge variant="secondary">Full offline</Badge>
                </div>
              </div>
            </div>

            {/* Store Selected */}
            <div className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
              <RadioGroupItem value="selected" id="mode-selected" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="mode-selected" className="font-medium cursor-pointer">
                  Store Selected Pages
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose which pages to store offline. 
                  Saves storage space while keeping important content available.
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">Manual selection</Badge>
                  <Badge variant="secondary">Space efficient</Badge>
                </div>
              </div>
            </div>

            {/* Set Limit */}
            <div className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-accent/50 cursor-pointer">
              <RadioGroupItem value="limited" id="mode-limited" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="mode-limited" className="font-medium cursor-pointer">
                  Set Storage Limit
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Automatically manage storage with a size limit. 
                  Older content will be removed when limit is reached.
                </p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="secondary">Auto cleanup</Badge>
                  <Badge variant="secondary">LRU eviction</Badge>
                </div>
              </div>
            </div>
          </RadioGroup>

          {/* Storage Limit Slider */}
          {(settings.mode === 'limited' || showLimitSlider) && (
            <div className="space-y-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <Label>Maximum Storage</Label>
                <span className="text-sm font-medium">{settings.maxTotalSizeMB} MB</span>
              </div>
              <Slider
                value={[settings.maxTotalSizeMB]}
                onValueChange={handleLimitChange}
                min={100}
                max={2000}
                step={50}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                When this limit is reached, older cached content will be automatically removed.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sync Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Sync Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto-sync when online</Label>
              <p className="text-sm text-muted-foreground">
                Automatically sync changes when connected
              </p>
            </div>
            <Switch
              checked={settings.autoSync}
              onCheckedChange={(checked) => updateSettings({ autoSync: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Max versions per page</Label>
              <p className="text-sm text-muted-foreground">
                Number of version snapshots to keep
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium w-8 text-center">{settings.maxVersionsPerPage}</span>
              <Slider
                value={[settings.maxVersionsPerPage]}
                onValueChange={(value) => updateSettings({ maxVersionsPerPage: value[0] })}
                min={5}
                max={100}
                step={5}
                className="w-24"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default StorageSettings;
