import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Use the image generation skill from z-ai-web-dev-sdk
    const { imageGeneration } = await import('z-ai-web-dev-sdk');
    
    const result = await imageGeneration.generateImage({
      prompt: `${prompt}, high quality, suitable for document cover image`,
      width: 1200,
      height: 400,
    });

    if (result && result.image) {
      // Return the base64 image as a data URL
      const imageUrl = `data:image/png;base64,${result.image}`;
      return NextResponse.json({ imageUrl });
    }

    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 });
  } catch (error) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    );
  }
}
