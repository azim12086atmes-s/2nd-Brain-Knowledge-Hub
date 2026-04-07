import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch custom categories for a workspace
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

    const categories = await db.customCategory.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'asc' },
    });

    // Parse JSON fields
    const parsedCategories = categories.map((cat) => ({
      ...cat,
      nodeIds: JSON.parse(cat.nodeIds),
    }));

    return NextResponse.json({ data: parsedCategories });
  } catch (error) {
    console.error('Error fetching custom categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch custom categories' },
      { status: 500 }
    );
  }
}

// POST - Create custom category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, name, color, shape, nodeIds, includeConnected } = body;

    if (!workspaceId || !name) {
      return NextResponse.json(
        { error: 'workspaceId and name are required' },
        { status: 400 }
      );
    }

    const category = await db.customCategory.create({
      data: {
        workspaceId,
        name,
        color: color || '#6366f1',
        shape: shape || 'circle',
        nodeIds: JSON.stringify(nodeIds ?? []),
        includeConnected: includeConnected ?? false,
      },
    });

    return NextResponse.json({
      data: {
        ...category,
        nodeIds: JSON.parse(category.nodeIds),
      }
    });
  } catch (error) {
    console.error('Error creating custom category:', error);
    return NextResponse.json(
      { error: 'Failed to create custom category' },
      { status: 500 }
    );
  }
}

// PUT - Update custom category
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, color, shape, nodeIds, includeConnected } = body;

    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { error: 'Valid id string is required' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (color !== undefined) updateData.color = color;
    if (shape !== undefined) updateData.shape = shape;
    if (nodeIds !== undefined) updateData.nodeIds = JSON.stringify(nodeIds);
    if (includeConnected !== undefined) updateData.includeConnected = includeConnected;

    const category = await db.customCategory.update({
      where: { id: id as string },
      data: updateData,
    });

    return NextResponse.json({
      data: {
        ...category,
        nodeIds: JSON.parse(category.nodeIds),
      }
    });
  } catch (error) {
    console.error('Error updating custom category:', error);
    return NextResponse.json(
      { error: 'Failed to update custom category' },
      { status: 500 }
    );
  }
}

// DELETE - Delete custom category
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    await db.customCategory.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting custom category:', error);
    return NextResponse.json(
      { error: 'Failed to delete custom category' },
      { status: 500 }
    );
  }
}
