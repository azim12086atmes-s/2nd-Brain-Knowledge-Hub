/**
 * Markdown Utilities for Obsidian-like file storage
 * 
 * This module handles conversion between Notion-style blocks and Markdown format.
 * Supports bidirectional sync: pages can be stored as .md files and edited externally.
 */

import fs from 'fs';
import path from 'path';
import { db } from '@/lib/db';

// ============================================
// TYPES
// ============================================

export interface MarkdownFrontmatter {
  id: string;
  title: string;
  icon?: string;
  coverImage?: string;
  parentId?: string;
  workspaceId: string;
  isArchived?: boolean;
  isFavorite?: boolean;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface ParsedMarkdown {
  frontmatter: MarkdownFrontmatter;
  content: string;
}

export interface BlockData {
  id: string;
  type: string;
  content: string;
  properties: Record<string, unknown>;
  order: number;
  parentId?: string | null;
}

// ============================================
// CONSTANTS
// ============================================

const PAGES_DIR = path.join(process.cwd(), 'pages');

// Ensure pages directory exists
export function ensurePagesDir(): void {
  if (!fs.existsSync(PAGES_DIR)) {
    fs.mkdirSync(PAGES_DIR, { recursive: true });
  }
}

// ============================================
// MARKDOWN PARSING
// ============================================

/**
 * Parse frontmatter from markdown content
 */
export function parseFrontmatter(content: string): ParsedMarkdown {
  const frontmatterRegex = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);

  if (!match) {
    return {
      frontmatter: {
        id: '',
        title: 'Untitled',
        workspaceId: '',
      },
      content: content,
    };
  }

  const frontmatterStr = match[1];
  const bodyContent = match[2];
  const frontmatter: MarkdownFrontmatter = {
    id: '',
    title: 'Untitled',
    workspaceId: '',
  };

  // Parse YAML-like frontmatter
  frontmatterStr.split('\n').forEach((line) => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      let value: string | string[] = line.slice(colonIndex + 1).trim();
      
      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      
      // Parse arrays (tags: [tag1, tag2])
      if (value.startsWith('[') && value.endsWith(']')) {
        value = value.slice(1, -1).split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
      }
      
      // Parse booleans
      if (value === 'true') value = true as unknown as string;
      if (value === 'false') value = false as unknown as string;
      
      frontmatter[key] = value as string;
    }
  });

  return { frontmatter, content: bodyContent };
}

/**
 * Generate frontmatter string from object
 */
export function generateFrontmatter(frontmatter: MarkdownFrontmatter): string {
  const lines = ['---'];
  
  Object.entries(frontmatter).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    
    if (Array.isArray(value)) {
      lines.push(`${key}: [${value.map(v => `"${v}"`).join(', ')}]`);
    } else if (typeof value === 'string' && (value.includes(':') || value.includes('"') || value.includes("'"))) {
      lines.push(`${key}: "${value}"`);
    } else {
      lines.push(`${key}: ${value}`);
    }
  });
  
  lines.push('---');
  return lines.join('\n');
}

// ============================================
// BLOCKS TO MARKDOWN CONVERSION
// ============================================

/**
 * Convert block content to markdown text
 */
