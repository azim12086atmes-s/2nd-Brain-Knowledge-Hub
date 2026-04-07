import { NextRequest, NextResponse } from 'next/server';
import {
  savePageAsMarkdown,
  importMarkdownFile,
  listMarkdownFiles,
  syncAllPagesToMarkdown,
  readMarkdownFile,
  ensurePagesDir,
} from '@/lib/markdown';
import { db } from '@/lib/db';
import fs from 'fs';
import path from 'path';

const PAGES_DIR = path.join(process.cwd(), 'pages');

// GET - List all markdown files or get specific file content
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const pageId = searchParams.get('pageId');
    const filePath = searchParams.get('filePath');

    // Export a specific page to markdown
    if (action === 'export' && pageId) {
      const result = await savePageAsMarkdown(pageId);
      if (result) {
        return NextResponse.json({
          success: true,
          filePath: result,
          message: `Page exported to ${result}`,
        });
      }
      return NextResponse.json(
        { success: false, error: 'Failed to export page' },
        { status: 500 }
      );
    }

    // Get content of a specific markdown file
    if (action === 'read' && filePath) {
      const content = readMarkdownFile(filePath);
      if (content) {
        return NextResponse.json({
          success: true,
          ...content,
        });
      }
      return NextResponse.json(
        { success: false, error: 'Failed to read file' },
        { status: 500 }
      );
    }

    // Sync all pages to markdown
    if (action === 'sync-all') {
      const workspaceId = searchParams.get('workspaceId');
      if (!workspaceId) {
        return NextResponse.json(
          { success: false, error: 'workspaceId required' },
          { status: 400 }
        );
      }
      const result = await syncAllPagesToMarkdown(workspaceId);
      return NextResponse.json({
        success: true,
        ...result,
        message: `Synced ${result.success} pages, ${result.failed} failed`,
      });
    }

    // Default: list all markdown files
    const files = listMarkdownFiles();
    const filesWithMeta = files.map(file => {
      const parsed = readMarkdownFile(file);
      return {
        path: file,
        name: path.basename(file),
        title: parsed?.frontmatter?.title || 'Untitled',
        id: parsed?.frontmatter?.id || null,
        updatedAt: parsed?.frontmatter?.updatedAt || null,
      };
    });

    return NextResponse.json({
      success: true,
      files: filesWithMeta,
      pagesDir: PAGES_DIR,
    });
  } catch (error) {
    console.error('Markdown API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Import markdown file or create new markdown file
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, filePath, workspaceId, userId, parentId, content, title } = body;

    // Import an existing markdown file
    if (action === 'import' && filePath && workspaceId && userId) {
      const pageId = await importMarkdownFile(filePath, workspaceId, userId, parentId);
      if (pageId) {
        return NextResponse.json({
          success: true,
          pageId,
          message: 'Markdown file imported successfully',
        });
      }
      return NextResponse.json(
        { success: false, error: 'Failed to import markdown file' },
        { status: 500 }
      );
    }

    // Create a new markdown file
    if (action === 'create' && title && workspaceId) {
      ensurePagesDir();

      const pageId = `new-${Date.now()}`;
      const fileName = `${title.replace(/[^a-zA-Z0-9\u4e00-\u9fff\s-]/g, '').replace(/\s+/g, '-')}.md`;
      const fullPath = path.join(PAGES_DIR, fileName);

      const frontmatter = `---
id: ${pageId}
title: "${title}"
workspaceId: ${workspaceId}
createdAt: ${new Date().toISOString()}
---

# ${title}

Start writing here...
`;

      fs.writeFileSync(fullPath, frontmatter, 'utf-8');

      return NextResponse.json({
        success: true,
        filePath: fullPath,
        message: 'Markdown file created',
      });
    }

    // Create from content
    if (action === 'create-from-content' && content && title && workspaceId && userId) {
      ensurePagesDir();

      // Create the page first
      const page = await db.page.create({
        data: {
          title,
          workspaceId,
          creatorId: userId,
          parentId: parentId || null,
        },
      });

      // Then export it to markdown
      const result = await savePageAsMarkdown(page.id);

      return NextResponse.json({
        success: true,
        pageId: page.id,
        filePath: result,
        message: 'Page created and exported to markdown',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action or missing parameters' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Markdown API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update markdown file content
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { filePath, content, pageId } = body;

    if (pageId && !filePath) {
      // Re-export page to markdown
      const result = await savePageAsMarkdown(pageId);
      if (result) {
        return NextResponse.json({
          success: true,
          filePath: result,
          message: 'Page re-exported to markdown',
        });
      }
      return NextResponse.json(
        { success: false, error: 'Failed to export page' },
        { status: 500 }
      );
    }

    if (filePath && content !== undefined) {
      // Update file content directly
      fs.writeFileSync(filePath, content, 'utf-8');
      return NextResponse.json({
        success: true,
        message: 'File updated',
      });
    }

    return NextResponse.json(
      { success: false, error: 'Missing filePath or pageId' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Markdown API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a markdown file
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get('filePath');

    if (!filePath) {
      return NextResponse.json(
        { success: false, error: 'filePath required' },
        { status: 400 }
      );
    }

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return NextResponse.json({
        success: true,
        message: 'File deleted',
      });
    }

    return NextResponse.json(
      { success: false, error: 'File not found' },
      { status: 404 }
    );
  } catch (error) {
    console.error('Markdown API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
