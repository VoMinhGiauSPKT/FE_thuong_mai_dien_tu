'use client';

import { useState, type ImgHTMLAttributes } from 'react';
import { DEFAULT_PLACEHOLDER_IMAGE, getImageUrl } from '@/lib/image';

interface FallbackImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
}

export function FallbackImage({
  src,
  alt = '',
  loading = 'lazy',
  decoding = 'async',
  onError,
  ...props
}: FallbackImageProps) {
  const resolvedSrc = getImageUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const finalSrc =
    failedSrc === resolvedSrc ? DEFAULT_PLACEHOLDER_IMAGE : resolvedSrc;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={finalSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={(e) => {
        setFailedSrc(resolvedSrc);
        onError?.(e);
      }}
      {...props}
    />
  );
}
