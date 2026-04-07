import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch object references
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const objectId = searchParams.get('objectId');
    const pageId = searchParams.get('pageId');

    const where: Record<string, string> = {};
    if (objectId) where.objectId = objectId;
    if (pageId) where.pageId = pageId;

    const references = await db.objectReference.findMany({
      where,
      include: {
        object: {
          select: {
            id: true,
            type: true,
            content: true,
          },
        },
        page: {
          select: {
            id: true,
            title: true,
            icon: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ data: references });
  } catch (error) {
    console.error('Error fetching object references:', error);
    return NextResponse.json(
      { error: 'Failed to fetch object references' },
      { status: 500 }
    );
  }
}

// POST - Create object reference
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { objectId, pageId, isForked, forkedFromId } = body;

    // Check if reference already exists
    const existing = await db.objectReference.findUnique({
      where: {
        objectId_pageId: { objectId, pageId },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Reference already exists' },
        { status: 400 }
      );
    }

    const reference = await db.objectReference.create({
      data: {
        objectId,
        pageId,
        isForked: isForked ?? false,
        forkedFromId,
      },
    });

    return NextResponse.json({ data: reference });
  } catch (error) {
    console.error('Error creating object reference:', error);
    return NextResponse.json(
      { error: 'Failed to create object reference' },
      { status: 500 }
    );
  }
}

// DELETE - Delete object reference
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const objectId = searchParams.get('objectId');
    const pageId = searchParams.get('pageId');

    if (!objectId || !pageId) {
      return NextResponse.json(
        { error: 'objectId and pageId are required' },
        { status: 400 }
      );
    }

    await db.objectReference.delete({
      where: {
        objectId_pageId: { objectId, pageId },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting object reference:', error);
    return NextResponse.json(
      { error: 'Failed to delete object reference' },
      { status: 500 }
    );
  }
}
