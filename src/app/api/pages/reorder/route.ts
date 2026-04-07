import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

// POST /api/pages/reorder - Reorder pages (batch update)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      pageId, 
      newParentId, 
      newOrder,
      workspaceId,
    } = body;

    if (!pageId || !workspaceId) {
      return NextResponse.json(
        { error: 'pageId and workspaceId are required' },
        { status: 400 }
      );
    }

    // Get the page being moved
    const movingPage = await db.page.findUnique({
      where: { id: pageId },
      select: { id: true, parentId: true, order: true, workspaceId: true },
    });

    if (!movingPage) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    // Determine the target parent (null for root, or a specific parent)
    const targetParentId = newParentId === 'null' ? null : (newParentId || null);

    // Get all siblings at the target location
    const siblings = await db.page.findMany({
      where: {
        workspaceId,
        parentId: targetParentId,
        isArchived: false,
        id: { not: pageId }, // Exclude the moving page
      },
      orderBy: { order: 'asc' },
      select: { id: true, order: true },
    });

    // Calculate the new order position
    const targetOrder = newOrder !== undefined ? newOrder : siblings.length;

    // Use a transaction to update all affected pages
    await db.$transaction(async (tx) => {
      // Step 1: Update the moving page's parent and order
      await tx.page.update({
        where: { id: pageId },
        data: {
          parentId: targetParentId,
          order: targetOrder,
        },
      });

      // Step 2: Reorder siblings to make room
      // Shift orders for pages at or after the target position
      for (let i = 0; i < siblings.length; i++) {
        const sibling = siblings[i];
        const newSiblingOrder = i >= targetOrder ? i + 1 : i;
        
        if (sibling.order !== newSiblingOrder) {
          await tx.page.update({
            where: { id: sibling.id },
            data: { order: newSiblingOrder },
          });
        }
      }
    });

    // Fetch the updated page with relations
    const updatedPage = await db.page.findUnique({
      where: { id: pageId },
      include: {
        children: {
          where: { isArchived: false },
          orderBy: { order: 'asc' },
        },
        blocks: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' },
        },
      },
    });

    return NextResponse.json({ 
      page: updatedPage,
      message: 'Page reordered successfully' 
    });
  } catch (error) {
    console.error('Error reordering pages:', error);
    return NextResponse.json(
      { error: 'Failed to reorder pages' },
      { status: 500 }
    );
  }
}

// PUT /api/pages/reorder - Batch reorder multiple pages
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { orders, workspaceId } = body;

    if (!orders || !Array.isArray(orders) || !workspaceId) {
      return NextResponse.json(
        { error: 'orders array and workspaceId are required' },
        { status: 400 }
      );
    }

    // orders should be an array of { id, order, parentId? }
    // This is for full tree reordering after drag-drop

    await db.$transaction(async (tx) => {
      for (const item of orders) {
        const updateData: Prisma.PageUpdateInput = {
          order: item.order,
        };
        
        if (item.parentId !== undefined) {
          updateData.parent = item.parentId 
            ? { connect: { id: item.parentId } } 
            : { disconnect: true };
        }

        await tx.page.update({
          where: { id: item.id },
          data: updateData,
        });
      }
    });

    return NextResponse.json({ 
      success: true,
      message: 'Pages reordered successfully' 
    });
  } catch (error) {
    console.error('Error batch reordering pages:', error);
    return NextResponse.json(
      { error: 'Failed to batch reorder pages' },
      { status: 500 }
    );
  }
}
