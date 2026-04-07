import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

/**
 * Transcription API
 * POST /api/transcribe
 * 
 * Accepts audio/video file as base64 and returns transcription
 * 
 * Request body:
 * - audioBase64: Base64 encoded audio/video file
 * - mimeType: MIME type of the file (optional, for better processing)
 * - language: Language code for transcription (optional, default: en)
 * 
 * Response:
 * - success: boolean
 * - transcription: string (the transcribed text)
 * - wordCount: number
 * - duration: number (estimated audio duration in seconds)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audioBase64, mimeType, language = 'en' } = body;

    if (!audioBase64) {
      return NextResponse.json(
        { success: false, error: 'No audio data provided' },
        { status: 400 }
      );
    }

    // Validate base64 data
    if (typeof audioBase64 !== 'string' || audioBase64.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid audio data format' },
        { status: 400 }
      );
    }

    // Check file size (max 100MB)
    const sizeInBytes = (audioBase64.length * 3) / 4;
    const sizeInMB = sizeInBytes / (1024 * 1024);
    
    if (sizeInMB > 100) {
      return NextResponse.json(
        { success: false, error: `File too large: ${sizeInMB.toFixed(2)}MB (max 100MB)` },
        { status: 400 }
      );
    }

    console.log(`[Transcribe] Starting transcription for ${sizeInMB.toFixed(2)}MB audio file`);

    // Initialize ZAI SDK
    const zai = await ZAI.create();

    // Call ASR API
    const response = await zai.audio.asr.create({
      file_base64: audioBase64,
    });

    const transcription = response.text || '';

    console.log(`[Transcribe] Transcription complete: ${transcription.length} characters, ${transcription.split(/\s+/).length} words`);

    // Calculate word count
    const wordCount = transcription.trim().split(/\s+/).filter(w => w.length > 0).length;

    return NextResponse.json({
      success: true,
      transcription,
      wordCount,
      language,
      processedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('[Transcribe] Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        processedAt: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/transcribe
 * Check if transcription service is available
 */
export async function GET() {
  try {
    // Check if SDK is available
    const zai = await ZAI.create();
    
    if (zai && zai.audio && zai.audio.asr) {
      return NextResponse.json({
        available: true,
        message: 'Transcription service is available',
      });
    }
    
    return NextResponse.json({
      available: false,
      message: 'Transcription service not configured',
    });
  } catch (error) {
    return NextResponse.json({
      available: false,
      message: error instanceof Error ? error.message : 'Service unavailable',
    });
  }
}