function blockContentToMarkdown(block: { type: string; content: string; properties: Record<string, unknown> }): string {
  const { type, content, properties } = block;
  
  // Parse content if it's JSON
  let parsedContent: Record<string, unknown> = {};
  try {
    if (content && (content.startsWith('{') || content.startsWith('['))) {
      parsedContent = JSON.parse(content);
    }
  } catch {
    // Keep content as-is if not valid JSON
  }

  switch (type) {
    case 'paragraph':
      return parsedContent.text || content || '';
      
    case 'heading1':
      return `# ${parsedContent.text || content || ''}`;
      
    case 'heading2':
      return `## ${parsedContent.text || content || ''}`;
      
    case 'heading3':
      return `### ${parsedContent.text || content || ''}`;
      
    case 'bulletList':
      return `- ${parsedContent.text || content || ''}`;
      
    case 'numberedList': {
      const num = properties.number || 1;
      return `${num}. ${parsedContent.text || content || ''}`;
    }
      
    case 'todoList':
      const checked = properties.checked ? '[x]' : '[ ]';
      return `- ${checked} ${parsedContent.text || content || ''}`;
      
    case 'toggle': {
      const summary = parsedContent.summary || content || '';
      return `> **${summary}**`;
    }
      
    case 'code': {
      const language = properties.language || '';
      const code = parsedContent.code || content || '';
      return `\`\`\`${language}\n${code}\n\`\`\``;
    }
      
    case 'quote':
      const quoteText = parsedContent.text || content || '';
      return quoteText.split('\n').map(line => `> ${line}`).join('\n');
      
    case 'callout': {
      const emoji = properties.emoji || '💡';
      const calloutText = parsedContent.text || content || '';
      return `> ${emoji} ${calloutText}`;
    }
      
    case 'divider':
      return '---';
      
    case 'image': {
      const url = properties.url || parsedContent.url || '';
      const alt = properties.alt || parsedContent.alt || 'image';
      return `![${alt}](${url})`;
    }
      
    case 'video': {
      const url = properties.url || parsedContent.url || '';
      return `[Video](${url})`;
    }
      
    case 'bookmark': {
      const url = properties.url || parsedContent.url || '';
      const title = properties.title || parsedContent.title || url;
      return `[${title}](${url})`;
    }
      
    case 'embed': {
      const url = properties.url || parsedContent.url || '';
      return `<iframe src="${url}"></iframe>`;
    }
      
    case 'pageEmbed': {
      const pageId = properties.pageId || '';
      const pageTitle = properties.pageTitle || 'Linked Page';
      return `[[${pageTitle}|${pageId}]]`;
    }
      
    case 'database': {
      const databaseId = properties.databaseId || '';
      return `{{database:${databaseId}}}`;
    }
      
    default:
      return parsedContent.text || content || '';
  }
}

/**
 * Convert blocks to markdown content
 */
export function blocksToMarkdown(blocks: BlockData[]): string {
  const lines: string[] = [];
  
  // Sort blocks by order
  const sortedBlocks = [...blocks].sort((a, b) => a.order - b.order);
  
  // Group blocks by parent (for nested structures)
  const rootBlocks = sortedBlocks.filter(b => !b.parentId);
  
  function processBlock(block: BlockData, depth: number = 0): string[] {
    const result: string[] = [];
    const indent = '  '.repeat(depth);
    
    const md = blockContentToMarkdown(block);
    if (md) {
      result.push(indent + md);
    }
    
    // Find children
    const children = sortedBlocks.filter(b => b.parentId === block.id);
    children.forEach(child => {
      result.push(...processBlock(child, depth + 1));
    });
    
    return result;
  }
  
  rootBlocks.forEach(block => {
    lines.push(...processBlock(block));
    lines.push(''); // Empty line between blocks
  });
  
  return lines.join('\n').trim();
}

// ============================================
// MARKDOWN TO BLOCKS CONVERSION
// ============================================

/**
 * Convert markdown content to blocks
 */
export function markdownToBlocks(markdown: string, pageId: string): BlockData[] {
  const blocks: BlockData[] = [];
  const lines = markdown.split('\n');
  let order = 0;
  let inCodeBlock = false;
  let codeContent: string[] = [];
  let codeLanguage = '';
  let codeBlockStart = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Handle code blocks
    if (line.startsWith('```')) {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLanguage = line.slice(3).trim();
        codeContent = [];
        codeBlockStart = i;
        continue;
      } else {
        inCodeBlock = false;
        blocks.push({
          id: generateId(),
          type: 'code',
          content: JSON.stringify({ code: codeContent.join('\n') }),
          properties: { language: codeLanguage },
          order: order++,
        });
        continue;
      }
    }
    
    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }
    
    // Skip empty lines
    if (!line.trim()) continue;
    
    // Parse different block types
    const block = parseMarkdownLine(line, pageId, order);
    if (block) {
      blocks.push(block);
      order++;
    }
  }

  return blocks;
}

/**
 * Parse a single markdown line to a block
 */
