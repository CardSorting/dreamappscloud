/**
 * Utility functions for handling images and filtering out video files
 */

/**
 * Check if a URL points to an image file (not a video)
 * @param url - The URL to check
 * @returns true if it's likely an image, false if it's a video or invalid
 */
export function isImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;

  const videoExtensions = [
    '.mp4',
    '.webm',
    '.mov',
    '.avi',
    '.mkv',
    '.m4v',
    '.flv',
    '.wmv',
  ];
  const lowerUrl = url.toLowerCase();

  return !videoExtensions.some(ext => lowerUrl.includes(ext));
}

/**
 * Filter an array of image objects to only include actual images (not videos)
 * @param images - Array of image objects with url property
 * @returns Filtered array containing only images
 */
export function filterImageUrls<T extends { url?: string }>(images: T[]): T[] {
  if (!images ?? !Array.isArray(images)) return [];

  return images.filter(img => img.url && isImageUrl(img.url));
}

/**
 * Get the first valid image URL from an array, with fallback
 * @param images - Array of image objects or URLs
 * @param fallback - Fallback URL to use if no valid images found
 * @returns First valid image URL or fallback
 */
export function getFirstImageUrl(
  images: (string | { url?: string })[] | undefined,
  fallback: string = '/placeholder-icon.png'
): string {
  if (!images ?? !Array.isArray(images)) return fallback;

  for (const img of images) {
    const url = typeof img === 'string' ? img : img.url;
    if (url && isImageUrl(url)) {
      return url;
    }
  }

  return fallback;
}
