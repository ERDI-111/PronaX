import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth/guards';
import { getSupabaseAdmin } from '@/lib/auth/supabase-admin';
import { ensureDataDir } from '@/lib/storage/data-dir';

const VIDEO_BUCKET = 'property-videos';
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB (Supabase Free Tier storage object cap)

const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-m4v',
  'video/ogg',
]);

const EXT_FROM_MIME: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
  'video/ogg': 'ogv',
};

function sanitizeExtension(filename: string, contentType: string): string {
  const extFromMime = EXT_FROM_MIME[contentType.toLowerCase()];
  if (extFromMime) return extFromMime;
  const rawExt = path.extname(filename).replace(/^\./, '').toLowerCase();
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(rawExt)) return rawExt;
  return 'mp4';
}

function isAllowedVideo(filename: string, contentType: string): boolean {
  const mime = (contentType || '').toLowerCase().trim();
  if (ALLOWED_VIDEO_TYPES.has(mime)) return true;
  if (mime === '' || mime === 'application/octet-stream') {
    const ext = path.extname(filename).replace(/^\./, '').toLowerCase();
    return ['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(ext);
  }
  return false;
}

async function ensureVideoBucket(supabaseAdmin: NonNullable<Awaited<ReturnType<typeof getSupabaseAdmin>>>) {
  const { data: existing, error: getErr } = await supabaseAdmin.storage.getBucket(VIDEO_BUCKET);
  if (!getErr && existing) {
    return true;
  }

  const { error: createErr } = await supabaseAdmin.storage.createBucket(VIDEO_BUCKET, {
    public: true,
    fileSizeLimit: MAX_VIDEO_BYTES,
    allowedMimeTypes: Array.from(ALLOWED_VIDEO_TYPES),
  });

  if (createErr && !createErr.message.toLowerCase().includes('already exists')) {
    console.warn('[upload-video] createBucket warning:', createErr.message);
    return false;
  }
  return true;
}

export async function POST(req: NextRequest) {
  const auth = await requireUser(req);
  if (auth.response) return auth.response;

  const contentHeader = (req.headers.get('content-type') || '').toLowerCase();

  // Mode A: Local / Render FormData fallback upload
  if (contentHeader.includes('multipart/form-data')) {
    try {
      const formData = await req.formData();
      const file = formData.get('file');
      if (!file || !(file instanceof File)) {
        return NextResponse.json({ error: 'Mungon skedari i videos.' }, { status: 400 });
      }
      if (file.size <= 0 || file.size > MAX_VIDEO_BYTES) {
        return NextResponse.json(
          { error: 'Videoja duhet të jetë deri në 50 MB.' },
          { status: 400 }
        );
      }
      if (!isAllowedVideo(file.name, file.type)) {
        return NextResponse.json(
          { error: 'Formati i videos nuk lejohet. Përdorni MP4, WEBM ose MOV.' },
          { status: 400 }
        );
      }

      const ext = sanitizeExtension(file.name, file.type);
      const safeName = `vid_${Date.now()}_${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const videosDir = path.join(ensureDataDir(), 'videos');
      if (!fs.existsSync(videosDir)) {
        fs.mkdirSync(videosDir, { recursive: true });
      }
      const targetPath = path.join(videosDir, safeName);
      const bytes = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(targetPath, bytes);

      return NextResponse.json({
        success: true,
        mode: 'local_file',
        publicUrl: `/api/properties/video/${safeName}`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Dështoi ngarkimi i videos.';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  // Mode B: Issue a direct Supabase Signed Upload URL (bypasses Vercel 4.5MB serverless body limit)
  try {
    const body = (await req.json()) as {
      filename?: string;
      contentType?: string;
      size?: number;
    };
    const filename = typeof body.filename === 'string' ? body.filename : 'video.mp4';
    const contentType = typeof body.contentType === 'string' ? body.contentType : 'video/mp4';
    const size = typeof body.size === 'number' ? body.size : 0;

    if (size <= 0 || size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: 'Videoja është më e madhe se 50 MB. Përdorni një video më të vogël ose lidhje nga YouTube/Vimeo.' },
        { status: 400 }
      );
    }

    if (!isAllowedVideo(filename, contentType)) {
      return NextResponse.json(
        { error: 'Formati i videos nuk lejohet. Ju lutem përdorni MP4, WEBM ose MOV.' },
        { status: 400 }
      );
    }

    const supabaseAdmin = await getSupabaseAdmin();
    const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
    const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

    if (supabaseAdmin && supabaseUrl && anonKey) {
      const bucketReady = await ensureVideoBucket(supabaseAdmin);
      if (bucketReady) {
        const ext = sanitizeExtension(filename, contentType);
        const ownerHash = crypto
          .createHash('sha256')
          .update(auth.user.email)
          .digest('hex')
          .slice(0, 12);
        const objectPath = `${ownerHash}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

        const { data: signedData, error: signErr } = await supabaseAdmin.storage
          .from(VIDEO_BUCKET)
          .createSignedUploadUrl(objectPath);

        if (!signErr && signedData?.signedUrl && signedData?.token) {
          const { data: pub } = supabaseAdmin.storage
            .from(VIDEO_BUCKET)
            .getPublicUrl(objectPath);

          return NextResponse.json({
            success: true,
            mode: 'supabase_signed_upload',
            bucket: VIDEO_BUCKET,
            path: signedData.path,
            token: signedData.token,
            signedUrl: signedData.signedUrl,
            publicUrl: pub.publicUrl,
            supabaseUrl,
            anonKey,
          });
        }
        console.warn('[upload-video] createSignedUploadUrl failed:', signErr?.message);
      }
    }

    // Fallback instructions when Supabase Storage is unavailable
    const isReadOnlyContainer = Boolean(process.env.VERCEL);
    return NextResponse.json({
      success: true,
      mode: isReadOnlyContainer ? 'inline_small_video' : 'local_upload',
      maxInlineBytes: 2.5 * 1024 * 1024,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Dështoi përgatitja e ngarkimit të videos.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
