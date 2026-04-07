import { NextResponse } from 'next/server';

// App version - update this when releasing new versions
const APP_VERSION = process.env.npm_package_version || '0.2.0';

// GET /api/version - Get current app version for update checking
export async function GET() {
  return NextResponse.json({
    version: APP_VERSION,
    buildTime: new Date().toISOString(),
    minimumClientVersion: '1.0.0',
  });
}
