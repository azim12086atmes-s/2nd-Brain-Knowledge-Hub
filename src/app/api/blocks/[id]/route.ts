import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { syncBlockEdges } from '@/lib/graphSync';

// GET /api/blocks/[id] - Get a single block
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const block = await db.block.findUnique({
      where: { id },
      include: {
        children: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' as const },
        },
      },
    });

    if (!block) {
      return NextResponse.json({ error: 'Block not found' }, { status: 404 });
    }

    return NextResponse.json({ block });
  } catch (error) {
    console.error('Error fetching block:', error);
    return NextResponse.json({ error: 'Failed to fetch block' }, { status: 500 });
  }
}

// PUT /api/blocks/[id] - Update a block
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { type, content, properties, parentId, order, isDeleted } = body;

    // Get current block for graph sync
    const currentBlock = await db.block.findUnique({
      where: { id },
      include: {
        page: {
          select: { workspaceId: true },
        },
      },
    });

    const updateData: Record<string, unknown> = {};
    if (type !== undefined) updateData.type = type;
    if (content !== undefined) updateData.content = JSON.stringify(content);
    if (properties !== undefined) updateData.properties = JSON.stringify(properties);
    if (parentId !== undefined) updateData.parentId = parentId;
    if (order !== undefined) updateData.order = order;
    if (isDeleted !== undefined) updateData.isDeleted = isDeleted;

    const block = await db.block.update({
      where: { id },
      data: updateData,
    });

    // Update the page's updatedAt timestamp
    await db.page.update({
      where: { id: block.pageId },
      data: { updatedAt: new Date() },
    });

    // Sync graph - handle pageEmbed and wiki links
    if (currentBlock) {
      await syncBlockEdges(id, 'update', {
        pageId: block.pageId,
        workspaceId: currentBlock.page.workspaceId,
        type: type ?? block.type,
        content: content ?? block.content,
      });
    }

    return NextResponse.json({ block });
  } catch (error) {
    console.error('Error updating block:', error);
    return NextResponse.json({ error: 'Failed to update block' }, { status: 500 });
  }
}

// DELETE /api/blocks/[id] - Delete a block (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Soft delete the block
    const block = await db.block.update({
      where: { id },
      data: { isDeleted: true },
    });

    // Update the page's updatedAt timestamp
    await db.page.update({
      where: { id: block.pageId },
      data: { updatedAt: new Date() },
    });

    // Sync graph - remove all edges from this block
    await syncBlockEdges(id, 'delete');

    return NextResponse.json({ block, message: 'Block deleted successfully' });
  } catch (error) {
    console.error('Error deleting block:', error);
    return NextResponse.json({ error: 'Failed to delete block' }, { status: 500 });
  }
}
