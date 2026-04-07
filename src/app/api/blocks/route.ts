import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { syncBlockEdges } from '@/lib/graphSync';

// GET /api/blocks - Get blocks for a page
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get('pageId');

    if (!pageId) {
      return NextResponse.json({ error: 'pageId is required' }, { status: 400 });
    }

    const blocks = await db.block.findMany({
      where: {
        pageId,
        isDeleted: false,
      },
      orderBy: { order: 'asc' as const },
    });

    return NextResponse.json({ blocks });
  } catch (error) {
    console.error('Error fetching blocks:', error);
    return NextResponse.json({ error: 'Failed to fetch blocks' }, { status: 500 });
  }
}

// POST /api/blocks - Create a new block
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      pageId,
      type = 'paragraph',
      content = { text: '' },
      properties = {},
      parentId = null,
      order,
    } = body;

    if (!pageId) {
      return NextResponse.json({ error: 'pageId is required' }, { status: 400 });
    }

    // If order not specified, get the max order for the page
    let blockOrder = order;
    if (blockOrder === undefined) {
      const existingBlocks = await db.block.findMany({
        where: { pageId, isDeleted: false, parentId },
        select: { order: true },
      });
      blockOrder = existingBlocks.length > 0 ? Math.max(...existingBlocks.map(b => b.order)) + 1 : 0;
    }

    const block = await db.block.create({
      data: {
        pageId,
        type,
        content: JSON.stringify(content),
        properties: JSON.stringify(properties),
        parentId,
        order: blockOrder,
      },
    });

    // Update the page's updatedAt timestamp
    await db.page.update({
      where: { id: pageId },
      data: { updatedAt: new Date() },
    });

    // Get workspaceId for graph sync
    const page = await db.page.findUnique({
      where: { id: pageId },
      select: { workspaceId: true },
    });

    // Sync graph - handle pageEmbed and wiki links
    if (page) {
      await syncBlockEdges(block.id, 'create', {
        pageId,
        workspaceId: page.workspaceId,
        type,
        content,
      });
    }

    return NextResponse.json({ block }, { status: 201 });
  } catch (error) {
    console.error('Error creating block:', error);
    return NextResponse.json({ error: 'Failed to create block' }, { status: 500 });
  }
}
