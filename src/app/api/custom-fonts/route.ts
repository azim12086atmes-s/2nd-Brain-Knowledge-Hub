import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET - Fetch custom fonts
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workspaceId = searchParams.get('workspaceId');
    const isShared = searchParams.get('isShared');

    const where: Record<string, unknown> = {};
    
    if (workspaceId) {
      where.OR = [
        { workspaceId },
        { isShared: true },
      ];
    }
    
    if (isShared !== null) {
      where.isShared = isShared === 'true';
    }

    const fonts = await db.customFont.findMany({
      where,
      orderBy: [{ isShared: 'desc' }, { name: 'asc' }],
    });

    // Parse JSON fields
    const parsedFonts = fonts.map((font) => ({
      ...font,
      weights: JSON.parse(font.weights),
    }));

    return NextResponse.json({ data: parsedFonts });
  } catch (error) {
    console.error('Error fetching custom fonts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch custom fonts' },
      { status: 500 }
    );
  }
}

// POST - Create custom font
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workspaceId, name, family, url, weights, isShared, createdBy } = body;

    const font = await db.customFont.create({
      data: {
        workspaceId,
        name,
        family,
        url,
        weights: JSON.stringify(weights ?? [400]),
        isShared: isShared ?? false,
        createdBy,
      },
    });

    return NextResponse.json({ data: font });
  } catch (error) {
    console.error('Error creating custom font:', error);
    return NextResponse.json(
      { error: 'Failed to create custom font' },
      { status: 500 }
    );
  }
}

// DELETE - Delete custom font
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

    await db.customFont.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting custom font:', error);
    return NextResponse.json(
      { error: 'Failed to delete custom font' },
      { status: 500 }
    );
  }
}
