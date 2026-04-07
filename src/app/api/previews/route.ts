import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * GET /api/previews - Get lightweight preview data for pages/blocks
 * Used for mention hover previews
 * 
 * Query params:
 * - pageIds: comma-separated list of page IDs
 * - blockIds: comma-separated list of block IDs
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const pageIds = searchParams.get('pageIds')?.split(',').filter(Boolean) || [];
    const blockIds = searchParams.get('blockIds')?.split(',').filter(Boolean) || [];

    const previews: {
      pages: Array<{
        id: string;
        title: string;
        icon: string | null;
        type: string;
        isFavorite: boolean;
        coverImage: string | null;
        parentTitle?: string | null;
        firstContent?: string;
      }>;
      blocks: Array<{
        id: string;
        type: string;
        pageId: string;
        pageTitle: string;
        pageIcon: string | null;
        content: string;
      }>;
    } = {
      pages: [],
      blocks: [],
    };

    // Fetch page previews
    if (pageIds.length > 0) {
      const pages = await db.page.findMany({
        where: {
          id: { in: pageIds },
          isArchived: false,
        },
        select: {
          id: true,
          title: true,
          icon: true,
          type: true,
          isFavorite: true,
          coverImage: true,
          parentId: true,
          blocks: {
            where: { isDeleted: false },
            orderBy: { order: 'asc' },
            take: 1,
            select: {
              content: true,
            },
          },
        },
      });

      // Get parent titles for context
      const parentIds = pages.map(p => p.parentId).filter(Boolean) as string[];
      const parents = parentIds.length > 0 ? await db.page.findMany({
        where: { id: { in: parentIds } },
        select: { id: true, title: true },
      }) : [];

      const parentMap = new Map(parents.map(p => [p.id, p.title]));

      previews.pages = pages.map(page => {
        // Extract first text content for preview
        let firstContent = '';
        if (page.blocks.length > 0) {
          try {
            const content = JSON.parse(page.blocks[0].content);
            firstContent = content.text || '';
            if (firstContent.length > 150) {
              firstContent = firstContent.slice(0, 150) + '...';
            }
          } catch {
            // Ignore parse errors
          }
        }

        return {
          id: page.id,
          title: page.title || 'Untitled',
          icon: page.icon,
          type: page.type,
          isFavorite: page.isFavorite,
          coverImage: page.coverImage,
          parentTitle: page.parentId ? parentMap.get(page.parentId) || null : null,
          firstContent,
        };
      });
    }

    // Fetch block previews
    if (blockIds.length > 0) {
      const blocks = await db.block.findMany({
        where: {
          id: { in: blockIds },
          isDeleted: false,
        },
        select: {
          id: true,
          type: true,
          content: true,
          page: {
            select: {
              id: true,
              title: true,
              icon: true,
            },
          },
        },
      });

      previews.blocks = blocks.map(block => {
        let contentText = '';
        try {
          const content = JSON.parse(block.content);
          contentText = content.text || '';
          if (contentText.length > 100) {
            contentText = contentText.slice(0, 100) + '...';
          }
        } catch {
          // Ignore parse errors
        }

        return {
          id: block.id,
          type: block.type,
          pageId: block.page.id,
          pageTitle: block.page.title || 'Untitled',
          pageIcon: block.page.icon,
          content: contentText,
        };
      });
    }

    return NextResponse.json(previews);
  } catch (error) {
    console.error('Error fetching previews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch previews' },
      { status: 500 }
    );
  }
}
