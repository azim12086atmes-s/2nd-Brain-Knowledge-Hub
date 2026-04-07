import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Get all categories a page belongs to
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: pageId } = await params;

    if (!pageId) {
      return NextResponse.json(
        { error: 'Page ID is required' },
        { status: 400 }
      );
    }

    const pageCategories = await db.categoryPage.findMany({
      where: { pageId },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            color: true,
            icon: true,
            type: true,
          }
        }
      },
      orderBy: { addedAt: 'desc' },
    });

    return NextResponse.json({
      data: pageCategories.map((pc) => ({
        ...pc.category,
        addedAt: pc.addedAt,
      }))
    });
  } catch (error) {
    console.error('Error fetching page categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch page categories' },
      { status: 500 }
    );
  }
}
