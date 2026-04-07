import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/blocks/[id]/references - Get all references to a block
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: blockId } = await params;

    // Get the block to find its pageId and content
    const block = await db.block.findUnique({
      where: { id: blockId },
      select: {
        id: true,
        type: true,
        content: true,
        pageId: true,
        createdAt: true,
      },
    });

    if (!block) {
      return NextResponse.json({ error: 'Block not found' }, { status: 404 });
    }

    // Get ObjectReferences (explicit references from other pages)
    const objectReferences = await db.objectReference.findMany({
      where: { objectId: blockId },
      include: {
        page: {
          select: {
            id: true,
            title: true,
            icon: true,
          },
        },
      },
    });

    // Search for wiki-links in all blocks that reference this block
    // This searches for [[blockId|text]] or [[blockId]] patterns
    const allBlocks = await db.block.findMany({
      where: {
        id: { not: blockId }, // Exclude self
        isDeleted: false,
      },
      select: {
        id: true,
        content: true,
        pageId: true,
        type: true,
      },
    });

    const wikiLinkReferences: Array<{
      blockId: string;
      pageId: string;
      page: { id: string; title: string; icon: string | null } | null;
      displayText: string | null;
    }> = [];

    // Check each block's content for references to this block
    for (const b of allBlocks) {
      if (b.content) {
        try {
          const content = JSON.parse(b.content);
          const text = content.text || '';
          
          // Match [[blockId|text]] or [[blockId]] patterns
          const wikiLinkRegex = new RegExp(`\\[\\[${blockId}(?:\\|([^\\]]*))?\\]\\]`, 'g');
          let match;
          while ((match = wikiLinkRegex.exec(text)) !== null) {
            // Get the page info for this block
            const page = await db.page.findUnique({
              where: { id: b.pageId },
              select: { id: true, title: true, icon: true },
            });
            
            wikiLinkReferences.push({
              blockId: b.id,
              pageId: b.pageId,
              page,
              displayText: match[1] || null,
            });
          }
        } catch (e) {
          // Skip blocks with invalid JSON content
        }
      }
    }

    // Get the page this block belongs to
    const page = await db.page.findUnique({
      where: { id: block.pageId },
      select: {
        id: true,
        title: true,
        icon: true,
      },
    });

    // Get GraphEdge references that point to this page
    const graphEdges = await db.graphEdge.findMany({
      where: { targetPageId: block.pageId },
      select: {
        id: true,
        sourcePageId: true,
        sourceType: true,
        displayText: true,
      },
    });

    // Get source pages from graph edges
    const sourcePageIds = [...new Set(graphEdges.map(e => e.sourcePageId))];
    const sourcePages = await db.page.findMany({
      where: { id: { in: sourcePageIds } },
      select: { id: true, title: true, icon: true },
    });

    const sourcePageMap = new Map(sourcePages.map(p => [p.id, p]));

    // Combine all references
    const references = {
      block: {
        id: block.id,
        type: block.type,
        page,
        createdAt: block.createdAt,
      },
      // Object references (explicit sharing/forking)
      objectReferences: objectReferences.map(ref => ({
        id: ref.id,
        page: ref.page,
        isForked: ref.isForked,
        createdAt: ref.createdAt,
      })),
      // Wiki-link references (from text content)
      wikiLinkReferences: wikiLinkReferences.map(ref => ({
        blockId: ref.blockId,
        page: ref.page,
        displayText: ref.displayText,
      })),
      // Graph edge references (page embeds, wiki-links from other pages)
      graphReferences: graphEdges.map(edge => ({
        id: edge.id,
        sourcePage: sourcePageMap.get(edge.sourcePageId),
        sourceType: edge.sourceType,
        displayText: edge.displayText,
      })),
      // Summary counts
      summary: {
        totalObjectRefs: objectReferences.length,
        totalWikiRefs: wikiLinkReferences.length,
        totalGraphRefs: graphEdges.length,
        totalReferences: objectReferences.length + wikiLinkReferences.length + graphEdges.length,
      },
    };

    return NextResponse.json(references);
  } catch (error) {
    console.error('Error fetching block references:', error);
    return NextResponse.json(
      { error: 'Failed to fetch block references' },
      { status: 500 }
    );
  }
}
