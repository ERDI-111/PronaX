'use client';

import React from 'react';
import { Video } from 'lucide-react';
import { getPropertyVideoSources, isPlayableUploadedVideoUrl } from '@/lib/media/video';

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
  const { uploadedUrl, embedUrl, directExternalUrl } = getPropertyVideoSources({
    video_file_url: videoFileUrl,
    video_url: videoUrl,
  });

  const playableFileUrl =
    uploadedUrl ||
    (allowBlobPreview && isPlayableUploadedVideoUrl(videoFileUrl, true)
      ? videoFileUrl!.trim()
      : null);

  const directSrc = playableFileUrl || directExternalUrl;

  if (!directSrc && !embedUrl) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-xs space-y-4">
      <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
        <Video className="w-5 h-5 text-emerald-500" />
        <span>{title}</span>
      </h2>

      {directSrc && (
        <div className="relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-200 dark:border-slate-700">
          <video
            src={directSrc}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          >
            Shfletuesi juaj nuk mbështet luajtjen e videos.
          </video>
        </div>
      )}

      {embedUrl && (
        <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-video border border-slate-200 dark:border-slate-700">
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
