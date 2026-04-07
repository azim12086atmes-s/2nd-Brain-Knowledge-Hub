import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/workspaces - Get all workspaces for a user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    // Always include user relation in members
    const workspaces = await db.workspace.findMany({
      where: userId ? {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      } : undefined,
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

    return NextResponse.json({ workspaces });
  } catch (error) {
    console.error('Error fetching workspaces:', error);
    return NextResponse.json({ error: 'Failed to fetch workspaces' }, { status: 500 });
  }
}

// POST /api/workspaces - Create a new workspace
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, icon, description, ownerId } = body;

    if (!name || !ownerId) {
      return NextResponse.json({ error: 'name and ownerId are required' }, { status: 400 });
    }

    const workspace = await db.workspace.create({
      data: {
        name,
        icon,
        description,
        ownerId,
        members: {
          create: {
            userId: ownerId,
            role: 'owner',
          },
        },
      },
      include: {
        members: true,
        pages: true,
      },
    });

    return NextResponse.json({ workspace }, { status: 201 });
  } catch (error) {
    console.error('Error creating workspace:', error);
    return NextResponse.json({ error: 'Failed to create workspace' }, { status: 500 });
  }
}
