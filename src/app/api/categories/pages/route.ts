import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST - Add a page to a category (or multiple pages)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { categoryId, pageId, pageIds } = body;

    if (!categoryId) {
      return NextResponse.json(
        { error: 'categoryId is required' },
        { status: 400 }
      );
    }

    // Support both single pageId and multiple pageIds
    const pagesToAdd = pageIds || (pageId ? [pageId] : []);
    
    if (pagesToAdd.length === 0) {
      return NextResponse.json(
        { error: 'pageId or pageIds is required' },
        { status: 400 }
      );
    }

    // Check if category exists
    const category = await db.category.findUnique({
      where: { id: categoryId },
      include: { pages: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Filter out pages that are already in the category
    const existingPageIds = new Set(category.pages.map((cp) => cp.pageId));
    const newPageIds = pagesToAdd.filter((id: string) => !existingPageIds.has(id));

    if (newPageIds.length === 0) {
      return NextResponse.json({
        data: {
          added: 0,
          skipped: pagesToAdd.length,
          message: 'All pages are already in this category',
        }
      });
    }

    // Verify pages exist
    const pages = await db.page.findMany({
      where: { id: { in: newPageIds } },
      select: { id: true },
    });

    const validPageIds = pages.map((p) => p.id);
    const invalidPageIds = newPageIds.filter((id: string) => !validPageIds.includes(id));

    if (validPageIds.length === 0) {
      return NextResponse.json(
        { error: 'No valid pages found' },
        { status: 400 }
      );
    }

    // Add pages to category (duplicates already filtered out above)
    await db.categoryPage.createMany({
      data: validPageIds.map((pageId) => ({
        categoryId,
        pageId,
      })),
    });

    return NextResponse.json({
      data: {
        added: validPageIds.length,
        skipped: pagesToAdd.length - validPageIds.length,
        invalidPageIds,
      }
    });
  } catch (error) {
    console.error('Error adding pages to category:', error);
    return NextResponse.json(
      { error: 'Failed to add pages to category' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a page from a category (or multiple pages)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');
    const pageId = searchParams.get('pageId');
    const pageIdsParam = searchParams.get('pageIds');

    if (!categoryId) {
      return NextResponse.json(
        { error: 'categoryId is required' },
        { status: 400 }
      );
    }

    // Support both single pageId and multiple pageIds
    const pagesToRemove = pageIdsParam 
      ? pageIdsParam.split(',').filter(Boolean)
      : (pageId ? [pageId] : []);

    if (pagesToRemove.length === 0) {
      return NextResponse.json(
        { error: 'pageId or pageIds is required' },
        { status: 400 }
      );
    }

    // Remove pages from category
    const result = await db.categoryPage.deleteMany({
      where: {
        categoryId,
        pageId: { in: pagesToRemove },
      },
    });

    return NextResponse.json({
      data: {
        removed: result.count,
      }
    });
  } catch (error) {
    console.error('Error removing pages from category:', error);
    return NextResponse.json(
      { error: 'Failed to remove pages from category' },
      { status: 500 }
    );
  }
}

// GET - Get all pages in a category
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');

    if (!categoryId) {
      return NextResponse.json(
        { error: 'categoryId is required' },
        { status: 400 }
      );
    }

    const categoryPages = await db.categoryPage.findMany({
      where: { categoryId },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            icon: true,
            type: true,
            isArchived: true,
            parentId: true,
          }
        }
      },
      orderBy: { addedAt: 'desc' },
    });

    return NextResponse.json({
      data: categoryPages.map((cp) => ({
        ...cp.page,
        addedAt: cp.addedAt,
      }))
    });
  } catch (error) {
    console.error('Error fetching category pages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category pages' },
      { status: 500 }
    );
  }
}
