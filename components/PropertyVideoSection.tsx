'use client';

import React, { useEffect, useState } from 'react';
import { Film, Video } from 'lucide-react';
import { getPropertyVideoSources, isPlayableUploadedVideoUrl, isReelVideoUrl } from '@/lib/media/video';

interface PropertyVideoSectionProps {
  videoFileUrl?: string | null;
  videoUrl?: string | null;
  allowBlobPreview?: boolean;
  title?: string;
}

export default function PropertyVideoSection({
  videoFileUrl,
  videoUrl,
  allowBlobPreview = false,
  title = 'Video Prezantimi i Pronës',
}: PropertyVideoSectionProps) {
  const { uploadedUrl, embedUrl, directExternalUrl, isReel: urlMarkedReel } = getPropertyVideoSources({
    video_file_url: videoFileUrl,
    video_url: videoUrl,
  });

  const playableFileUrl =
    uploadedUrl ||
    (allowBlobPreview && isPlayableUploadedVideoUrl(videoFileUrl, true)
      ? videoFileUrl!.replace(/#reel$/i, '').trim()
      : null);

  const directSrc = playableFileUrl || directExternalUrl;
  const [detectedVertical, setDetectedVertical] = useState(false);

  useEffect(() => {
    setDetectedVertical(false);
  }, [directSrc, videoFileUrl, videoUrl]);

  const isVerticalReel =
    urlMarkedReel ||
    isReelVideoUrl(videoFileUrl) ||
    isReelVideoUrl(videoUrl) ||
    detectedVertical;

  if (!directSrc && !embedUrl) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
          {isVerticalReel ? (
            <Film className="w-5 h-5 text-emerald-500" />
          ) : (
            <Video className="w-5 h-5 text-emerald-500" />
          )}
          <span>{title}</span>
        </h2>

        {isVerticalReel && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 text-[11px] font-extrabold uppercase tracking-wider">
            Video Reel 9:16
          </span>
        )}
      </div>

      {directSrc && (
        <div
          className={
            isVerticalReel
              ? 'relative mx-auto w-full max-w-[340px] rounded-2xl overflow-hidden bg-black aspect-[9/16] border-2 border-slate-800 shadow-lg'
              : 'relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-200 dark:border-slate-700'
          }
        >
          <video
            src={directSrc}
            controls
            playsInline
            loop={isVerticalReel}
            preload="metadata"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              if (v.videoWidth > 0 && v.videoHeight > v.videoWidth) {
                setDetectedVertical(true);
              }
            }}
            className={isVerticalReel ? 'w-full h-full object-cover' : 'w-full h-full object-contain'}
          >
            Shfletuesi juaj nuk mbështet luajtjen e videos.
          </video>
        </div>
      )}

      {embedUrl && (
        <div
          className={
            isVerticalReel
              ? 'relative mx-auto w-full max-w-[340px] rounded-2xl overflow-hidden bg-slate-950 aspect-[9/16] border-2 border-slate-800 shadow-lg'
              : 'relative rounded-xl overflow-hidden bg-slate-950 aspect-video border border-slate-200 dark:border-slate-700'
          }
        >
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      )}
    </div>
  );
}
