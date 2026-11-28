const SAFE_ID_REGEX = /^[A-Za-z0-9_-]{6,20}$/;
const SAFE_VIMEO_REGEX = /^\d{5,15}$/;
const DIRECT_VIDEO_DATA_URI_REGEX = /^data:video\/(mp4|webm|ogg|quicktime|x-m4v);base64,[A-Za-z0-9+/=]+$/i;
const DIRECT_VIDEO_PATH_REGEX = /^\/api\/properties\/video\/[A-Za-z0-9._-]+$/;

export function parseYouTubeId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    let candidate: string | null = null;

    if (host === 'youtu.be') {
      candidate = u.pathname.replace(/^\/+/, '').split('/')[0] || null;
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') {
        candidate = u.searchParams.get('v');
      } else if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/embed/') || u.pathname.startsWith('/live/')) {
        candidate = u.pathname.split('/')[2] || null;
      }
    }

    return candidate && SAFE_ID_REGEX.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function parseVimeoId(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl.trim());
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null;

    const segments = u.pathname.split('/').filter(Boolean);
    const candidate = segments[0] === 'video' ? segments[1] : segments[segments.length - 1];
    return candidate && SAFE_VIMEO_REGEX.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function getVideoEmbedUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const yt = parseYouTubeId(rawUrl);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt}`;
  const vm = parseVimeoId(rawUrl);
  if (vm) return `https://player.vimeo.com/video/${vm}`;
  return null;
}

export function isPlayableUploadedVideoUrl(rawUrl?: string | null, allowBlob = false): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  if (allowBlob && trimmed.startsWith('blob:')) return true;
  if (trimmed.startsWith('blob:')) return false;

  if (DIRECT_VIDEO_DATA_URI_REGEX.test(trimmed)) return true;
  if (DIRECT_VIDEO_PATH_REGEX.test(trimmed)) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getPropertyVideoSources(property?: {
  video_file_url?: string | null;
  video_url?: string | null;
} | null) {
  const uploadedUrl = isPlayableUploadedVideoUrl(property?.video_file_url)
    ? property!.video_file_url!.trim()
    : null;

  const rawExternal = typeof property?.video_url === 'string' ? property.video_url.trim() : '';
  const embedUrl = rawExternal ? getVideoEmbedUrl(rawExternal) : null;
  const directExternalUrl =
    !embedUrl && isPlayableUploadedVideoUrl(rawExternal) ? rawExternal : null;

  return {
    uploadedUrl,
    embedUrl,
    directExternalUrl,
    hasAnyVideo: Boolean(uploadedUrl || embedUrl || directExternalUrl),
  };
}
