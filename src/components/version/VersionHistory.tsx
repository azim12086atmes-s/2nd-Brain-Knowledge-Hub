/**
 * Version History Component
 * Displays page version history with revert and compare options
 */

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  History, 
  RotateCcw, 
  GitCompare, 
  Check, 
  Clock, 
  Monitor,
  ChevronDown,
  ChevronUp,
  Trash2,
  MoreHorizontal
} from 'lucide-react';
import { getOfflineStorage, type PageVersion } from '@/lib/offline-storage';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface VersionHistoryProps {
  pageId: string;
  currentContent: string;
  onRestore?: (content: string) => void;
}

export function VersionHistory({ pageId, currentContent, onRestore }: VersionHistoryProps) {
  const [versions, setVersions] = useState<PageVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedVersion, setExpandedVersion] = useState<string | null>(null);
  const [restoreVersion, setRestoreVersion] = useState<PageVersion | null>(null);

  // Load version history
  const loadVersions = useCallback(async () => {
    setIsLoading(true);
    try {
      const storage = getOfflineStorage();
      await storage.init();
      const pageVersions = await storage.getPageVersions(pageId);
      setVersions(pageVersions);
    } catch (error) {
      console.error('[VersionHistory] Failed to load versions:', error);
    } finally {
      setIsLoading(false);
    }
  }, [pageId]);

  useEffect(() => {
    loadVersions();
  }, [loadVersions]);

  // Create a new version
  const createVersion = useCallback(async (content: string) => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      await storage.createVersion(pageId, content);
      await loadVersions();
    } catch (error) {
      console.error('[VersionHistory] Failed to create version:', error);
    }
  }, [pageId, loadVersions]);

  // Restore a version
  const handleRestore = useCallback(async () => {
    if (!restoreVersion || !onRestore) return;
    
    try {
      onRestore(restoreVersion.content);
      setRestoreVersion(null);
    } catch (error) {
      console.error('[VersionHistory] Failed to restore version:', error);
    }
  }, [restoreVersion, onRestore]);

  // Delete a version
  const handleDelete = useCallback(async (versionId: string) => {
    try {
      const storage = getOfflineStorage();
      await storage.init();
      await storage.deleteVersion(versionId);
      await loadVersions();
    } catch (error) {
      console.error('[VersionHistory] Failed to delete version:', error);
    }
  }, [loadVersions]);

  // Format date
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    
    // Less than 1 minute
    if (diff < 60000) {
      return 'Just now';
    }
    // Less than 1 hour
    if (diff < 3600000) {
      const mins = Math.floor(diff / 60000);
      return `${mins} min${mins > 1 ? 's' : ''} ago`;
    }
    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    }
    // Less than 7 days
    if (diff < 604800000) {
      const days = Math.floor(diff / 86400000);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
    // Default format
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Get device icon
  const getDeviceIcon = (deviceName: string) => {
    if (deviceName.includes('iPhone') || deviceName.includes('Android')) {
      return <Monitor className="h-4 w-4" />;
    }
    return <Monitor className="h-4 w-4" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-4">
            <History className="h-5 w-5 animate-pulse text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <History className="h-5 w-5" />
                Version History
              </CardTitle>
              <CardDescription>
                {versions.length} version{versions.length !== 1 ? 's' : ''} saved
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => createVersion(currentContent)}
            >
              <Check className="h-4 w-4 mr-2" />
              Save Version
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {versions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No versions saved yet</p>
              <p className="text-sm">Save a version to track changes</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] px-6">
              <div className="space-y-2">
                {versions.map((version, index) => (
                  <Collapsible
                    key={version.id}
                    open={expandedVersion === version.id}
                    onOpenChange={(open) => setExpandedVersion(open ? version.id : null)}
                  >
                    <div className={`rounded-lg border p-3 ${index === 0 ? 'bg-accent/50 border-primary/50' : ''}`}>
                      <div className="flex items-center justify-between">
                        <CollapsibleTrigger className="flex items-center gap-3 flex-1 cursor-pointer">
                          <div className="flex items-center gap-2">
                            {getDeviceIcon(version.deviceName)}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">
                                  Version {version.versionNumber}
                                </span>
                                {index === 0 && (
                                  <Badge variant="default" className="text-xs">
                                    Current
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {formatDate(version.createdAt)}
                                <span>•</span>
                                <span>{version.deviceName}</span>
                              </div>
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <div className="flex items-center gap-1">
                          {index !== 0 && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setRestoreVersion(version)}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setExpandedVersion(version.id)}>
                                <ChevronDown className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              {index !== 0 && (
                                <>
                                  <DropdownMenuItem onClick={() => setRestoreVersion(version)}>
                                    <RotateCcw className="h-4 w-4 mr-2" />
                                    Restore this version
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    onClick={() => handleDelete(version.id)}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete version
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <CollapsibleTrigger asChild>
                            <Button variant="ghost" size="sm">
                              {expandedVersion === version.id ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>
                          </CollapsibleTrigger>
                        </div>
                      </div>
                      <CollapsibleContent>
                        <div className="mt-3 pt-3 border-t">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Checksum:</span>
                              <code className="ml-2 text-xs bg-muted px-1 rounded">
                                {version.checksum}
                              </code>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Size:</span>
                              <span className="ml-2">
                                {(version.size / 1024).toFixed(2)} KB
                              </span>
                            </div>
                          </div>
                          {version.content && (
                            <div className="mt-3">
                              <div className="text-sm text-muted-foreground mb-1">
                                Content Preview:
                              </div>
                              <pre className="text-xs bg-muted p-2 rounded overflow-x-auto max-h-32 overflow-y-auto">
                                {(() => {
                                  try {
                                    const parsed = JSON.parse(version.content || '[]');
                                    return JSON.stringify(parsed.slice(0, 2), null, 2) + 
                                      (parsed.length > 2 ? '\n...' : '');
                                  } catch {
                                    return version.content?.substring(0, 200) || 'Empty';
                                  }
                                })()}
                              </pre>
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Restore Confirmation Dialog */}
      <AlertDialog open={!!restoreVersion} onOpenChange={() => setRestoreVersion(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Version {restoreVersion?.versionNumber}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace the current content with the content from this version.
              A new version will be created with the current content before restoring.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default VersionHistory;
