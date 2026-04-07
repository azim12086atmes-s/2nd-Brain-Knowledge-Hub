import { NextRequest, NextResponse } from 'next/server';

/**
 * Bookmark Preview API
 * 
 * Fetches Open Graph metadata from a URL
 * - Title, description, thumbnail
 * - Favicon, site name
 */

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { success: false, error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid URL' },
        { status: 400 }
      );
    }

    // Basic metadata extraction (in production, you'd use a proper scraping service)
    // For now, we'll extract what we can from the URL
    const metadata = {
      url: url,
      title: parsedUrl.hostname,
      description: null,
      thumbnail: null,
      favicon: `https://www.google.com/s2/favicons?domain=${parsedUrl.hostname}&sz=32`,
      siteName: parsedUrl.hostname,
    };

    // Try to fetch the page for OG tags (basic implementation)
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MSIE 10.0; Windows NT 10.0; Win64; x64)',
        },
      });

      if (response.ok) {
        const html = await response.text();
        
        // Extract title
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (titleMatch) {
          metadata.title = titleMatch[1].trim();
        }

        // Extract description
        const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
        if (descMatch) {
          metadata.description = descMatch[1];
        }

        // Extract OG image
        const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i);
        if (ogImageMatch) {
          metadata.thumbnail = ogImageMatch[1];
        }
      }
    } catch (error) {
      // Silently fail - we already have basic metadata
      console.log('[Bookmark API] Could not fetch full metadata:', error);
    }

    return NextResponse.json({
      success: true,
      metadata,
    });
  } catch (error) {
    console.error('[Bookmark API] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch metadata' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Bookmark preview API is available',
    usage: 'POST /api/bookmark with { url: string }',
  });
}
