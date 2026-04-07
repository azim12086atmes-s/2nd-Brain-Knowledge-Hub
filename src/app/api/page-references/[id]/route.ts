import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/page-references/[id] - Get a single page reference
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const reference = await db.pageReference.findUnique({
      where: { id },
      include: {
        sourcePage: {
          select: {
            id: true,
            title: true,
            icon: true,
            coverImage: true,
          },
        },
        targetPage: {
          select: {
            id: true,
            title: true,
            icon: true,
            coverImage: true,
            type: true,
          },
        },
      },
    });

    if (!reference) {
      return NextResponse.json(
        { error: 'Page reference not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        ...reference,
        config: JSON.parse(reference.config || '{}'),
      },
    });
  } catch (error) {
    console.error('Failed to fetch page reference:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page reference' },
      { status: 500 }
    );
  }
}

// PUT /api/page-references/[id] - Update a page reference
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { viewType, config, position } = body;

    const updateData: Record<string, unknown> = {};
    if (viewType !== undefined) updateData.viewType = viewType;
    if (config !== undefined) updateData.config = JSON.stringify(config);
    if (position !== undefined) updateData.position = position;

    const reference = await db.pageReference.update({
      where: { id },
      data: updateData,
      include: {
        sourcePage: {
          select: {
            id: true,
            title: true,
            icon: true,
            coverImage: true,
          },
        },
        targetPage: {
          select: {
            id: true,
            title: true,
            icon: true,
            coverImage: true,
            type: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        ...reference,
        config: JSON.parse(reference.config || '{}'),
      },
    });
  } catch (error) {
    console.error('Failed to update page reference:', error);
    return NextResponse.json(
      { error: 'Failed to update page reference' },
      { status: 500 }
    );
  }
}

// DELETE /api/page-references/[id] - Delete a page reference
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.pageReference.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete page reference:', error);
    return NextResponse.json(
      { error: 'Failed to delete page reference' },
      { status: 500 }
    );
  }
}
