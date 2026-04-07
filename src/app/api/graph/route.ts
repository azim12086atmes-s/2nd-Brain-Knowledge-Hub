import { NextRequest, NextResponse } from 'next/server';
import { getGraphForWorkspace, getEdgesForPage, rebuildGraphForWorkspace } from '@/lib/graphSync';
import { db } from '@/lib/db';

/**
 * GET /api/graph - Get knowledge graph for a workspace
 * 
 * Query params:
 * - workspaceId: The workspace ID (required)
 * - pageId: Get edges for a specific page (optional)
 * 
 * Returns:
 * - Full graph: { nodes: [...], edges: [...] }
 * - Page edges: { outgoing: [...], incoming: [...] }
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const pageId = searchParams.get('pageId');

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'workspaceId is required' },
        { status: 400 }
      );
    }

    // If pageId is provided, get edges for that page
    if (pageId) {
      const pageEdges = await getEdgesForPage(pageId);
      return NextResponse.json(pageEdges);
    }

    // Otherwise, get the full graph
    const graph = await getGraphForWorkspace(workspaceId);
    return NextResponse.json(graph);
  } catch (error) {
    console.error('[Graph API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch graph' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/graph - Rebuild graph for a workspace
 * 
 * Body:
 * - workspaceId: The workspace ID (required)
 * - action: 'rebuild' to rebuild the entire graph
 * 
 * Use this to repair/sync the graph after data inconsistencies.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, action } = body;

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'workspaceId is required' },
        { status: 400 }
      );
    }

    if (action === 'rebuild') {
      await rebuildGraphForWorkspace(workspaceId);
      return NextResponse.json({ message: 'Graph rebuilt successfully' });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use "rebuild" to rebuild the graph.' },
      { status: 400 }
    );
  } catch (error) {
    console.error('[Graph API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process graph action' },
      { status: 500 }
    );
  }
}
