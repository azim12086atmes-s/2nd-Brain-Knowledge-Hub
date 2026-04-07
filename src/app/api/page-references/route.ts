import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/page-references - List page references
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sourcePageId = searchParams.get('sourcePageId');
    const targetPageId = searchParams.get('targetPageId');
    const workspaceId = searchParams.get('workspaceId');

    const where: Record<string, string> = {};
    if (sourcePageId) where.sourcePageId = sourcePageId;
    if (targetPageId) where.targetPageId = targetPageId;

    const references = await db.pageReference.findMany({
      where,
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
      orderBy: { position: 'asc' },
    });

    // Parse config JSON
    const parsedReferences = references.map((ref) => ({
      ...ref,
      config: JSON.parse(ref.config || '{}'),
    }));

    return NextResponse.json({ data: parsedReferences });
  } catch (error) {
    console.error('Failed to fetch page references:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page references' },
      { status: 500 }
    );
  }
}

// POST /api/page-references - Create a page reference
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sourcePageId, targetPageId, viewType = 'card', config = {} } = body;

    // Validate required fields
    if (!sourcePageId || !targetPageId) {
      return NextResponse.json(
        { error: 'sourcePageId and targetPageId are required' },
        { status: 400 }
      );
    }

    // Check for circular reference
    if (sourcePageId === targetPageId) {
      return NextResponse.json(
        { error: 'Cannot create self-reference' },
        { status: 400 }
      );
    }

    // Check if reference already exists
    const existing = await db.pageReference.findUnique({
      where: {
        sourcePageId_targetPageId: { sourcePageId, targetPageId },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Reference already exists' },
        { status: 400 }
      );
    }

    // Get max position for ordering
    const maxPosition = await db.pageReference.aggregate({
      where: { sourcePageId },
      _max: { position: true },
    });

    const position = (maxPosition._max.position || 0) + 1;

    // Create reference
    const reference = await db.pageReference.create({
      data: {
        sourcePageId,
        targetPageId,
        viewType,
        position,
        config: JSON.stringify(config),
      },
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
    console.error('Failed to create page reference:', error);
    return NextResponse.json(
      { error: 'Failed to create page reference' },
      { status: 500 }
    );
  }
}