function parseMarkdownLine(line: string, pageId: string, order: number): BlockData | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Heading 1
  if (trimmed.startsWith('# ')) {
    return {
      id: generateId(),
      type: 'heading1',
      content: JSON.stringify({ text: trimmed.slice(2) }),
      properties: {},
      order,
    };
  }

  // Heading 2
  if (trimmed.startsWith('## ')) {
    return {
      id: generateId(),
      type: 'heading2',
      content: JSON.stringify({ text: trimmed.slice(3) }),
      properties: {},
      order,
    };
  }

  // Heading 3
  if (trimmed.startsWith('### ')) {
    return {
      id: generateId(),
      type: 'heading3',
      content: JSON.stringify({ text: trimmed.slice(4) }),
      properties: {},
      order,
    };
  }

  // Divider
  if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
    return {
      id: generateId(),
      type: 'divider',
      content: '',
      properties: {},
      order,
    };
  }

  // To-do list
  const todoMatch = trimmed.match(/^- \[([ xX])\] (.+)/);
  if (todoMatch) {
    return {
      id: generateId(),
      type: 'todoList',
      content: JSON.stringify({ text: todoMatch[2] }),
      properties: { checked: todoMatch[1].toLowerCase() === 'x' },
      order,
    };
  }

  // Bullet list
  if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
    return {
      id: generateId(),
      type: 'bulletList',
      content: JSON.stringify({ text: trimmed.slice(2) }),
      properties: {},
      order,
    };
  }

  // Numbered list
  const numberedMatch = trimmed.match(/^(\d+)\. (.+)/);
  if (numberedMatch) {
    return {
      id: generateId(),
      type: 'numberedList',
      content: JSON.stringify({ text: numberedMatch[2] }),
      properties: { number: parseInt(numberedMatch[1]) },
      order,
    };
  }

  // Quote
  if (trimmed.startsWith('> ')) {
    const quoteContent = trimmed.slice(2);
    // Check for callout format: > 💡 text
    const calloutMatch = quoteContent.match(/^([💡⚠️❗✅❌🔥📝📌🎯🚀💬📢ℹ️])\s*(.+)/);
    if (calloutMatch) {
      return {
        id: generateId(),
        type: 'callout',
        content: JSON.stringify({ text: calloutMatch[2] }),
        properties: { emoji: calloutMatch[1] },
        order,
      };
    }
    return {
      id: generateId(),
      type: 'quote',
      content: JSON.stringify({ text: quoteContent }),
      properties: {},
      order,
    };
  }

  // Image
  const imageMatch = trimmed.match(/!\[([^\]]*)\]\(([^)]+)\)/);
  if (imageMatch) {
    return {
      id: generateId(),
      type: 'image',
      content: '',
      properties: { alt: imageMatch[1], url: imageMatch[2] },
      order,
    };
  }

  // Wiki-style link (Obsidian: [[Page Title]] or [[Page Title|id]])
  const wikiLinkMatch = trimmed.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
  if (wikiLinkMatch && trimmed.startsWith('[[')) {
    return {
      id: generateId(),
      type: 'pageEmbed',
      content: '',
      properties: { pageTitle: wikiLinkMatch[1], pageId: wikiLinkMatch[2] || '' },
      order,
    };
  }

  // Regular link
  const linkMatch = trimmed.match(/\[([^\]]+)\]\(([^)]+)\)/);
  if (linkMatch) {
    return {
      id: generateId(),
      type: 'bookmark',
      content: '',
      properties: { title: linkMatch[1], url: linkMatch[2] },
      order,
    };
  }

  // Database embed
  const dbMatch = trimmed.match(/\{\{database:([^}]+)\}\}/);
  if (dbMatch) {
    return {
      id: generateId(),
      type: 'database',
      content: '',
      properties: { databaseId: dbMatch[1] },
      order,
    };
  }

  // Default to paragraph
  return {
    id: generateId(),
    type: 'paragraph',
    content: JSON.stringify({ text: trimmed }),
    properties: {},
    order,
  };
}

/**
 * Generate a unique ID for blocks
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================
// FILE OPERATIONS
// ============================================

/**
 * Get the file path for a page
 */
export function getPageFilePath(pageId: string, title: string): string {
  const sanitizedTitle = title
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 100) || 'untitled';
  return path.join(PAGES_DIR, `${sanitizedTitle}-${pageId.slice(0, 8)}.md`);
}

/**
 * Save a page as a markdown file
 */
export async function savePageAsMarkdown(pageId: string): Promise<string | null> {
  try {
    ensurePagesDir();
    
    // Fetch page and blocks
    const page = await db.page.findUnique({
      where: { id: pageId },
      include: {
        blocks: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' },
        },
        tags: {
          include: { tag: true },
        },
      },
    });
    
    if (!page) {
      console.error(`Page ${pageId} not found`);
      return null;
    }
    
    // Convert blocks to BlockData format
    const blockData: BlockData[] = page.blocks.map(block => ({
      id: block.id,
      type: block.type,
      content: block.content,
      properties: JSON.parse(block.properties || '{}'),
      order: block.order,
      parentId: block.parentId,
    }));
    
    // Generate markdown content
    const markdownContent = blocksToMarkdown(blockData);
    
    // Prepare frontmatter
    const frontmatter: MarkdownFrontmatter = {
      id: page.id,
      title: page.title,
      icon: page.icon || undefined,
      coverImage: page.coverImage || undefined,
      parentId: page.parentId || undefined,
      workspaceId: page.workspaceId,
      isArchived: page.isArchived || undefined,
      isFavorite: page.isFavorite || undefined,
      tags: page.tags.map(pt => pt.tag.name),
      createdAt: page.createdAt.toISOString(),
      updatedAt: page.updatedAt.toISOString(),
    };
    
    // Combine frontmatter and content
    const fullContent = `${generateFrontmatter(frontmatter)}\n\n${markdownContent}`;
    
    // Write to file
    const filePath = getPageFilePath(pageId, page.title);
    fs.writeFileSync(filePath, fullContent, 'utf-8');
    
    return filePath;
  } catch (error) {
    console.error('Error saving page as markdown:', error);
    return null;
  }
}

