export interface PanoramaScene {
  /** Clean image URL without #pronax360 fragment */
  url: string;
  /** Original stored URL including #pronax360 fragment */
  rawUrl: string;
  /** Human-readable room or scene label */
  label: string;
  /** Zero-based scene index */
  index: number;
}

const PANORAMA_MARKER = '#pronax360';

/**
 * Checks whether an image URL is tagged as a 360° panorama scene.
 */
export function isPanoramaImage(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const hashIdx = url.indexOf('#');
  if (hashIdx === -1) return false;
  return url.slice(hashIdx).startsWith(PANORAMA_MARKER);
}

/**
 * Removes the #pronax360 fragment from an image URL so it can be rendered as a normal src.
 */
export function stripPanoramaHash(url: string): string {
  const hashIdx = url.indexOf(PANORAMA_MARKER);
  if (hashIdx === -1) return url;
  return url.slice(0, hashIdx);
}

/**
 * Tags an image URL as a 360° panorama scene with an optional room label.
 */
export function encodePanoramaUrl(rawUrl: string, label?: string): string {
  const clean = stripPanoramaHash(rawUrl.trim());
  const cleanLabel = (label || '').trim();
  if (!cleanLabel) return `${clean}${PANORAMA_MARKER}`;
  return `${clean}${PANORAMA_MARKER}=${encodeURIComponent(cleanLabel)}`;
}

/**
 * Extracts clean URL and room label from a stored 360° panorama entry.
 */
export function decodePanoramaScene(rawUrl: string, index: number): PanoramaScene {
  const hashIdx = rawUrl.indexOf(PANORAMA_MARKER);
  let label = `Pamja 360° #${index + 1}`;
  if (hashIdx !== -1) {
    const after = rawUrl.slice(hashIdx + PANORAMA_MARKER.length);
    if (after.startsWith('=')) {
      try {
        const decoded = decodeURIComponent(after.slice(1)).trim();
        if (decoded) label = decoded;
      } catch {
        // Keep default fallback label
      }
    }
  }
  return {
    url: stripPanoramaHash(rawUrl),
    rawUrl,
    label,
    index,
  };
}

/**
 * Splits a property's images array into standard gallery photos and 360° virtual tour scenes.
 */
export function splitPropertyImages(
  images?: string[] | null,
  coverImage?: string | null
): { galleryImages: string[]; panoramas: PanoramaScene[] } {
  const list = Array.isArray(images) ? images.filter((u): u is string => typeof u === 'string' && u.trim().length > 0) : [];
  const panoramas: PanoramaScene[] = [];
  const standard: string[] = [];

  for (const item of list) {
    if (isPanoramaImage(item)) {
      panoramas.push(decodePanoramaScene(item, panoramas.length));
    } else {
      standard.push(item);
    }
  }

  if (standard.length > 0) {
    return { galleryImages: standard, panoramas };
  }

  if (coverImage && !isPanoramaImage(coverImage)) {
    return { galleryImages: [coverImage], panoramas };
  }

  if (panoramas.length > 0) {
    return { galleryImages: [panoramas[0].url], panoramas };
  }

  return { galleryImages: [], panoramas };
}

/**
 * Quick check for cards/badges whether a property includes a 360° virtual tour.
 */
export function hasPanoramaTour(images?: string[] | null): boolean {
  if (!Array.isArray(images)) return false;
  return images.some((u) => isPanoramaImage(u));
}
