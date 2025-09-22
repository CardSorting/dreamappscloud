// Shared types for the application

export interface ModelImages {
  header: string[]      // Images for the header/hero section
  carousel: string[]    // Images for the thumbnail carousel
  gallery: string[]     // General gallery images
}

export interface AIModel {
  id: string
  name: string
  creator: string
  category: string
  modelType: string
  baseModel: string
  description: string
  longDescription: string
  version: string
  modelPath?: string | null
  trainedWords: string[]
  tags: string[]
  images: ModelImages  // Updated to use structured image object
  rating: number
  ratingCount: number
  favoriteCount: number
  commentCount: number
  nsfw: boolean
  isFeatured: boolean
  isEditorChoice: boolean
  isTrending: boolean
  isNewRelease: boolean
  releaseDate: string | Date
  lastUpdated: string | Date
  createdAt: string | Date
  updatedAt: string | Date
}

// Legacy interface for backward compatibility
export interface AIModelLegacy {
  id: string
  name: string
  creator: string
  category: string
  modelType: string
  baseModel: string
  description: string
  longDescription: string
  version: string
  modelPath?: string | null
  trainedWords: string[]
  tags: string[]
  images: string[]  // Legacy flat array
  rating: number
  ratingCount: number
  favoriteCount: number
  commentCount: number
  nsfw: boolean
  isFeatured: boolean
  isEditorChoice: boolean
  isTrending: boolean
  isNewRelease: boolean
  releaseDate: string | Date
  lastUpdated: string | Date
  createdAt: string | Date
  updatedAt: string | Date
}

// Helper functions for image handling
export function parseModelImages(imagesData: string | ModelImages): ModelImages {
  if (typeof imagesData === 'string') {
    try {
      const parsed = JSON.parse(imagesData)
      // If it's an array (legacy), convert to new structure
      if (Array.isArray(parsed)) {
        return {
          header: parsed.slice(0, 1), // First image as header
          carousel: parsed.slice(1, 4), // Next 3 as carousel
          gallery: parsed.slice(4) // Rest as gallery
        }
      }
      // If it's already an object, return it
      return parsed
    } catch {
      // If parsing fails, return empty structure
      return { header: [], carousel: [], gallery: [] }
    }
  }
  return imagesData
}

export function serializeModelImages(images: ModelImages): string {
  return JSON.stringify(images)
}

export function getTotalImageCount(images: ModelImages): number {
  return images.header.length + images.carousel.length + images.gallery.length
}

export function getAllImages(images: ModelImages): string[] {
  return [...images.header, ...images.carousel, ...images.gallery]
}
