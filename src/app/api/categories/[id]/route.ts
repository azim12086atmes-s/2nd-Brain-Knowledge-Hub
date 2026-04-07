import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch a single category with its pages
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const category = await db.category.findUnique({
      where: { id },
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
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        ...category,
        pageIds: category.pages.map((cp) => cp.pageId),
        pages: category.pages.map((cp) => cp.page),
      },
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    );
  }
}

// PUT - Update a category (name, color, type)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, color, type } = body;

    const updateData: { name?: string; color?: string; type?: string } = {};
    if (name !== undefined) updateData.name = name;
    if (color !== undefined) updateData.color = color;
    if (type !== undefined) updateData.type = type;

    const category = await db.category.update({
      where: { id },
      data: updateData,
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
        ...category,
        pageIds: category.pages.map((cp) => cp.pageId),
        pages: category.pages.map((cp) => cp.page),
      },
    });
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a category (only custom categories can be deleted)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Check if it's a tag category (tags cannot be deleted)
    const category = await db.category.findUnique({
      where: { id },
      select: { type: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    if (category.type === 'tag') {
      return NextResponse.json(
        { error: 'Cannot delete built-in Tags category' },
        { status: 403 }
      );
    }

    // Delete category pages first (cascade should handle this, but explicit is safer)
    await db.categoryPage.deleteMany({
      where: { categoryId: id },
    });

    // Delete the category
    await db.category.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}
