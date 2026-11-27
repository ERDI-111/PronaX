import fs from 'fs';
import { NextResponse, connection } from 'next/server';
import { ensureDataDir } from '@/lib/storage/data-dir';

/**
 * Lightweight unauthenticated runtime readiness probe for hosting providers (Render).
 * Never returns secrets, file paths, or configuration details.
 */
export async function GET() {
  await connection();

  let storageWritable = false;
  try {
    const dir = ensureDataDir();
    fs.accessSync(/*turbopackIgnore: true*/ dir, fs.constants.W_OK);
    storageWritable = true;
  } catch {
    storageWritable = false;
  }

  return NextResponse.json(
    {
      ok: storageWritable,
      status: storageWritable ? 'healthy' : 'degraded',
      storageWritable,
      timestamp: new Date().toISOString(),
    },
    {
      status: storageWritable ? 200 : 503,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
