import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch all categories for a workspace (including tags)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'workspaceId is required' },
        { status: 400 }
      );
    }

    // Fetch categories with their pages
    const categories = await db.category.findMany({
      where: { workspaceId },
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
          orderBy: { addedAt: 'desc' },
        },
      },
      orderBy: [
        { type: 'asc' }, // 'tag' comes before 'custom' alphabetically
        { createdAt: 'asc' },
      ],
    });

    // Transform to include pageIds array for compatibility
    const transformedCategories = categories.map((cat) => ({
      id: cat.id,
      workspaceId: cat.workspaceId,
      name: cat.name,
      color: cat.color,
      type: cat.type,
      pageIds: cat.pages.map((cp) => cp.pageId),
      pages: cat.pages.map((cp) => cp.page),
      createdAt: cat.createdAt,
      updatedAt: cat.updatedAt,
    }));

    return NextResponse.json({ data: transformedCategories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

// POST - Create a new category (custom or initialize tags)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, name, color, type, pageIds } = body;

    if (!workspaceId || !name) {
      return NextResponse.json(
        { error: 'workspaceId and name are required' },
        { status: 400 }
      );
    }

    // Check if category with this name already exists
    const existing = await db.category.findFirst({
      where: { workspaceId, name },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Category with this name already exists' },
        { status: 409 }
      );
    }

    // Create category
    const category = await db.category.create({
      data: {
        workspaceId,
        name,
        color: color || (type === 'tag' ? '#f59e0b' : '#6366f1'),
        type: type || 'custom',
      },
    });

    // If pageIds provided, add pages to category
    if (pageIds && pageIds.length > 0) {
      // Check existing relations to avoid duplicates (SQLite doesn't support skipDuplicates)
      const existingRelations = await db.categoryPage.findMany({
        where: {
          categoryId: category.id,
          pageId: { in: pageIds },
        },
        select: { pageId: true },
      });
      const existingPageIds = new Set(existingRelations.map((r) => r.pageId));
      const newPageIds = pageIds.filter((id: string) => !existingPageIds.has(id));

      if (newPageIds.length > 0) {
        await db.categoryPage.createMany({
          data: newPageIds.map((pageId: string) => ({
            categoryId: category.id,
            pageId,
          })),
        });
      }
    }

    // Fetch with pages
    const categoryWithPages = await db.category.findUnique({
      where: { id: category.id },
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
        ...categoryWithPages!,
        pageIds: categoryWithPages!.pages.map((cp) => cp.pageId),
        pages: categoryWithPages!.pages.map((cp) => cp.page),
      },
    });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}
