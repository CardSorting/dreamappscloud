'use client';

import { useState, useEffect } from 'react';

interface ImageCacheResult {
  imageSrc: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useImageCache(
  originalUrl: string | undefined,
  fallback: string = '/placeholder-icon.png'
): ImageCacheResult {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!originalUrl ?? !originalUrl.trim()) {
      setImageSrc(fallback);
      setIsLoading(false);
      setError(null);
      return;
    }

    // If it's already a local path, use it directly
    if (originalUrl.startsWith('/')) {
      setImageSrc(originalUrl);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Check if it's a valid image URL
    const isValidImage = (() => {
      try {
        new URL(originalUrl);
        const lowerUrl = originalUrl.toLowerCase();

        // Check for common image extensions
        const imageExtensions = [
          '.jpg',
          '.jpeg',
          '.png',
          '.gif',
          '.webp',
          '.svg',
        ];
        const hasImageExtension = imageExtensions.some(ext =>
          lowerUrl.includes(ext)
        );

        // Check for known image hosting domains
        const imageHosts = ['images.unsplash.com', 'via.placeholder.com'];
        const isImageHost = imageHosts.some(host => lowerUrl.includes(host));

        return hasImageExtension ?? isImageHost;
      } catch {
        return false;
      }
    })();

    if (!isValidImage) {
      setImageSrc(fallback);
      setIsLoading(false);
      setError(null);
      return;
    }

    const cacheImage = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // First check if image is already cached
        const checkResponse = await fetch(
          `/api/cache-image?url=${encodeURIComponent(originalUrl)}`
        );

        if (!checkResponse.ok) {
          throw new Error(`Failed to check cache: ${checkResponse.statusText}`);
        }

        const checkData = await checkResponse.json();

        if (checkData.cached && checkData.path) {
          setImageSrc(checkData.path);
          setIsLoading(false);
          return;
        }

        // If not cached, download it
        const downloadResponse = await fetch('/api/cache-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: originalUrl }),
        });

        if (!downloadResponse.ok) {
          throw new Error(
            `Failed to cache image: ${downloadResponse.statusText}`
          );
        }

        const downloadData = await downloadResponse.json();

        if (downloadData.path) {
          setImageSrc(downloadData.path);
        } else {
          throw new Error(
            downloadData.error ?? 'Failed to get cached image path'
          );
        }
      } catch (err) {
        console.error('Error caching image:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        // Fallback to placeholder
        setImageSrc(fallback);
      } finally {
        setIsLoading(false);
      }
    };

    cacheImage();
  }, [originalUrl, fallback]);

  return { imageSrc, isLoading, error };
}

// Hook for batch image caching
export function useBatchImageCache(urls: string[]): {
  results: { url: string; path: string | null; error?: string }[];
  isLoading: boolean;
  error: string | null;
} {
  const [results, setResults] = useState<
    { url: string; path: string | null; error?: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!urls ?? urls.length === 0) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    const cacheBatchImages = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/cache-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ urls }),
        });

        if (!response.ok) {
          throw new Error(`Failed to cache images: ${response.statusText}`);
        }

        const data = await response.json();
        setResults(data.results ?? []);
      } catch (err) {
        console.error('Error batch caching images:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setResults(
          urls.map(url => ({ url, path: null, error: 'Failed to cache' }))
        );
      } finally {
        setIsLoading(false);
      }
    };

    cacheBatchImages();
  }, [urls]);

  return { results, isLoading, error };
}
