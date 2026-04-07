import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir, unlink, access } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

/**
 * Media Upload API
 * 
 * POST /api/media/upload
 * - Upload a media file (video, audio, image)
 * - Stores in public/uploads/media/{blockId}/
 * - Returns public URL for the file
 * 
 * DELETE /api/media/upload
 * - Delete a media file
 * 
 * Request body for POST:
 * - fileBase64: Base64 encoded file data
 * - fileName: Original file name
 * - blockId: Block ID to associate the file with
 * - mimeType: MIME type of the file
 */

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'media');
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// Allowed MIME types
const ALLOWED_TYPES = [
  // Video
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  'video/x-msvideo',
  // Audio
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/flac',
  'audio/aac',
  'audio/webm',
  // Image
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];

/**
 * Ensure upload directory exists
 */
async function ensureUploadDir(blockId: string): Promise<string> {
  const blockDir = path.join(UPLOAD_DIR, blockId);
  
  if (!existsSync(blockDir)) {
    await mkdir(blockDir, { recursive: true });
  }
  
  return blockDir;
}

/**
 * Generate unique filename
 */
function generateUniqueFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  
  return `${baseName}_${timestamp}_${randomStr}${ext}`;
}

/**
 * POST - Upload a media file
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fileBase64, fileName, blockId, mimeType } = body;

    // Validate required fields
    if (!fileBase64 || !fileName || !blockId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: fileBase64, fileName, blockId' },
        { status: 400 }
      );
    }

    // Validate MIME type
    if (mimeType && !ALLOWED_TYPES.includes(mimeType)) {
      return NextResponse.json(
        { success: false, error: `File type not allowed: ${mimeType}` },
        { status: 400 }
      );
    }

    // Check file size
    const sizeInBytes = (fileBase64.length * 3) / 4;
    if (sizeInBytes > MAX_FILE_SIZE) {
      const sizeInMB = sizeInBytes / (1024 * 1024);
      return NextResponse.json(
        { success: false, error: `File too large: ${sizeInMB.toFixed(2)}MB (max 50MB)` },
        { status: 400 }
      );
    }

    // Create block-specific directory
    const blockDir = await ensureUploadDir(blockId);
    
    // Generate unique filename
    const uniqueFileName = generateUniqueFileName(fileName);
    const filePath = path.join(blockDir, uniqueFileName);
    
    // Convert base64 to buffer
    const buffer = Buffer.from(fileBase64, 'base64');
    
    // Write file
    await writeFile(filePath, buffer);
    
    // Generate public URL
    const publicUrl = `/uploads/media/${blockId}/${uniqueFileName}`;
    
    console.log(`[MediaUpload] Uploaded file: ${uniqueFileName} for block ${blockId}`);

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      originalName: fileName,
      fileSize: sizeInBytes,
      mimeType: mimeType || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('[MediaUpload] Error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Upload failed' 
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE - Delete a media file
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const blockId = searchParams.get('blockId');
    const fileName = searchParams.get('fileName');

    if (!blockId || !fileName) {
      return NextResponse.json(
        { success: false, error: 'Missing required parameters: blockId, fileName' },
        { status: 400 }
      );
    }

    const filePath = path.join(UPLOAD_DIR, blockId, fileName);
    
    // Check if file exists
    try {
      await access(filePath);
    } catch {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }
    
    // Delete file
    await unlink(filePath);
    
    console.log(`[MediaUpload] Deleted file: ${fileName} for block ${blockId}`);

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
    });

  } catch (error) {
    console.error('[MediaUpload] Delete error:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Delete failed' 
      },
      { status: 500 }
    );
  }
}

/**
 * GET - Check if upload service is available
 */
export async function GET() {
  try {
    // Check if upload directory exists and is writable
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }
    
    return NextResponse.json({
      available: true,
      maxFileSize: MAX_FILE_SIZE,
      allowedTypes: ALLOWED_TYPES,
    });
  } catch (error) {
    return NextResponse.json({
      available: false,
      error: error instanceof Error ? error.message : 'Upload service unavailable',
    });
  }
}
