import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get all pages in a category
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: categoryId } = await params;

    const categoryPages = await db.categoryPage.findMany({
      where: { categoryId },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            icon: true,
            type: true,
          },
        },
      },
      orderBy: { addedAt: 'desc' },
    });

    return NextResponse.json({
      data: categoryPages.map((cp) => ({
        ...cp.page,
        addedAt: cp.addedAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching category pages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category pages' },
      { status: 500 }
    );
  }
}

// POST - Add pages to a category
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: categoryId } = await params;
    const body = await request.json();
    const { pageIds } = body;

    if (!pageIds || !Array.isArray(pageIds) || pageIds.length === 0) {
      return NextResponse.json(
        { error: 'pageIds array is required' },
        { status: 400 }
      );
    }

    // Verify category exists
    const category = await db.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Check existing relations to avoid duplicates (SQLite doesn't support skipDuplicates)
    const existingRelations = await db.categoryPage.findMany({
      where: {
        categoryId,
        pageId: { in: pageIds },
      },
      select: { pageId: true },
    });
    const existingPageIds = new Set(existingRelations.map((r) => r.pageId));
    const newPageIds = pageIds.filter((id: string) => !existingPageIds.has(id));

    // Add only new pages to category
    if (newPageIds.length > 0) {
      await db.categoryPage.createMany({
        data: newPageIds.map((pageId: string) => ({
          categoryId,
          pageId,
        })),
      });
    }

    // Fetch updated category
    const updatedCategory = await db.category.findUnique({
      where: { id: categoryId },
      include: {
        pages: {
          include: {
            page: {
              select: {
                id: true,
                title: true,
                icon: true,
                type: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        ...updatedCategory!,
        pageIds: updatedCategory!.pages.map((cp) => cp.pageId),
        pages: updatedCategory!.pages.map((cp) => cp.page),
        addedCount: newPageIds.length,
      },
    });
  } catch (error) {
    console.error('Error adding pages to category:', error);
    return NextResponse.json(
      { error: 'Failed to add pages to category' },
      { status: 500 }
    );
  }
}

// PUT - Replace all pages in a category (for editing mode)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: categoryId } = await params;
    const body = await request.json();
    const { pageIds } = body;

    if (!Array.isArray(pageIds)) {
      return NextResponse.json(
        { error: 'pageIds array is required (can be empty to clear all)' },
        { status: 400 }
      );
    }

    // Verify category exists
    const category = await db.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Use a transaction to ensure atomicity
    await db.$transaction(async (tx) => {
      // Delete all existing page relations
      await tx.categoryPage.deleteMany({
        where: { categoryId },
      });

      // Create new relations (only if pageIds is not empty)
      if (pageIds.length > 0) {
        await tx.categoryPage.createMany({
          data: pageIds.map((pageId: string) => ({
            categoryId,
            pageId,
          })),
        });
      }
    });

    // Fetch updated category
    const updatedCategory = await db.category.findUnique({
      where: { id: categoryId },
      include: {
        pages: {
          include: {
            page: {
              select: {
                id: true,
                title: true,
                icon: true,
                type: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        ...updatedCategory!,
        pageIds: updatedCategory!.pages.map((cp) => cp.pageId),
        pages: updatedCategory!.pages.map((cp) => cp.page),
      },
    });
  } catch (error) {
    console.error('Error replacing category pages:', error);
    return NextResponse.json(
      { error: 'Failed to replace category pages' },
      { status: 500 }
    );
  }
}

// DELETE - Remove pages from a category
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: categoryId } = await params;
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get('pageId');

    if (!pageId) {
      return NextResponse.json(
        { error: 'pageId query parameter is required' },
        { status: 400 }
      );
    }

    await db.categoryPage.delete({
      where: {
        categoryId_pageId: {
          categoryId,
          pageId,
        },
      },
    });

    // Fetch updated category
    const updatedCategory = await db.category.findUnique({
      where: { id: categoryId },
      include: {
        pages: {
          include: {
            page: {
              select: {
                id: true,
                title: true,
                icon: true,
                type: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        ...updatedCategory!,
        pageIds: updatedCategory!.pages.map((cp) => cp.pageId),
        pages: updatedCategory!.pages.map((cp) => cp.page),
      },
    });
  } catch (error) {
    console.error('Error removing page from category:', error);
    return NextResponse.json(
      { error: 'Failed to remove page from category' },
      { status: 500 }
    );
  }
}
