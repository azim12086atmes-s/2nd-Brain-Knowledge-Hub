import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch custom media
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const type = searchParams.get('type');
    const isShared = searchParams.get('isShared');

    const where: Record<string, unknown> = {};
    
    if (workspaceId) {
      where.OR = [
        { workspaceId },
        { isShared: true },
        { workspaceId: null }, // Global media
      ];
    }
    
    if (type) {
      where.type = type;
    }
    
    if (isShared !== null) {
      where.isShared = isShared === 'true';
    }

    const media = await db.customMedia.findMany({
      where,
      orderBy: [{ isShared: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ data: media });
  } catch (error) {
    console.error('Error fetching custom media:', error);
    return NextResponse.json(
      { error: 'Failed to fetch custom media' },
      { status: 500 }
    );
  }
}

// POST - Create custom media
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, name, type, url, thumbnail, isShared, createdBy } = body;

    const media = await db.customMedia.create({
      data: {
        workspaceId,
        name,
        type,
        url,
        thumbnail,
        isShared: isShared ?? false,
        createdBy,
      },
    });

    return NextResponse.json({ data: media });
  } catch (error) {
    console.error('Error creating custom media:', error);
    return NextResponse.json(
      { error: 'Failed to create custom media' },
      { status: 500 }
    );
  }
}

// PUT - Update custom media
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, thumbnail, isShared } = body;

    const media = await db.customMedia.update({
      where: { id },
      data: {
        name,
        thumbnail,
        isShared,
      },
    });

    return NextResponse.json({ data: media });
  } catch (error) {
    console.error('Error updating custom media:', error);
    return NextResponse.json(
      { error: 'Failed to update custom media' },
      { status: 500 }
    );
  }
}

// DELETE - Delete custom media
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

    await db.customMedia.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting custom media:', error);
    return NextResponse.json(
      { error: 'Failed to delete custom media' },
      { status: 500 }
    );
  }
}
