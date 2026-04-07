import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/database-entries - Get entries for a database
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const databaseId = searchParams.get('databaseId');

    if (!databaseId) {
      return NextResponse.json({ error: 'databaseId is required' }, { status: 400 });
    }

    const entries = await db.databaseEntry.findMany({
      where: { databaseId },
      orderBy: { order: 'asc' as const },
    });

    return NextResponse.json({ entries });
  } catch (error) {
    console.error('Error fetching database entries:', error);
    return NextResponse.json({ error: 'Failed to fetch entries' }, { status: 500 });
  }
}

// POST /api/database-entries - Create a new entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { databaseId, title = 'Untitled', properties = {}, createdById } = body;

    if (!databaseId) {
      return NextResponse.json({ error: 'databaseId is required' }, { status: 400 });
    }

    // Get the max order
    const existingEntries = await db.databaseEntry.findMany({
      where: { databaseId },
      select: { order: true },
    });
    const maxOrder = existingEntries.length > 0 ? Math.max(...existingEntries.map(e => e.order)) : -1;

    const entry = await db.databaseEntry.create({
      data: {
        databaseId,
        title,
        properties: JSON.stringify(properties),
        order: maxOrder + 1,
        createdById,
      },
    });

    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error('Error creating database entry:', error);
    return NextResponse.json({ error: 'Failed to create entry' }, { status: 500 });
  }
}
