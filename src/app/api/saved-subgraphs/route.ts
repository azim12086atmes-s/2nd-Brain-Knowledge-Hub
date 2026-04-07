import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch saved subgraphs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'workspaceId is required' },
        { status: 400 }
      );
    }

    const subgraphs = await db.savedSubgraph.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'asc' },
    });

    // Parse JSON fields
    const parsedSubgraphs = subgraphs.map((subgraph) => ({
      ...subgraph,
      nodeIds: JSON.parse(subgraph.nodeIds),
    }));

    return NextResponse.json({ data: parsedSubgraphs });
  } catch (error) {
    console.error('Error fetching saved subgraphs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch saved subgraphs' },
      { status: 500 }
    );
  }
}

// POST - Create saved subgraph
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, name, color, nodeIds } = body;

    if (!workspaceId || !name) {
      return NextResponse.json(
        { error: 'workspaceId and name are required' },
        { status: 400 }
      );
    }

    const subgraph = await db.savedSubgraph.create({
      data: {
        workspaceId,
        name,
        color: color || '#3b82f6',
        nodeIds: JSON.stringify(nodeIds ?? []),
      },
    });

    return NextResponse.json({
      data: {
        ...subgraph,
        nodeIds: JSON.parse(subgraph.nodeIds),
      }
    });
  } catch (error) {
    console.error('Error creating saved subgraph:', error);
    return NextResponse.json(
      { error: 'Failed to create saved subgraph' },
      { status: 500 }
    );
  }
}

// PUT - Update saved subgraph
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, color, nodeIds } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (color !== undefined) updateData.color = color;
    if (nodeIds !== undefined) updateData.nodeIds = JSON.stringify(nodeIds);

    const subgraph = await db.savedSubgraph.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      data: {
        ...subgraph,
        nodeIds: JSON.parse(subgraph.nodeIds),
      }
    });
  } catch (error) {
    console.error('Error updating saved subgraph:', error);
    return NextResponse.json(
      { error: 'Failed to update saved subgraph' },
      { status: 500 }
    );
  }
}

// DELETE - Delete saved subgraph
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

    await db.savedSubgraph.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting saved subgraph:', error);
    return NextResponse.json(
      { error: 'Failed to delete saved subgraph' },
      { status: 500 }
    );
  }
}
