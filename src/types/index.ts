// ============================================
// BLOCK TYPES
// ============================================

export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'todoList'
  | 'toggle'
  | 'code'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'image'
  | 'video'
  | 'file'
  | 'bookmark'
  | 'embed'
  | 'database'
  | 'column'
  | 'columnList'
  | 'table'
  | 'stickyNote'
  | 'pageEmbed'
  | 'dynamicChart'
  | 'group';

export interface BlockContent {
  text?: string;
  richText?: RichTextSegment[];
  url?: string;
  caption?: string;
  language?: string;
  checked?: boolean;
  collapsed?: boolean;
  emoji?: string;
  color?: string;
  backgroundColor?: string;
  
  // Media content (video, audio, image blocks)
  source?: 'url' | 'upload' | 'recorded' | 'embed';
  platform?: 'youtube' | 'vimeo' | 'spotify' | 'soundcloud' | 'direct' | 'file';
  fileName?: string;
  fileSize?: number;
  duration?: number;
  mimeType?: string;
  
  // Transcription
  transcription?: string;
  transcriptionStatus?: 'pending' | 'processing' | 'completed' | 'failed';
  transcriptionLanguage?: string;
  transcriptionError?: string;
  
  // Recording metadata
  recordedAt?: string;
  recordingType?: 'audio' | 'video';
  
  // Embed config
  embedUrl?: string;
  embedWidth?: string;
  embedHeight?: string;
  
  // Media display
  thumbnailUrl?: string;
  aspectRatio?: string;
}

export interface RichTextSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  code?: boolean;
  link?: string;
  color?: string;
  backgroundColor?: string;
  fontSize?: string;
  gradient?: string;
}

export interface BlockProperties {
  width?: string;
  alignment?: 'left' | 'center' | 'right' | 'justify';
  color?: string;
  backgroundColor?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  gradient?: string;
  columnGroupId?: string;
  columnOrder?: number;
}

export interface Block {
  id: string;
  pageId: string;
  type: BlockType;
  content: BlockContent;
  properties: BlockProperties;
  parentId: string | null;
  order: number;
  isDeleted: boolean;
  // NEW: Sharing & Grouping
  isSharedObject: boolean;
  forkedFromId: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: Block[];
  tags?: Tag[];
  // NEW: Relations
  references?: ObjectReference[];
  groupMember?: GroupMember;
}

// ============================================
// PAGE TYPES
// ============================================

export type PageType = 'page' | 'folder' | 'database' | 'tag';

export interface Page {
  id: string;
  title: string;
  icon: string | null;
  coverImage: string | null;
  parentId: string | null;
  workspaceId: string;
  creatorId: string;
  type: PageType;
  isArchived: boolean;
  isLocked: boolean;
  isFavorite: boolean;
  isPublished: boolean;
  order: number;
  theme?: string | null;
  // Page background (separate from cover)
  backgroundType?: string | null;
  backgroundValue?: string | null;
  backgroundOpacity?: number;
  // Header background
  headerBackground?: string | null;
  fontFamily?: string | null;
  // NEW: View configuration
  defaultViewType?: string | null;
  viewConfig?: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
  children?: Page[];
  blocks?: Block[];
  databases?: Database[];
  tags?: Tag[];
  embeds?: Embed[];
  // NEW: Relations
  sourceReferences?: PageReference[];
  targetReferences?: PageReference[];
  objectReferences?: ObjectReference[];
  groups?: ObjectGroup[];
}

export interface PageTree extends Page {
  children: PageTree[];
  depth: number;
}

// ============================================
// TAG TYPES
// ============================================

export interface Tag {
  id: string;
  name: string;
  color: string;
  // NEW: Extended properties
  symbol?: string | null;
  description?: string | null;
  pageId?: string | null;
  workspaceId: string;
  createdAt: Date;
  updatedAt: Date;
  // NEW: Relations
  tagPage?: Page | null;
}

export interface PageTag {
  pageId: string;
  tagId: string;
  createdAt: Date;
}

export interface BlockTag {
  blockId: string;
  tagId: string;
  createdAt: Date;
}

// ============================================
// EMBED TYPES
// ============================================

export type EmbedType = 'url' | 'youtube' | 'twitter' | 'instagram' | 'figma' | 'codepen' | 'github' | 'googleDocs' | 'googleSheets' | 'notion';