/**
 * Read a markdown file and return parsed content
 */
export function readMarkdownFile(filePath: string): ParsedMarkdown | null {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    
    const content = fs.readFileSync(filePath, 'utf-8');
    return parseFrontmatter(content);
  } catch (error) {
    console.error('Error reading markdown file:', error);
    return null;
  }
}

/**
 * Import a markdown file as a page
 */
export async function importMarkdownFile(
  filePath: string,
  workspaceId: string,
  userId: string,
  parentId?: string
): Promise<string | null> {
  try {
    const parsed = readMarkdownFile(filePath);
    if (!parsed) {
      console.error('Failed to parse markdown file');
      return null;
    }
    
    const { frontmatter, content } = parsed;
    
    // Create page
    const page = await db.page.create({
      data: {
        id: frontmatter.id || undefined,
        title: frontmatter.title || path.basename(filePath, '.md'),
        icon: frontmatter.icon,
        coverImage: frontmatter.coverImage,
        workspaceId: frontmatter.workspaceId || workspaceId,
        creatorId: userId,
        parentId: parentId || frontmatter.parentId,
        isArchived: frontmatter.isArchived,
        isFavorite: frontmatter.isFavorite,
      },
    });
    
    // Convert markdown to blocks and create them
    const blocks = markdownToBlocks(content, page.id);
    
    for (const block of blocks) {
      await db.block.create({
        data: {
          id: block.id,
          pageId: page.id,
          type: block.type,
          content: block.content,
          properties: JSON.stringify(block.properties),
          order: block.order,
          parentId: block.parentId,
        },
      });
    }
    
    // Handle tags if present
    if (frontmatter.tags && frontmatter.tags.length > 0) {
      for (const tagName of frontmatter.tags) {
        // Find or create tag
        let tag = await db.tag.findFirst({
          where: { workspaceId: page.workspaceId, name: tagName },
        });
        
        if (!tag) {
          tag = await db.tag.create({
            data: {
              name: tagName,
              workspaceId: page.workspaceId,
            },
          });
        }
        
        // Link tag to page
        await db.pageTag.create({
          data: {
            pageId: page.id,
            tagId: tag.id,
          },
        });
      }
    }
    
    return page.id;
  } catch (error) {
    console.error('Error importing markdown file:', error);
    return null;
  }
}

/**
 * Get all markdown files in the pages directory
 */
export function listMarkdownFiles(): string[] {
  try {
    ensurePagesDir();
    
    const files = fs.readdirSync(PAGES_DIR);
    return files
      .filter(file => file.endsWith('.md'))
      .map(file => path.join(PAGES_DIR, file));
  } catch (error) {
    console.error('Error listing markdown files:', error);
    return [];
  }
}

/**
 * Sync all pages to markdown files
 */
export async function syncAllPagesToMarkdown(workspaceId: string): Promise<{ success: number; failed: number }> {
  try {
    const pages = await db.page.findMany({
      where: { workspaceId, isArchived: false },
      select: { id: true },
    });
    
    let success = 0;
    let failed = 0;
    
    for (const page of pages) {
      const result = await savePageAsMarkdown(page.id);
      if (result) {
        success++;
      } else {
        failed++;
      }
    }
    
    return { success, failed };
  } catch (error) {
    console.error('Error syncing pages to markdown:', error);
    return { success: 0, failed: 0 };
  }
}

/**
 * Watch markdown files for changes (returns cleanup function)
 */
export function watchMarkdownFiles(
  onChange: (filePath: string) => void
): () => void {
  ensurePagesDir();
  
  const watcher = fs.watch(PAGES_DIR, (eventType, filename) => {
    if (filename && filename.endsWith('.md')) {
      const filePath = path.join(PAGES_DIR, filename);
      onChange(filePath);
    }
  });
  
  return () => watcher.close();
}
