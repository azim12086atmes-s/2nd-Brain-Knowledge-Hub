import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/knowledge-graph - Get knowledge graph data for workspace
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
      return NextResponse.json({ error: 'workspaceId is required' }, { status: 400 });
    }

    // Fetch all pages in workspace
    const pages = await db.page.findMany({
      where: {
        workspaceId,
        isArchived: false,
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
        blocks: {
          where: { isDeleted: false },
          select: { id: true, type: true },
        },
      },
    });

    // Fetch all tags in workspace
    const tags = await db.tag.findMany({
      where: { workspaceId },
    });

    // Build nodes
    const nodes: Array<{
      id: string;
      type: 'page' | 'block' | 'tag' | 'database';
      label: string;
      icon?: string;
      color?: string;
    }> = [];

    const edges: Array<{
      id: string;
      source: string;
      target: string;
      type: 'parent' | 'link' | 'tag' | 'relation';
    }> = [];

    // Add page nodes
    pages.forEach((page) => {
      nodes.push({
        id: page.id,
        type: 'page',
        label: page.title || 'Untitled',
        icon: page.icon || undefined,
        color: '#3b82f6', // Blue for pages
      });

      // Add parent-child edges
      if (page.parentId) {
        edges.push({
          id: `parent-${page.id}`,
          source: page.parentId,
          target: page.id,
          type: 'parent',
        });
      }

      // Add tag edges
      page.tags.forEach((pageTag) => {
        edges.push({
          id: `tag-${page.id}-${pageTag.tagId}`,
          source: page.id,
          target: pageTag.tagId,
          type: 'tag',
        });
      });
    });

    // Add tag nodes
    tags.forEach((tag) => {
      nodes.push({
        id: tag.id,
        type: 'tag',
        label: tag.name,
        icon: tag.symbol || undefined,
        color: tag.color || '#f59e0b', // Amber for tags
      });
    });

    // Get databases
    const databases = await db.database.findMany({
      where: {
        page: { workspaceId },
      },
    });

    // Add database nodes
    databases.forEach((db) => {
      nodes.push({
        id: db.id,
        type: 'database',
        label: db.name,
        color: '#8b5cf6', // Purple for databases
      });

      // Connect database to its page
      edges.push({
        id: `db-page-${db.id}`,
        source: db.pageId,
        target: db.id,
        type: 'relation',
      });
    });

    return NextResponse.json({
      nodes,
      edges,
    });
  } catch (error) {
    console.error('Error fetching knowledge graph:', error);
    return NextResponse.json({ error: 'Failed to fetch knowledge graph' }, { status: 500 });
  }
}
