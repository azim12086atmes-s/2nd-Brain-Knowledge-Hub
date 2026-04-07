'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  Table,
  Kanban,
  Calendar,
  LayoutGrid,
  List,
  GanttChart,
  Plus,
  Filter,
  SortAsc,
  MoreHorizontal,
  ChevronDown,
} from 'lucide-react';
import type { Database, DatabaseEntry, ViewType, DatabaseProperty } from '@/types';

interface DatabaseViewProps {
  database: Database;
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<DatabaseEntry>) => void;
  onDeleteEntry: (entryId: string) => void;
}

const viewIcons: Record<ViewType, React.ReactNode> = {
  table: <Table className="w-4 h-4" />,
  board: <Kanban className="w-4 h-4" />,
  calendar: <Calendar className="w-4 h-4" />,
  gallery: <LayoutGrid className="w-4 h-4" />,
  list: <List className="w-4 h-4" />,
  timeline: <GanttChart className="w-4 h-4" />,
};

const viewLabels: Record<ViewType, string> = {
  table: 'Table',
  board: 'Board',
  calendar: 'Calendar',
  gallery: 'Gallery',
  list: 'List',
  timeline: 'Timeline',
};

export function DatabaseView({
  database,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: DatabaseViewProps) {
  const [activeView, setActiveView] = useState<ViewType>(
    (database.views?.find((v) => v.isDefault)?.type as ViewType) || 'table'
  );
  // Derive entries directly from database prop - no need for local state
  const entries = database.entries || [];

  // Get the default view properties
  const defaultView = database.views?.find((v) => v.type === activeView);
  const visibleProperties = useMemo(() => {
    const visibleIds = defaultView?.visibleProperties || database.properties.map((p) => p.id);
    return database.properties.filter((p) => visibleIds.includes(p.id));
  }, [database.properties, defaultView]);

  const renderView = () => {
    switch (activeView) {
      case 'table':
        return (
          <TableView
            database={database}
            entries={entries}
            visibleProperties={visibleProperties}
            onAddEntry={onAddEntry}
            onUpdateEntry={onUpdateEntry}
            onDeleteEntry={onDeleteEntry}
          />
        );
      case 'board':
        return (
          <BoardView
            database={database}
            entries={entries}
            visibleProperties={visibleProperties}
            onAddEntry={onAddEntry}
            onUpdateEntry={onUpdateEntry}
          />
        );
      case 'list':
        return (
          <ListView
            database={database}
            entries={entries}
            onAddEntry={onAddEntry}
            onUpdateEntry={onUpdateEntry}
          />
        );
      case 'gallery':
        return (
          <GalleryView
            database={database}
            entries={entries}
            onAddEntry={onAddEntry}
            onUpdateEntry={onUpdateEntry}
          />
        );
      default:
        return (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            {viewLabels[activeView]} view coming soon...
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* View tabs and actions */}
      <div className="flex items-center justify-between px-2 md:px-4 py-2 border-b border-border gap-2">
        <ScrollArea className="flex-1 -mx-2 px-2 md:mx-0 md:px-0">
          <div className="flex items-center gap-1">
            {(Object.keys(viewIcons) as ViewType[]).map((viewType) => (
              <Button
                key={viewType}
                variant={activeView === viewType ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setActiveView(viewType)}
                className="gap-1.5 h-9 md:h-8 px-3 md:px-2"
              >
                {viewIcons[viewType]}
                <span className="hidden sm:inline text-xs">{viewLabels[viewType]}</span>
              </Button>
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="h-0" />
        </ScrollArea>

        <div className="flex items-center gap-1 md:gap-2 shrink-0">
          <Button variant="ghost" size="sm" className="gap-1.5 h-9 md:h-8 text-muted-foreground hidden md:flex">
            <Filter className="w-4 h-4" />
            <span className="text-xs">Filter</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-1.5 h-9 md:h-8 text-muted-foreground hidden md:flex">
            <SortAsc className="w-4 h-4" />
            <span className="text-xs">Sort</span>
          </Button>
          <Button onClick={onAddEntry} size="sm" className="gap-1.5 h-9 md:h-8">
            <Plus className="w-4 h-4" />
            <span className="text-xs">New</span>
          </Button>
        </div>
      </div>

      {/* View content */}
      <div className="flex-1 overflow-hidden">{renderView()}</div>
    </div>
  );
}

// ============================================
// TABLE VIEW
// ============================================

interface TableViewProps {
  database: Database;
  entries: DatabaseEntry[];
  visibleProperties: DatabaseProperty[];
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<DatabaseEntry>) => void;
  onDeleteEntry: (entryId: string) => void;
}

function TableView({
  database,
  entries,
  visibleProperties,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: TableViewProps) {
  const [editingCell, setEditingCell] = useState<{ entryId: string; propertyId: string } | null>(
    null
  );

  const handleCellUpdate = (entryId: string, propertyId: string, value: unknown) => {
    const entry = entries.find((e) => e.id === entryId);
    if (!entry) return;

    onUpdateEntry(entryId, {
      properties: {
        ...entry.properties,
        [propertyId]: value,
      },
    });
  };

  return (
    <ScrollArea className="h-full">
      <div className="min-w-max">
        {/* Header */}
        <div className="flex border-b border-border bg-muted/30 sticky top-0">
          {visibleProperties.map((property, index) => (
            <div
              key={property.id}
              className={cn(
                'px-3 py-2 text-sm font-medium text-muted-foreground border-r border-border last:border-r-0',
                index === 0 ? 'w-64 min-w-64' : 'w-48 min-w-48'
              )}
            >
              {property.name}
            </div>
          ))}
          <div className="w-12 min-w-12" />
        </div>

        {/* Rows */}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex border-b border-border hover:bg-muted/30 group"
          >
            {visibleProperties.map((property, index) => (
              <div
                key={property.id}
                className={cn(
                  'px-3 py-2 text-sm border-r border-border last:border-r-0 truncate',
                  index === 0 ? 'w-64 min-w-64' : 'w-48 min-w-48'
                )}
                onClick={() => setEditingCell({ entryId: entry.id, propertyId: property.id })}
              >
                {editingCell?.entryId === entry.id &&
                editingCell?.propertyId === property.id ? (
                  <input
                    autoFocus
                    className="w-full bg-transparent outline-none"
                    defaultValue={String(entry.properties[property.id] || '')}
                    onBlur={(e) => {
                      handleCellUpdate(entry.id, property.id, e.target.value);
                      setEditingCell(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCellUpdate(entry.id, property.id, e.currentTarget.value);
                        setEditingCell(null);
                      } else if (e.key === 'Escape') {
                        setEditingCell(null);
                      }
                    }}
                  />
                ) : property.type === 'select' ? (
                  <SelectCell
                    value={entry.properties[property.id] as string}
                    options={property.options || []}
                    onChange={(value) => handleCellUpdate(entry.id, property.id, value)}
                  />
                ) : property.type === 'checkbox' ? (
                  <input
                    type="checkbox"
                    checked={entry.properties[property.id] as boolean}
                    onChange={(e) => handleCellUpdate(entry.id, property.id, e.target.checked)}
                    className="rounded"
                  />
                ) : property.type === 'date' ? (
                  <input
                    type="date"
                    value={entry.properties[property.id] as string}
                    onChange={(e) => handleCellUpdate(entry.id, property.id, e.target.value)}
                    className="bg-transparent"
                  />
                ) : (
                  String(entry.properties[property.id] || entry.title || '')
                )}
              </div>
            ))}
            <div className="w-12 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {/* Add row */}
        <button
          onClick={onAddEntry}
          className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-muted/30 w-full"
        >
          <Plus className="w-4 h-4" />
          New
        </button>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

// ============================================
// SELECT CELL
// ============================================

interface SelectCellProps {
  value: string;
  options: { id: string; name: string; color: string }[];
  onChange: (value: string) => void;
}

function SelectCell({ value, options, onChange }: SelectCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedOption = options.find((o) => o.id === value);

  const colorClasses: Record<string, string> = {
    gray: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    blue: 'bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-300',
    green: 'bg-green-100 text-green-700 dark:bg-green-800 dark:text-green-300',
    yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-800 dark:text-yellow-300',
    red: 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-300',
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-800 dark:text-purple-300',
    pink: 'bg-pink-100 text-pink-700 dark:bg-pink-800 dark:text-pink-300',
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'px-2 py-0.5 rounded text-xs font-medium',
          selectedOption
            ? colorClasses[selectedOption.color] || colorClasses.gray
            : 'text-muted-foreground'
        )}
      >
        {selectedOption?.name || 'Select...'}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-popover border border-border rounded-md shadow-lg p-1 min-w-32">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  onChange(option.id);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full px-2 py-1 text-xs font-medium rounded text-left hover:bg-muted',
                  colorClasses[option.color] || colorClasses.gray
                )}
              >
                {option.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ============================================
// BOARD VIEW (KANBAN)
// ============================================

interface BoardViewProps {
  database: Database;
  entries: DatabaseEntry[];
  visibleProperties: DatabaseProperty[];
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<DatabaseEntry>) => void;
}

function BoardView({
  database,
  entries,
  visibleProperties,
  onAddEntry,
  onUpdateEntry,
}: BoardViewProps) {
  // Get the groupBy property (usually status)
  const groupByProperty = database.properties.find((p) => p.id === 'status') || database.properties[1];
  const options = groupByProperty?.options || [
    { id: 'default', name: 'No Status', color: 'gray' },
  ];

  const colorClasses: Record<string, string> = {
    gray: 'bg-gray-100 dark:bg-gray-800',
    blue: 'bg-blue-100 dark:bg-blue-800/50',
    green: 'bg-green-100 dark:bg-green-800/50',
    yellow: 'bg-yellow-100 dark:bg-yellow-800/50',
    red: 'bg-red-100 dark:bg-red-800/50',
  };

  const groupedEntries = options.map((option) => ({
    option,
    entries: entries.filter((e) => (e.properties.status as string) === option.id),
  }));

  return (
    <ScrollArea className="h-full">
      <div className="flex gap-4 p-4 min-w-max">
        {groupedEntries.map(({ option, entries: groupEntries }) => (
          <div key={option.id} className="w-72 flex-shrink-0">
            {/* Column header */}
            <div className="flex items-center justify-between px-2 py-1 mb-2">
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    'w-3 h-3 rounded-full',
                    colorClasses[option.color] || colorClasses.gray
                  )}
                />
                <span className="text-sm font-medium">{option.name}</span>
                <span className="text-xs text-muted-foreground">{groupEntries.length}</span>
              </div>
            </div>

            {/* Cards */}
            <div className="space-y-2">
              {groupEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="bg-card border border-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                >
                  <h4 className="text-sm font-medium mb-2">{entry.title}</h4>
                  {/* Show priority if available */}
                  {entry.properties.priority != null && (
                    <div className="flex items-center gap-1">
                      {(() => {
                        const priorityProp = database.properties.find((p) => p.id === 'priority');
                        const priorityOption = priorityProp?.options?.find(
                          (o) => o.id === String(entry.properties.priority)
                        );
                        if (!priorityOption) return null;
                        return (
                          <span
                            className={cn(
                              'px-1.5 py-0.5 rounded text-xs font-medium',
                              colorClasses[priorityOption.color] || colorClasses.gray
                            )}
                          >
                            {priorityOption.name}
                          </span>
                        );
                      })()}
                    </div>
                  )}
                </div>
              ))}

              {/* Add card button */}
              <button
                onClick={() => {
                  onAddEntry();
                }}
                className="w-full py-2 text-sm text-muted-foreground hover:bg-muted rounded-lg flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add a card
              </button>
            </div>
          </div>
        ))}

        {/* Add column button */}
        <button className="w-72 flex-shrink-0 h-12 border border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
          <Plus className="w-4 h-4 mr-2" />
          Add a group
        </button>
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

// ============================================
// LIST VIEW
// ============================================

interface ListViewProps {
  database: Database;
  entries: DatabaseEntry[];
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<DatabaseEntry>) => void;
}

function ListView({ database, entries, onAddEntry, onUpdateEntry }: ListViewProps) {
  return (
    <ScrollArea className="h-full">
      <div className="p-4 space-y-1">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer group"
          >
            <div className="w-4 h-4 border rounded-sm" /> {/* Checkbox placeholder */}
            <span className="text-sm">{entry.title}</span>
          </div>
        ))}
        <button
          onClick={onAddEntry}
          className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted rounded w-full"
        >
          <Plus className="w-4 h-4" />
          New
        </button>
      </div>
    </ScrollArea>
  );
}

// ============================================
// GALLERY VIEW
// ============================================

interface GalleryViewProps {
  database: Database;
  entries: DatabaseEntry[];
  onAddEntry: () => void;
  onUpdateEntry: (entryId: string, updates: Partial<DatabaseEntry>) => void;
}

function GalleryView({ database, entries, onAddEntry, onUpdateEntry }: GalleryViewProps) {
  return (
    <ScrollArea className="h-full">
      <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="border border-border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
          >
            {/* Cover image placeholder */}
            <div className="aspect-video bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
              <span className="text-4xl">{database.properties[0]?.name === 'Title' ? '📄' : '📝'}</span>
            </div>
            <div className="p-3">
              <h4 className="text-sm font-medium truncate">{entry.title}</h4>
              {entry.properties.status != null && (
                <p className="text-xs text-muted-foreground mt-1">
                  {String(entry.properties.status)}
                </p>
              )}
            </div>
          </div>
        ))}

        {/* Add card */}
        <button
          onClick={onAddEntry}
          className="aspect-video border border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
        >
          <Plus className="w-8 h-8 mb-2" />
          <span className="text-sm">New</span>
        </button>
      </div>
    </ScrollArea>
  );
}

export default DatabaseView;
