'use client';

import { useImageCache } from '@/lib/useImageCache';
import Image from 'next/image';

interface CachedImageProps {
  src: string | undefined;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  className?: string;
  sizes?: string;
  fallback?: string;
  priority?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

export default function CachedImage({
  src,
  alt,
  width,
  height,
  fill,
  className,
  sizes,
  fallback = '/placeholder-icon.svg',
  priority = false,
  onLoad,
  onError,
}: CachedImageProps) {
  const { imageSrc, isLoading, error } = useImageCache(src, fallback);

  // Show loading state
  if (isLoading) {
    return (
      <div
        className={`bg-gray-200 animate-pulse flex items-center justify-center ${className}`}
      >
        <svg
          className='w-8 h-8 text-gray-400'
          fill='currentColor'
          viewBox='0 0 20 20'
        >
          <path
            fillRule='evenodd'
            d='M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z'
            clipRule='evenodd'
          />
        </svg>
      </div>
    );
  }

  // Handle error or fallback
  if (error && imageSrc === fallback) {
    onError?.();
  } else if (!error && imageSrc) {
    onLoad?.();
  }

  // Render the cached image
  const imageProps: any = {
    src: imageSrc ?? fallback,
    alt,
    className,
    priority,
    onError: (e: any) => {
      console.error('Image load error:', e);
      onError?.();
    },
    onLoad: () => {
      onLoad?.();
    },
  };

  if (fill) {
    imageProps.fill = true;
    if (sizes) {
      imageProps.sizes = sizes;
    }
  } else {
    if (width !== undefined) {
      imageProps.width = width;
    }
    if (height !== undefined) {
      imageProps.height = height;
    }
  }

  return <Image {...imageProps} />;
}

// Simpler version for basic use cases
export function SimpleCachedImage({
  src,
  alt,
  className,
  fallback = '/placeholder-icon.svg',
}: {
  src: string | undefined;
  alt: string;
  className?: string;
  fallback?: string;
}) {
  const { imageSrc, isLoading } = useImageCache(src, fallback);

  if (isLoading) {
    return (
      <div
        className={`bg-gray-200 animate-pulse flex items-center justify-center ${className}`}
      >
        <div className='w-6 h-6 bg-gray-400 rounded'></div>
      </div>
    );
  }

  return (
    <img
      src={imageSrc ?? fallback}
      alt={alt}
      className={className}
      onError={e => {
        const target = e.target as HTMLImageElement;
        if (target.src !== fallback) {
          target.src = fallback;
        }
      }}
    />
  );
}
