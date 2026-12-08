'use client';

import React from 'react';
import Link from 'next/link';
import {
  prefetchPropertyDetail,
  savePropertyPreview,
  type PropertyPreviewPayload,
} from '@/lib/media/preview-cache';

interface PropertyCardLinkProps {
  href: string;
  preview: PropertyPreviewPayload;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

export default function PropertyCardLink({
  href,
  preview,
  className,
  title,
  children,
}: PropertyCardLinkProps) {
  const handleWarm = () => {
    prefetchPropertyDetail(preview.id, preview);
  };

  const handleClick = () => {
    savePropertyPreview(preview);
    prefetchPropertyDetail(preview.id, preview);
  };

  return (
    <Link
      href={href}
      prefetch={true}
      onMouseEnter={handleWarm}
      onTouchStart={handleWarm}
      onFocus={handleWarm}
      onClick={handleClick}
      className={className}
      title={title}
    >
      {children}
    </Link>
  );
}
