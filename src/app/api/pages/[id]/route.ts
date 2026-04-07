import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { syncPageEdges } from '@/lib/graphSync';

// GET /api/pages/[id] - Get a single page with all its content
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const page = await db.page.findUnique({
      where: { id },
      include: {
        children: {
          where: { isArchived: false },
          orderBy: { order: 'asc' as const },
        },
        blocks: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' as const },
        },
        databases: {
          include: {
            views: true,
            entries: {
              orderBy: { order: 'asc' as const },
            },
          },
        },
        parent: true,
      },
    });

    if (!page) {
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    return NextResponse.json({ page });
  } catch (error) {
    console.error('Error fetching page:', error);
    return NextResponse.json({ error: 'Failed to fetch page' }, { status: 500 });
  }
}

// PUT /api/pages/[id] - Update a page
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      title,
      icon,
      coverImage,
      parentId,
      isArchived,
      isLocked,
      isFavorite,
      isPublished,
      order,
      headerBackground,
    } = body;

    // Get current page for graph sync
    const currentPage = await db.page.findUnique({
      where: { id },
      select: { workspaceId: true, parentId: true },
    });

    const updateData: Prisma.PageUpdateInput = {};
    if (title !== undefined) updateData.title = title;
    if (icon !== undefined) updateData.icon = icon;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (headerBackground !== undefined) updateData.headerBackground = headerBackground;
    if (parentId !== undefined) updateData.parent = parentId ? { connect: { id: parentId } } : { disconnect: true };
    if (isArchived !== undefined) updateData.isArchived = isArchived;
    if (isLocked !== undefined) updateData.isLocked = isLocked;
    if (isFavorite !== undefined) updateData.isFavorite = isFavorite;
    if (isPublished !== undefined) updateData.isPublished = isPublished;
    if (order !== undefined) updateData.order = order;

    const page = await db.page.update({
      where: { id },
      data: updateData,
      include: {
        children: true,
        blocks: {
          where: { isDeleted: false },
          orderBy: { order: 'asc' as const },
        },
        databases: true,
      },
    });

    // Sync graph if parentId changed
    if (parentId !== undefined && currentPage) {
      await syncPageEdges(id, 'update', {
        workspaceId: currentPage.workspaceId,
        parentId,
        title,
      });
    }

    return NextResponse.json({ page });
  } catch (error) {
    console.error('Error updating page:', error);
    return NextResponse.json({ error: 'Failed to update page' }, { status: 500 });
  }
}

// DELETE /api/pages/[id] - Delete a page (archive it)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Archive the page instead of hard delete
    const page = await db.page.update({
      where: { id },
      data: { isArchived: true },
    });

    // Sync graph - remove all edges for this page
    await syncPageEdges(id, 'delete');

    return NextResponse.json({ page, message: 'Page archived successfully' });
  } catch (error) {
    console.error('Error deleting page:', error);
    return NextResponse.json({ error: 'Failed to delete page' }, { status: 500 });
  }
}
