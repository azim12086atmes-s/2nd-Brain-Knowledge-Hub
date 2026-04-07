'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  FileText,
  Upload,
  Download,
  RefreshCw,
  Trash2,
  FolderOpen,
  Plus,
  Check,
  AlertCircle,
  File,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MarkdownFile {
  path: string;
  name: string;
  title: string;
  id: string | null;
  updatedAt: string | null;
}

interface MarkdownManagerProps {
  workspaceId: string;
  userId: string;
  onPageImported?: (pageId: string) => void;
  onPageExported?: (pageId: string, filePath: string) => void;
}

export function MarkdownManager({
  workspaceId,
  userId,
  onPageImported,
}: MarkdownManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [files, setFiles] = useState<MarkdownFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newFileName, setNewFileName] = useState('');
  const [pagesDir, setPagesDir] = useState('');

  // Fetch markdown files
  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/markdown');
      const data = await response.json();
      if (data.success) {
        setFiles(data.files);
        setPagesDir(data.pagesDir);
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to load markdown files' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load files when dialog opens
  useEffect(() => {
    if (isOpen) {
      fetchFiles();
    }
  }, [isOpen, fetchFiles]);

  // Create new markdown file
  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/markdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          title: newFileName,
          workspaceId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: `Created ${newFileName}.md` });
        setNewFileName('');
        fetchFiles();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to create file' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to create file' });
    } finally {
      setIsLoading(false);
    }
  };

  // Import markdown file
  const handleImport = async (filePath: string) => {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/markdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'import',
          filePath,
          workspaceId,
          userId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'File imported successfully' });
        fetchFiles();
        onPageImported?.(data.pageId);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to import file' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to import file' });
    } finally {
      setIsLoading(false);
    }
  };

  // Delete markdown file
  const handleDelete = async (filePath: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/markdown?filePath=${encodeURIComponent(filePath)}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: 'File deleted' });
        fetchFiles();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to delete file' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete file' });
    } finally {
      setIsLoading(false);
    }
  };

  // Sync all pages to markdown
  const handleSyncAll = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const response = await fetch(`/api/markdown?action=sync-all&workspaceId=${workspaceId}`);
      const data = await response.json();
      if (data.success) {
        setMessage({ type: 'success', text: data.message });
        fetchFiles();
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to sync' });
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to sync pages' });
    } finally {
      setIsLoading(false);
    }
  };

  // Open pages directory in file explorer
  const handleOpenFolder = () => {
    // This would typically use Electron's shell.openPath in a desktop app
    // For web, we'll show the path
    alert(`Markdown files are stored at:\n${pagesDir}\n\nYou can edit these files with any text editor like Obsidian, VS Code, etc.`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <FileText className="h-4 w-4" />
          Markdown
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Markdown Files
          </DialogTitle>
          <DialogDescription>
            Manage pages as markdown files. Edit them with Obsidian, VS Code, or any text editor.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="files" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="create">Create</TabsTrigger>
            <TabsTrigger value="sync">Sync</TabsTrigger>
          </TabsList>

          {/* Files Tab */}
          <TabsContent value="files" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {files.length} markdown file{files.length !== 1 ? 's' : ''} in {pagesDir}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenFolder}
                className="gap-2"
              >
                <FolderOpen className="h-4 w-4" />
                Open Folder
              </Button>
            </div>

            <ScrollArea className="h-[300px] border rounded-lg">
              {files.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <File className="h-12 w-12 mb-2 opacity-50" />
                  <p>No markdown files yet</p>
                  <p className="text-xs">Create one or sync pages to get started</p>
                </div>
              ) : (
                <div className="divide-y">
                  {files.map((file) => (
                    <div
                      key={file.path}
                      className="flex items-center justify-between p-3 hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-orange-500" />
                        <div>
                          <p className="font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {file.title}
                            {file.id && (
                              <Badge variant="outline" className="ml-2 text-xs">
                                Imported
                              </Badge>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!file.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleImport(file.path)}
                            disabled={isLoading}
                            className="gap-1"
                          >
                            <Upload className="h-4 w-4" />
                            Import
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(file.path)}
                          disabled={isLoading}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          {/* Create Tab */}
          <TabsContent value="create" className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">New Markdown File</label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter file name..."
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
                />
                <Button onClick={handleCreateFile} disabled={isLoading || !newFileName.trim()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Creates a new .md file that you can edit externally
              </p>
            </div>
          </TabsContent>

          {/* Sync Tab */}
          <TabsContent value="sync" className="space-y-4">
            <div className="space-y-4">
              <div className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center gap-3">
                  <Download className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Export All Pages</p>
                    <p className="text-sm text-muted-foreground">
                      Save all workspace pages as markdown files
                    </p>
                  </div>
                </div>
                <Button onClick={handleSyncAll} disabled={isLoading} className="w-full">
                  <RefreshCw className={cn('h-4 w-4 mr-2', isLoading && 'animate-spin')} />
                  Sync All Pages to Markdown
                </Button>
              </div>

              <div className="p-4 border rounded-lg bg-muted/50">
                <h4 className="font-medium mb-2">How it works</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Pages are exported as .md files to the <code className="bg-muted px-1 rounded">pages/</code> folder</li>
                  <li>• Each file has YAML frontmatter with metadata (id, title, tags, etc.)</li>
                  <li>• Edit files with Obsidian, VS Code, or any markdown editor</li>
                  <li>• Import files back to sync changes to the database</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Message */}
        {message && (
          <div
            className={cn(
              'flex items-center gap-2 p-3 rounded-lg',
              message.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100'
            )}
          >
            {message.type === 'success' ? (
              <Check className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            {message.text}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
