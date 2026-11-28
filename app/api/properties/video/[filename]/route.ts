import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { ensureDataDir } from '@/lib/storage/data-dir';

const SAFE_FILENAME_REGEX = /^vid_[0-9]+_[a-f0-9-]+\.(mp4|webm|mov|m4v|ogv)$/i;

const MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.ogv': 'video/ogg',
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;
  const cleanName = path.basename(filename || '');

  if (!SAFE_FILENAME_REGEX.test(cleanName)) {
    return NextResponse.json({ error: 'Emri i skedarit nuk është i vlefshëm.' }, { status: 400 });
  }

  const filePath = path.join(ensureDataDir(), 'videos', cleanName);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Videoja nuk u gjet.' }, { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(cleanName).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || 'video/mp4';
  const rangeHeader = req.headers.get('range');

  if (rangeHeader) {
    const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
    if (match) {
      const start = Math.min(Number(match[1]), stat.size - 1);
      const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      const chunkSize = end - start + 1;
      const fd = fs.openSync(filePath, 'r');
      try {
        const buffer = Buffer.alloc(chunkSize);
        fs.readSync(fd, buffer, 0, chunkSize, start);
        return new NextResponse(buffer, {
          status: 206,
          headers: {
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(chunkSize),
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=86400',
          },
        });
      } finally {
        fs.closeSync(fd);
      }
    }
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Accept-Ranges': 'bytes',
      'Content-Length': String(stat.size),
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
