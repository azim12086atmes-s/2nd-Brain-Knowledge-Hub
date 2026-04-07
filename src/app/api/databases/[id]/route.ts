import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/databases/[id] - Get a single database with all its content
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const database = await db.database.findUnique({
      where: { id },
      include: {
        views: true,
        entries: {
          orderBy: { order: 'asc' as const },
        },
      },
    });

    if (!database) {
      return NextResponse.json({ error: 'Database not found' }, { status: 404 });
    }

    return NextResponse.json({ database });
  } catch (error) {
    console.error('Error fetching database:', error);
    return NextResponse.json({ error: 'Failed to fetch database' }, { status: 500 });
  }
}

// PUT /api/databases/[id] - Update a database
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, properties } = body;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (properties !== undefined) updateData.properties = JSON.stringify(properties);

    const database = await db.database.update({
      where: { id },
      data: updateData,
      include: {
        views: true,
        entries: true,
      },
    });

    return NextResponse.json({ database });
  } catch (error) {
    console.error('Error updating database:', error);
    return NextResponse.json({ error: 'Failed to update database' }, { status: 500 });
  }
}

// DELETE /api/databases/[id] - Delete a database
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Delete all entries, views, then the database
    await db.databaseEntry.deleteMany({ where: { databaseId: id } });
    await db.databaseView.deleteMany({ where: { databaseId: id } });
    await db.database.delete({ where: { id } });

    return NextResponse.json({ message: 'Database deleted successfully' });
  } catch (error) {
    console.error('Error deleting database:', error);
    return NextResponse.json({ error: 'Failed to delete database' }, { status: 500 });
  }
}
