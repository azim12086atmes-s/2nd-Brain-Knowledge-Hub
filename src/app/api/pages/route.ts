import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { syncPageEdges } from '@/lib/graphSync';

// GET /api/pages - Get all pages for a workspace
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const parentId = searchParams.get('parentId');
    const includeChildren = searchParams.get('includeChildren') === 'true';

    if (!workspaceId) {
      return NextResponse.json({ error: 'workspaceId is required' }, { status: 400 });
    }

    const where: Prisma.PageWhereInput = {
      workspaceId,
      isArchived: false,
    };

    if (parentId === 'null') {
      where.parentId = null;
    } else if (parentId) {
      where.parentId = parentId;
    }

    const pages = await db.page.findMany({
      where,
      include: {
        children: includeChildren
          ? {
              include: {
                children: true,
              },
            }
          : false,
        blocks: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' as const },
        },
        databases: true,
      },
      orderBy: { order: 'asc' as const },
    });

    return NextResponse.json({ pages });
  } catch (error) {
    console.error('Error fetching pages:', error);
    return NextResponse.json({ error: 'Failed to fetch pages' }, { status: 500 });
  }
}

// POST /api/pages - Create a new page
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title = 'Untitled',
      icon = null,
      coverImage = null,
      parentId = null,
      workspaceId,
      creatorId,
      type = 'page', // page, folder, database, tag
    } = body;

    if (!workspaceId || !creatorId) {
      return NextResponse.json({ error: 'workspaceId and creatorId are required' }, { status: 400 });
    }

    // Get the max order for siblings
    const siblings = await db.page.findMany({
      where: {
        workspaceId,
        parentId,
        isArchived: false,
      },
      select: { order: true },
    });
    const maxOrder = siblings.length > 0 ? Math.max(...siblings.map(s => s.order)) : -1;

    const page = await db.page.create({
      data: {
        title,
        icon,
        coverImage,
        parentId,
        workspaceId,
        creatorId,
        type,
        order: maxOrder + 1,
      },
      include: {
        children: true,
        blocks: true,
        databases: true,
      },
    });

    // Create an initial empty paragraph block
    await db.block.create({
      data: {
        pageId: page.id,
        type: 'paragraph',
        content: JSON.stringify({ text: '' }),
        properties: JSON.stringify({}),
        order: 0,
      },
    });

    // Sync graph - add parent edge if applicable
    await syncPageEdges(page.id, 'create', {
      workspaceId,
      parentId,
      title,
    });

    return NextResponse.json({ page }, { status: 201 });
  } catch (error) {
    console.error('Error creating page:', error);
    return NextResponse.json({ error: 'Failed to create page' }, { status: 500 });
  }
}
