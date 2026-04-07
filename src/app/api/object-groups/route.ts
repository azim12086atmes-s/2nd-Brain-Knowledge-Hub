import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch object groups
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get('pageId');
    const parentId = searchParams.get('parentId');

    const where: Record<string, string | null> = {};
    if (pageId) where.pageId = pageId;
    if (parentId !== null) where.parentId = parentId;

    const groups = await db.objectGroup.findMany({
      where,
      include: {
        members: {
          include: {
            block: {
              select: {
                id: true,
                type: true,
                content: true,
              },
            },
          },
          orderBy: { order: 'asc' },
        },
        children: true,
        blocks: {
          select: {
            id: true,
            type: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ data: groups });
  } catch (error) {
    console.error('Error fetching object groups:', error);
    return NextResponse.json(
      { error: 'Failed to fetch object groups' },
      { status: 500 }
    );
  }
}

// POST - Create object group
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pageId, parentId, background, border, padding, borderRadius, memberIds } = body;

    const group = await db.objectGroup.create({
      data: {
        pageId,
        parentId,
        background,
        border,
        padding,
        borderRadius,
        members: memberIds
          ? {
              create: memberIds.map((blockId: string, index: number) => ({
                blockId,
                order: index,
              })),
            }
          : undefined,
      },
      include: {
        members: true,
        children: true,
      },
    });

    return NextResponse.json({ data: group });
  } catch (error) {
    console.error('Error creating object group:', error);
    return NextResponse.json(
      { error: 'Failed to create object group' },
      { status: 500 }
    );
  }
}
