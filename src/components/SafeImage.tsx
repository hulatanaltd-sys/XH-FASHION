import React, { useState } from 'react';
import { BRAND_ASSETS } from '../lib/constants';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackSrc = BRAND_ASSETS.fabricFallback,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const [fallbackFailed, setFallbackFailed] = useState(false);

  const effectiveSrc = !failed && src ? src : !fallbackFailed ? fallbackSrc : '';

  if (!effectiveSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FDF2F8] via-[#FCE7F3] to-[#F5F3F4] text-[#9D174D]/70 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-2xl font-bold tracking-tight">XH</span>
        <span className="text-[11px] font-medium tracking-wider uppercase mt-0.5">Fashion</span>
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={loading === 'eager' ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!failed && src) setFailed(true);
        else setFallbackFailed(true);
      }}
      className={className}
    />
  );
};
