import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/workspaces/[id] - Get a single workspace
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const workspace = await db.workspace.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        pages: {
          where: { isArchived: false, parentId: null },
          orderBy: { order: 'asc' as const },
        },
      },
    });

    if (!workspace) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    return NextResponse.json({ workspace });
  } catch (error) {
    console.error('Error fetching workspace:', error);
    return NextResponse.json({ error: 'Failed to fetch workspace' }, { status: 500 });
  }
}

// PUT /api/workspaces/[id] - Update a workspace
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const {
      name,
      icon,
      description,
      theme,
      primaryColor,
      backgroundType,
      backgroundValue,
      sidebarBackgroundType,
      sidebarBackgroundValue,
      sidebarBackgroundOpacity,
      fontFamily,
      fontSize,
    } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (icon !== undefined) updateData.icon = icon;
    if (description !== undefined) updateData.description = description;
    if (theme !== undefined) updateData.theme = theme;
    if (primaryColor !== undefined) updateData.primaryColor = primaryColor;
    if (backgroundType !== undefined) updateData.backgroundType = backgroundType;
    if (backgroundValue !== undefined) updateData.backgroundValue = backgroundValue;
    if (sidebarBackgroundType !== undefined) updateData.sidebarBackgroundType = sidebarBackgroundType;
    if (sidebarBackgroundValue !== undefined) updateData.sidebarBackgroundValue = sidebarBackgroundValue;
    if (sidebarBackgroundOpacity !== undefined) updateData.sidebarBackgroundOpacity = sidebarBackgroundOpacity;
    if (fontFamily !== undefined) updateData.fontFamily = fontFamily;
    if (fontSize !== undefined) updateData.fontSize = fontSize;

    const workspace = await db.workspace.update({
      where: { id },
      data: updateData,
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    });

    return NextResponse.json({ workspace });
  } catch (error) {
    console.error('Error updating workspace:', error);
    return NextResponse.json({ error: 'Failed to update workspace' }, { status: 500 });
  }
}

// DELETE /api/workspaces/[id] - Delete a workspace
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    await db.workspace.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting workspace:', error);
    return NextResponse.json({ error: 'Failed to delete workspace' }, { status: 500 });
  }
}
