import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/databases - Get databases for a page
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get('pageId');

    if (!pageId) {
      return NextResponse.json({ error: 'pageId is required' }, { status: 400 });
    }

    const databases = await db.database.findMany({
      where: { pageId },
      include: {
        views: true,
        entries: {
          orderBy: { order: 'asc' as const },
        },
      },
    });

    return NextResponse.json({ databases });
  } catch (error) {
    console.error('Error fetching databases:', error);
    return NextResponse.json({ error: 'Failed to fetch databases' }, { status: 500 });
  }
}

// POST /api/databases - Create a new database
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pageId, name = 'Untitled Database', description } = body;

    if (!pageId) {
      return NextResponse.json({ error: 'pageId is required' }, { status: 400 });
    }

    // Default properties for a new database
    const defaultProperties = [
      {
        id: 'title',
        name: 'Title',
        type: 'title',
      },
      {
        id: 'status',
        name: 'Status',
        type: 'select',
        options: [
          { id: 'not-started', name: 'Not Started', color: 'gray' },
          { id: 'in-progress', name: 'In Progress', color: 'blue' },
          { id: 'done', name: 'Done', color: 'green' },
        ],
      },
    ];

    const database = await db.database.create({
      data: {
        pageId,
        name,
        description,
        properties: JSON.stringify(defaultProperties),
      },
    });

    // Create a default table view
    const defaultView = await db.databaseView.create({
      data: {
        databaseId: database.id,
        name: 'Default View',
        type: 'table',
        filters: JSON.stringify([]),
        sorts: JSON.stringify([]),
        visibleProperties: JSON.stringify(['title', 'status']),
        isDefault: true,
      },
    });

    // Create a default board view
    await db.databaseView.create({
      data: {
        databaseId: database.id,
        name: 'Board',
        type: 'board',
        filters: JSON.stringify([]),
        sorts: JSON.stringify([]),
        groupBy: 'status',
        visibleProperties: JSON.stringify(['title', 'status']),
        isDefault: false,
      },
    });

    return NextResponse.json({
      database: {
        ...database,
        views: [defaultView],
        entries: [],
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating database:', error);
    return NextResponse.json({ error: 'Failed to create database' }, { status: 500 });
  }
}
