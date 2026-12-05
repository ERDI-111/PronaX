import React from 'react';
import { Compass, Film } from 'lucide-react';

interface PropertyMediaBadgesProps {
  has360?: boolean;
  hasVideo?: boolean;
  isReel?: boolean;
  className?: string;
}

/**
 * Compact overlay badges indicating 360° virtual tours and Video/Reel media on property cards.
 */
export default function PropertyMediaBadges({
  has360 = false,
  hasVideo = false,
  isReel = false,
  className = '',
}: PropertyMediaBadgesProps) {
  if (!has360 && !hasVideo) return null;

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {has360 && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600/95 text-white text-[10px] font-extrabold shadow-sm backdrop-blur-xs">
          <Compass className="w-3 h-3" />
          <span>360° Tur</span>
        </span>
      )}
      {hasVideo && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-extrabold shadow-sm backdrop-blur-xs">
          <Film className="w-3 h-3 text-emerald-400" />
          <span>{isReel ? 'Reel' : 'Video'}</span>
        </span>
      )}
    </div>
  );
}
