/**
 * API utilities and helpers
 *
 * This file provides utility functions for API interactions
 * and data transformation between frontend and Django backend.
 */

import type {
  DjangoAIModel,
  DjangoAPIResponse,
  DjangoCategory,
} from './djangoSchema';
import type { AIModel } from './types';

/**
 * Transform Django AI Model to frontend AIModel format
 */
export function transformDjangoModelToFrontend(
  djangoModel: DjangoAIModel
): AIModel {
  return {
    id: djangoModel.id,
    name: djangoModel.name,
    creator: djangoModel.creator,
    category: djangoModel.category?.name ?? 'Uncategorized',
    modelType: djangoModel.model_type,
    baseModel: djangoModel.base_model,
    description: djangoModel.description,
    longDescription: djangoModel.long_description,
    version: djangoModel.version,
    modelPath: djangoModel.file_path,
    trainedWords: djangoModel.trained_words,
    tags: djangoModel.tags,
    images: {
      header: djangoModel.images.slice(0, 1),
      carousel: djangoModel.images.slice(1, 4),
      gallery: djangoModel.images.slice(4),
    },
    rating: djangoModel.rating,
    ratingCount: djangoModel.rating_count,
    favoriteCount: djangoModel.favorite_count,
    commentCount: djangoModel.comment_count,
    nsfw: djangoModel.nsfw,
    isFeatured: djangoModel.is_featured,
    isEditorChoice: djangoModel.is_editor_choice,
    isTrending: djangoModel.is_trending,
    isNewRelease: djangoModel.is_new_release,
    releaseDate: new Date(djangoModel.release_date),
    lastUpdated: new Date(djangoModel.last_updated),
    createdAt: new Date(djangoModel.created_at),
    updatedAt: new Date(djangoModel.updated_at),
  };
}

/**
 * Transform Django Category to frontend format
 */
export function transformDjangoCategoryToFrontend(
  djangoCategory: DjangoCategory
) {
  return {
    id: djangoCategory.id,
    name: djangoCategory.name,
    icon: djangoCategory.icon,
    appCount: djangoCategory.app_count,
    featuredApps: djangoCategory.featured_apps,
    createdAt: new Date(djangoCategory.created_at),
    updatedAt: new Date(djangoCategory.updated_at),
  };
}

/**
 * Safe data extraction from Django API response
 */
export function extractData<T>(response: DjangoAPIResponse<T>): T | null {
  if (response.success && response.data) {
    return response.data;
  }
  return null;
}

/**
 * Check if API response is successful
 */
export function isApiResponseSuccess<T>(
  response: DjangoAPIResponse<T>
): response is DjangoAPIResponse<T> & { data: T } {
  return response.success && response.data !== undefined;
}

/**
 * Get error message from API response
 */
export function getApiErrorMessage<T>(response: DjangoAPIResponse<T>): string {
  return response.error ?? 'Unknown error occurred';
}

/**
 * Search apps with filters
 */
export async function searchApps(params: {
  q: string;
  category?: string;
  price?: string;
  rating?: string;
  sortBy?: string;
}): Promise<{
  results: DjangoAIModel[];
  total: number;
  query: string;
}> {
  // This is a placeholder implementation
  // In a real app, this would call the Django API
  const { djangoApiClient } = await import('./djangoApiClient');

  try {
    const response = await djangoApiClient.search(params.q);

    if (response.success && response.data) {
      return {
        results: response.data.models ?? [],
        total: response.data.total_results ?? 0,
        query: params.q,
      };
    }

    return {
      results: [],
      total: 0,
      query: params.q,
    };
  } catch (error) {
    console.error('Search error:', error);
    return {
      results: [],
      total: 0,
      query: params.q,
    };
  }
}

/**
 * Get a specific app by ID with related data
 */
export async function getApp(id: string): Promise<{
  app: DjangoAIModel;
  reviews: unknown[]; // TODO: Define proper review type
  relatedApps: DjangoAIModel[];
} | null> {
  const { djangoApiClient } = await import('./djangoApiClient');

  try {
    // Get the main app/model
    const appResponse = await djangoApiClient.getModel(parseInt(id, 10));

    if (!appResponse.success ?? !appResponse.data) {
      return null;
    }

    const app = appResponse.data;

    // Get related apps from the same category
    let relatedApps: DjangoAIModel[] = [];
    try {
      const relatedResponse = await djangoApiClient.getModels(
        app.category?.name ?? undefined
      );
      if (relatedResponse.success && relatedResponse.data) {
        relatedApps = relatedResponse.data
          .filter(model => model.id !== app.id) // Exclude current app
          .slice(0, 6); // Limit to 6 related apps
      }
    } catch (error) {
      console.warn('Failed to fetch related apps:', error);
    }

    // For now, return empty reviews array - this can be implemented later with Django reviews API
    const reviews: unknown[] = [];

    return {
      app,
      reviews,
      relatedApps,
    };
  } catch (error) {
    console.error('Get app error:', error);
    return null;
  }
}

/**
 * Get categories
 */
export async function getCategories(): Promise<DjangoCategory[]> {
  const { djangoApiClient } = await import('./djangoApiClient');

  try {
    const response = await djangoApiClient.getCategories();

    if (response.success && response.data) {
      return response.data;
    }

    return [];
  } catch (error) {
    console.error('Get categories error:', error);
    return [];
  }
}

/**
 * Get a specific category by ID
 */
export async function getCategory(id: string): Promise<DjangoCategory | null> {
  const { djangoApiClient } = await import('./djangoApiClient');

  try {
    const response = await djangoApiClient.getCategories();

    if (response.success && response.data) {
      return response.data.find(cat => cat.id === id) || null;
    }

    return null;
  } catch (error) {
    console.error('Get category error:', error);
    return null;
  }
}