export interface Embed {
  id: string;
  pageId: string;
  type: EmbedType;
  url: string;
  title?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  width: string;
  height: string;
  showBorder: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// DATABASE TYPES
// ============================================

export type PropertyType =
  | 'title'
  | 'text'
  | 'number'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'checkbox'
  | 'url'
  | 'email'
  | 'phone'
  | 'file'
  | 'image'
  | 'person'
  | 'relation'
  | 'rollup'
  | 'formula'
  | 'createdTime'
  | 'lastEditedTime';

export interface SelectOption {
  id: string;
  name: string;
  color: string;
}

export interface DatabaseProperty {
  id: string;
  name: string;
  type: PropertyType;
  options?: SelectOption[];
  config?: {
    relationDatabaseId?: string;
    rollupPropertyId?: string;
    rollupFunction?: 'count' | 'sum' | 'average' | 'median' | 'min' | 'max' | 'range';
    formula?: string;
  };
}

export type ViewType = 'table' | 'board' | 'calendar' | 'gallery' | 'list' | 'timeline';

export interface FilterCondition {
  propertyId: string;
  operator: 'equals' | 'notEquals' | 'contains' | 'notContains' | 'isEmpty' | 'isNotEmpty' | 'greaterThan' | 'lessThan' | 'before' | 'after';
  value: string | number | boolean;
}

export interface SortCondition {
  propertyId: string;
  direction: 'asc' | 'desc';
}

export interface DatabaseView {
  id: string;
  databaseId: string;
  name: string;
  type: ViewType;
  filters: FilterCondition[];
  sorts: SortCondition[];
  groupBy: string | null;
  visibleProperties: string[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DatabaseEntry {
  id: string;
  databaseId: string;
  title: string;
  properties: Record<string, unknown>;
  order: number;
  createdById: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Database {
  id: string;
  pageId: string;
  name: string;
  description: string | null;
  properties: DatabaseProperty[];
  views?: DatabaseView[];
  entries?: DatabaseEntry[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// WORKSPACE TYPES
// ============================================

export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'guest';

export type ThemeMode = 'light' | 'dark' | 'system';

export type SidebarBackgroundType = 
  | 'color' 
  | 'gradient' 
  | 'pattern' 
  | 'image' 
  | 'svg'
  | 'frosted'
  | 'transparent';

export type BackgroundType = 
  | 'color' 
  | 'gradient' 
  | 'pattern' 
  | 'image' 
  | 'svg'
  | 'fresnel'
  | 'animated'
  | 'interactive';

export type FontSize = 'small' | 'medium' | 'large';

export interface WorkspaceSettings {
  theme: ThemeMode;
  primaryColor: string;
  backgroundType: BackgroundType;
  backgroundValue: string | null;
  sidebarBackgroundType: SidebarBackgroundType;
  sidebarBackgroundValue: string | null;
  sidebarBackgroundOpacity: number;
  fontFamily: string;
  fontSize: FontSize;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: Date;
  user?: User;
}

export interface Workspace {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  ownerId: string;
  theme: ThemeMode;
  primaryColor: string;
  backgroundType: BackgroundType;
  backgroundValue: string | null;
  sidebarBackgroundType: SidebarBackgroundType;
  sidebarBackgroundValue: string | null;
  sidebarBackgroundOpacity: number;
  fontFamily: string;
  fontSize: FontSize;
  createdAt: Date;
  updatedAt: Date;
  members?: WorkspaceMember[];
  pages?: Page[];
  tags?: Tag[];
  // NEW: Relations
  savedSubgraphs?: SavedSubgraph[];
  triggerAnimations?: TriggerAnimation[];
  customFonts?: CustomFont[];
  customMedia?: CustomMedia[];
}

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// THEME & CUSTOMIZATION TYPES
// ============================================

export interface ThemePreset {
  id: string;
  name: string;
  mode: ThemeMode;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  accentColor: string;
  borderColor: string;
}

export interface BackgroundPreset {
  id: string;
  name: string;
  type: BackgroundType;
  value: string;
  thumbnail: string;
  isAnimated?: boolean;
}

export interface FontPreset {
  id: string;
  name: string;
  family: string;
  category: 'sans-serif' | 'serif' | 'monospace' | 'display' | 'handwriting';
  weights: number[];
}

export interface EmojiData {
  emoji: string;
  name: string;
  group: string;
  skin_tone_support?: boolean;
}

export interface CustomEmoji {
  id: string;
  name: string;
  url: string;
  workspaceId: string;
  createdBy: string;
  createdAt: Date;
}

// ============================================
// UI STATE TYPES
// ============================================

export interface EditorState {
  selectedBlockId: string | null;
  hoveredBlockId: string | null;
  isDragging: boolean;
  draggedBlockId: string | null;
  slashCommandOpen: boolean;
  slashCommandPosition: { x: number; y: number } | null;
  focusedBlockId: string | null;
}

export interface SidebarState {
  isCollapsed: boolean;
  expandedPageIds: Set<string>;
  activePageId: string | null;
  searchQuery: string;
}

export interface UIState {
  theme: 'light' | 'dark' | 'system';
  isCommandPaletteOpen: boolean;
  isSearchOpen: boolean;
  isDatabaseModalOpen: boolean;
  selectedDatabase: Database | null;
  sidebar: SidebarState;
  editor: EditorState;
}

// ============================================
// AI ASSISTANT TYPES
// ============================================

export interface AIAssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

export interface AIAssistantContext {
  currentPageId?: string;
  currentBlockId?: string;
  selectedText?: string;
  recentPages?: Page[];
}

// ============================================
// KNOWLEDGE GRAPH TYPES
// ============================================

export interface KnowledgeGraphNode {
  id: string;
  type: 'page' | 'block' | 'tag' | 'database';
  label: string;
  icon?: string;
  color?: string;
}

export interface KnowledgeGraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'parent' | 'link' | 'tag' | 'relation';
}

export interface KnowledgeGraph {
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
}

// ============================================
// OBJECT REFERENCE TYPES (NEW)
// ============================================

export interface ObjectReference {
  id: string;
  objectId: string;
  pageId: string;
  isForked: boolean;
  forkedFromId: string | null;
  createdAt: Date;
}

// ============================================
// OBJECT GROUP TYPES (NEW)
// ============================================

export interface ObjectGroup {
  id: string;
  pageId: string;
  parentId: string | null;
  background: string | null;
  border: string | null;
  padding: string | null;
  borderRadius: string | null;
  createdAt: Date;
  updatedAt: Date;
  children?: ObjectGroup[];
  members?: GroupMember[];
}

export interface GroupMember {
  groupId: string;
  blockId: string;
  order: number;
}

// ============================================
// PAGE REFERENCE TYPES (NEW)
// ============================================

export type EmbeddedViewType = 'card' | 'tag' | 'list' | 'gallery' | 'table';

export interface PageReference {
  id: string;
  sourcePageId: string;
  targetPageId: string;
  viewType: EmbeddedViewType;
  position: number;
  config: ReferenceConfig;
  createdAt: Date;
}

export interface ReferenceConfig {
  showCover?: boolean;
  showIcon?: boolean;
  showDescription?: boolean;
  customWidth?: string;
  filterTags?: string[];
}

// ============================================
// SAVED SUBGRAPH TYPES (NEW)
// ============================================

export interface SavedSubgraph {
  id: string;
  workspaceId: string;
  name: string;
  category: string | null;
  nodeIds: string[];
  filterConfig: SubgraphFilterConfig;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubgraphFilterConfig {
  showObjects: boolean;
  showTags: boolean;
  selectedTypes: string[];
  transparencySelected: number;
  transparencyNonSelected: number;
  selectedNodeIds?: string[];
}

// ============================================
// TRIGGER ANIMATION TYPES (NEW)
// ============================================

export type TriggerType = 'hover' | 'scroll' | 'click' | 'percentage' | 'system';

export type AnimationTarget = 'object' | 'sidebar' | 'pageBackground' | 'chart' | 'block';

export interface TriggerAnimation {
  id: string;
  workspaceId: string;
  triggerType: TriggerType;
  triggerConfig: TriggerConfig;
  targetType: AnimationTarget;
  targetId: string | null;
  animationType: string;
  animationConfig: AnimationConfig;
  createdAt: Date;
}

export interface TriggerConfig {
  threshold?: number;
  delay?: number;
  repeat?: boolean;
  event?: string;
}

export interface AnimationConfig {
  duration: number;
  easing: string;
  properties: Record<string, unknown>;
}

// ============================================
// CUSTOM FONT TYPES (NEW)
// ============================================

export interface CustomFont {
  id: string;
  workspaceId: string;
  name: string;
  family: string;
  url: string;
  weights: number[];
  isShared: boolean;
  createdBy: string;
  createdAt: Date;
}

// ============================================
// CUSTOM MEDIA TYPES (NEW)
// ============================================

export type MediaType = 'emoji' | 'sticker' | 'gif' | 'svg' | 'image' | 'video';

export interface CustomMedia {
  id: string;
  workspaceId: string | null;
  name: string;
  type: MediaType;
  url: string;
  thumbnail: string | null;
  isShared: boolean;
  createdBy: string;
  createdAt: Date;
}

// ============================================
// EXTENDED PROPERTY TYPES (NEW)
// ============================================

export type ExtendedPropertyType = PropertyType | 'rating' | 'progress';

// ============================================
// CONCENTRIC RING TYPES (NEW)
// ============================================

export interface ConcentricRing {
  tagId: string;
  color: string;
  radius: number;
}
