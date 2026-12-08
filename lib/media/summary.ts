import type { PropertySummary } from '@/lib/payments/types';
import { hasPanoramaTour, splitPropertyImages } from '@/lib/media/panorama';
import { getPropertyVideoSources } from '@/lib/media/video';

export interface PublicCardPropertySummary extends Omit<PropertySummary, 'images' | 'video_file_url' | 'description'> {
  municipality_name?: string;
  settlement_name?: string;
  has_360: boolean;
  has_video: boolean;
  is_reel: boolean;
}

/**
 * Strips multi-megabyte base64 image galleries, inline videos, and full descriptions
 * from list/search card responses while keeping a single standard cover image + media flags.
 */
export function toPublicCardSummary(p: PropertySummary & { municipality_name?: string; settlement_name?: string }): PublicCardPropertySummary {
  const { galleryImages, panoramas } = splitPropertyImages(p.images, p.cover_image);
  const videoSources = getPropertyVideoSources(p);

  const {
    images: _images,
    video_file_url: _videoFileUrl,
    description: _description,
    ...rest
  } = p;

  return {
    ...rest,
    municipality_name: p.municipality_name || p.municipality_id,
    settlement_name: p.settlement_name || p.settlement_id || '',
    cover_image: galleryImages[0] || p.cover_image,
    has_360: panoramas.length > 0 || hasPanoramaTour(p.images),
    has_video: videoSources.hasAnyVideo,
    is_reel: videoSources.isReel,
  };
}
