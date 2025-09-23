/**
 * Utility functions for handling JSON data stored as strings in SQLite
 */

// Import the structured image types
import { ModelImages, getAllImages } from './types';

/**
 * Safely parse a JSON string to an array, returning empty array if parsing fails
 */
export function parseJsonArray<T = string>(
  jsonString: string | null | undefined
): T[] {
  if (!jsonString ?? typeof jsonString !== 'string') {
    return [];
  }

  try {
    const parsed = JSON.parse(jsonString);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Failed to parse JSON array:', error);
    return [];
  }
}

/**
 * Check if a value is already an array (for backward compatibility)
 * Now also handles structured ModelImages format
 */
export function ensureArray<T = string>(
  value: T[] | string | ModelImages | null | undefined
): T[] {
  if (Array.isArray(value)) {
    return value;
  }

  // Handle structured ModelImages format
  if (value && typeof value === 'object' && (value as any).header) {
    return getAllImages(value as ModelImages) as T[];
  }

  return parseJsonArray(value as string);
}

/**
 * Get the first item from an array field, handling both JSON strings, arrays, and structured ModelImages
 */
export function getFirstArrayItem(
  value: string[] | string | ModelImages | null | undefined
): string | null {
  const array = ensureArray(value);
  return array.length > 0 ? (array[0] ?? null) : null;
}

/**
 * Get a safe image URL from an images field
 * Now handles structured ModelImages format, prioritizing header images
 */
export function getSafeImageUrl(
  images: string[] | string | ModelImages | null | undefined,
  fallback: string = '/placeholder-icon.png'
): string {
  // If it's structured ModelImages, prioritize header images
  if (images && typeof images === 'object' && (images as any).header) {
    const modelImages = images as ModelImages;
    if (modelImages.header && modelImages.header.length > 0) {
      return modelImages.header[0] ?? fallback;
    }
    if (modelImages.carousel && modelImages.carousel.length > 0) {
      return modelImages.carousel[0] ?? fallback;
    }
    if (modelImages.gallery && modelImages.gallery.length > 0) {
      return modelImages.gallery[0] ?? fallback;
    }
  }

  const firstImage = getFirstArrayItem(images);
  return firstImage && firstImage.trim() ? firstImage : fallback;
}
