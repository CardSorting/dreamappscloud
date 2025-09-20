/**
 * Utility functions for handling JSON data stored as strings in SQLite
 */

/**
 * Safely parse a JSON string to an array, returning empty array if parsing fails
 */
export function parseJsonArray<T = string>(jsonString: string | null | undefined): T[] {
  if (!jsonString || typeof jsonString !== 'string') {
    return []
  }
  
  try {
    const parsed = JSON.parse(jsonString)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.warn('Failed to parse JSON array:', error)
    return []
  }
}

/**
 * Check if a value is already an array (for backward compatibility)
 */
export function ensureArray<T = string>(value: T[] | string | null | undefined): T[] {
  if (Array.isArray(value)) {
    return value
  }
  return parseJsonArray(value)
}

/**
 * Get the first item from an array field, handling both JSON strings and arrays
 */
export function getFirstArrayItem(value: string[] | string | null | undefined): string | null {
  const array = ensureArray(value)
  return array.length > 0 ? (array[0] ?? null) : null
}

/**
 * Get a safe image URL from an images field
 */
export function getSafeImageUrl(images: string[] | string | null | undefined, fallback: string = '/placeholder-icon.png'): string {
  const firstImage = getFirstArrayItem(images)
  return firstImage && firstImage.trim() ? firstImage : fallback
}
