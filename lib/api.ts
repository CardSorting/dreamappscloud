import { db } from '@/db'
import { aiModels, categories, reviews, AIModel, Category, Review } from '@/db/schema'
import { eq, like, desc, and, or, ne, inArray, gte, lt, asc, count } from 'drizzle-orm'
import { ensureArray } from '@/lib/jsonUtils'
import { parseModelImages, AIModel as ProcessedAIModel } from '@/lib/types'

// Type alias for processed apps with structured images
type App = ProcessedAIModel

// Use database directly when running on server-side (SSR/SSG)
const isServerSide = typeof window === 'undefined'

export async function getApps(params?: {
  type?: 'featured' | 'top-charts' | 'new-releases'
  category?: string
  search?: string
  limit?: number
}): Promise<App[]> {
  // Use database directly when running on server-side
  if (isServerSide) {
    try {
      // Return specific data types
      switch (params?.type) {
        case 'featured':
          const featuredApps = await db.select().from(aiModels)
            .where(eq(aiModels.isFeatured, true))
            .orderBy(desc(aiModels.favoriteCount))
            .limit(6)
          return featuredApps.map(app => ({
            ...app,
            images: parseModelImages(app.images),
            trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
            tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
          }))
        case 'top-charts':
          const topApps = await db.select().from(aiModels)
            .orderBy(desc(aiModels.favoriteCount))
            .limit(10)
          return topApps.map(app => ({
            ...app,
            images: parseModelImages(app.images),
            trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
            tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
          }))
        case 'new-releases':
          const newApps = await db.select().from(aiModels)
            .where(eq(aiModels.isNewRelease, true))
            .orderBy(desc(aiModels.releaseDate))
            .limit(8)
          return newApps.map(app => ({
            ...app,
            images: parseModelImages(app.images),
            trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
            tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
          }))
        default:
          const conditions = []

          // Filter by category
          if (params?.category) {
            conditions.push(eq(aiModels.category, params.category))
          }

          // Search functionality
          if (params?.search) {
            const searchLower = `%${params.search.toLowerCase()}%`
            conditions.push(
              or(
                like(aiModels.name, searchLower),
                like(aiModels.creator, searchLower),
                like(aiModels.category, searchLower)
              )
            )
          }

          // Build query
          let query = db.select().from(aiModels)
          if (conditions.length > 0) {
            query = query.where(and(...conditions)) as any
          }
          if (params?.limit) {
            query = query.limit(params.limit) as any
          }

          const apps = await query
          return apps.map(app => ({
            ...app,
            images: parseModelImages(app.images),
            trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
            tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
          }))
      }
    } catch (error) {
      console.error('Error fetching apps from database:', error)
      return []
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const searchParams = new URLSearchParams()
  
  if (params?.type) searchParams.set('type', params.type)
  if (params?.category) searchParams.set('category', params.category)
  if (params?.search) searchParams.set('search', params.search)
  if (params?.limit) searchParams.set('limit', params.limit.toString())

  const response = await fetch(`${API_BASE}/apps?${searchParams}`)
  if (!response.ok) {
    throw new Error('Failed to fetch apps')
  }
  return response.json()
}

export async function getApp(id: string): Promise<{
  app: App
  reviews: Review[]
  relatedApps: App[]
}> {
  // Use database directly when running on server-side
  if (isServerSide) {
    try {
      const appResult = await db.select().from(aiModels).where(eq(aiModels.id, id)).limit(1)
      if (!appResult.length) {
        throw new Error('AI Model not found')
      }
      
      const app = appResult[0]
      if (!app) {
        throw new Error('AI Model not found')
      }
      
      // Parse images and other JSON fields from database format
      const parsedApp = {
        ...app,
        images: parseModelImages(app.images),
        trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
        tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
      }
      
      const appReviews = await db.select().from(reviews).where(eq(reviews.modelId, id))
      const relatedApps = await db.select().from(aiModels)
        .where(and(
          eq(aiModels.category, app.category),
          ne(aiModels.id, id)
        ))
        .limit(4)
      
      // Parse images and other JSON fields for related apps too
      const parsedRelatedApps = relatedApps.map(relatedApp => ({
        ...relatedApp,
        images: parseModelImages(relatedApp.images),
        trainedWords: typeof relatedApp.trainedWords === 'string' ? JSON.parse(relatedApp.trainedWords || '[]') : relatedApp.trainedWords,
        tags: typeof relatedApp.tags === 'string' ? JSON.parse(relatedApp.tags || '[]') : relatedApp.tags
      }))
      
      return { app: parsedApp, reviews: appReviews, relatedApps: parsedRelatedApps }
    } catch (error) {
      console.error('Error fetching AI model from database:', error)
      throw error
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const response = await fetch(`${API_BASE}/apps/${id}`)
  if (!response.ok) {
    throw new Error('App not found')
  }
  return response.json()
}

export async function getCategories(): Promise<Category[]> {
  // Use database directly when running on server-side
  if (isServerSide) {
    try {
      return await db.select().from(categories)
    } catch (error) {
      console.error('Error fetching categories from database:', error)
      return []
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const response = await fetch(`${API_BASE}/categories`)
  if (!response.ok) {
    throw new Error('Failed to fetch categories')
  }
  return response.json()
}

export async function getCategory(id: string, params?: {
  page?: number
  limit?: number
  price?: string
  rating?: string
  sortBy?: string
  subcategory?: string
  search?: string
}): Promise<{
  category: Category
  apps: App[]
  featuredApps: App[]
  pagination: {
    currentPage: number
    totalPages: number
    totalItems: number
    itemsPerPage: number
    hasNextPage: boolean
    hasPrevPage: boolean
  }
}> {
  // Use database directly when running on server-side
  if (isServerSide) {
    try {
      const categoryResult = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
      if (!categoryResult.length) {
        throw new Error('Category not found')
      }

      const category = categoryResult[0]
      if (!category) {
        throw new Error('Category not found')
      }
      
      // Build conditions for filtering
      const conditions = [eq(aiModels.category, category.name)]

      // Rating filter
      if (params?.rating) {
        const minRating = parseFloat(params.rating.replace('+', ''))
        conditions.push(gte(aiModels.rating, minRating))
      }

      // Search functionality
      if (params?.search) {
        const searchLower = `%${params.search.toLowerCase()}%`
        conditions.push(
          or(
            like(aiModels.name, searchLower),
            like(aiModels.creator, searchLower),
            like(aiModels.description, searchLower)
          )!
        )
      }

      // Build query with conditions
      let query = db.select().from(aiModels)
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any
      }

      // Apply sorting
      switch (params?.sortBy || 'popularity') {
        case 'rating':
          query = query.orderBy(desc(aiModels.rating)) as any
          break
        case 'newest':
          query = query.orderBy(desc(aiModels.releaseDate), desc(aiModels.lastUpdated)) as any
          break
        case 'name':
          query = query.orderBy(asc(aiModels.name)) as any
          break
        case 'trending':
          query = query.orderBy(desc(aiModels.favoriteCount)) as any
          break
        case 'downloads':
          query = query.orderBy(desc(aiModels.favoriteCount)) as any
          break
        default: // popularity
          query = query.orderBy(desc(aiModels.favoriteCount), desc(aiModels.rating)) as any
      }

      // Get total count for pagination
      let countQuery = db.select({ count: count() }).from(aiModels)
      if (conditions.length > 0) {
        countQuery = countQuery.where(and(...conditions)) as any
      }
      const totalResult = await countQuery
      const total = totalResult[0]?.count || 0

      // Apply pagination
      const page = params?.page || 1
      const limit = params?.limit || 12
      const offset = (page - 1) * limit
      query = query.limit(limit).offset(offset) as any

      const categoryApps = await query
      const featuredAppsIds = ensureArray(category.featuredApps)
      const featuredApps = featuredAppsIds.length > 0 ? await db.select().from(aiModels).where(inArray(aiModels.id, featuredAppsIds)) : []
      
      // Parse images and other JSON fields for all apps
      const parsedCategoryApps = categoryApps.map(app => ({
        ...app,
        images: parseModelImages(app.images),
        trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
        tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
      }))
      
      const parsedFeaturedApps = featuredApps.map(app => ({
        ...app,
        images: parseModelImages(app.images),
        trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
        tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
      }))

      const totalPages = Math.ceil(total / limit)

      return { 
        category, 
        apps: parsedCategoryApps, 
        featuredApps: parsedFeaturedApps,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: total,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    } catch (error) {
      console.error('Error fetching category from database:', error)
      throw error
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', params.page.toString())
  if (params?.limit) searchParams.set('limit', params.limit.toString())
  if (params?.price) searchParams.set('price', params.price)
  if (params?.rating) searchParams.set('rating', params.rating)
  if (params?.sortBy) searchParams.set('sortBy', params.sortBy)
  if (params?.subcategory) searchParams.set('subcategory', params.subcategory)
  if (params?.search) searchParams.set('search', params.search)

  const response = await fetch(`${API_BASE}/categories/${id}?${searchParams}`)
  if (!response.ok) {
    throw new Error('Category not found')
  }
  return response.json()
}

export async function searchApps(params: {
  q: string
  category?: string
  price?: string
  rating?: string
  sortBy?: string
}): Promise<{
  results: App[]
  total: number
  query: string
}> {
  // Use database directly when running on server-side
  if (isServerSide) {
    try {
      const conditions = []

      // Search functionality
      const searchLower = `%${params.q.toLowerCase()}%`
      conditions.push(
        or(
          like(aiModels.name, searchLower),
          like(aiModels.creator, searchLower),
          like(aiModels.category, searchLower)
        )
      )

      // Apply filters
      if (params.category) {
        conditions.push(eq(aiModels.category, params.category))
      }

      if (params.rating) {
        const minRating = parseFloat(params.rating)
        conditions.push(gte(aiModels.rating, minRating))
      }

      // Build query with conditions and sorting
      let query = db.select().from(aiModels)
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any
      }

      // Apply sorting
      switch (params.sortBy) {
        case 'rating':
          query = query.orderBy(desc(aiModels.rating)) as any
          break
        case 'newest':
          query = query.orderBy(desc(aiModels.lastUpdated)) as any
          break
        case 'name':
          query = query.orderBy(asc(aiModels.name)) as any
          break
        default: // popularity
          query = query.orderBy(desc(aiModels.favoriteCount)) as any
      }

      const results = await query
      
      // Parse images and other JSON fields for search results
      const parsedResults = results.map(app => ({
        ...app,
        images: parseModelImages(app.images),
        trainedWords: typeof app.trainedWords === 'string' ? JSON.parse(app.trainedWords || '[]') : app.trainedWords,
        tags: typeof app.tags === 'string' ? JSON.parse(app.tags || '[]') : app.tags
      }))

      return {
        results: parsedResults,
        total: parsedResults.length,
        query: params.q
      }
    } catch (error) {
      console.error('Error searching apps from database:', error)
      return {
        results: [],
        total: 0,
        query: params.q
      }
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const searchParams = new URLSearchParams()
  searchParams.set('q', params.q)
  
  if (params.category) searchParams.set('category', params.category)
  if (params.price) searchParams.set('price', params.price)
  if (params.rating) searchParams.set('rating', params.rating)
  if (params.sortBy) searchParams.set('sortBy', params.sortBy)

  const response = await fetch(`${API_BASE}/search?${searchParams}`)
  if (!response.ok) {
    throw new Error('Search failed')
  }
  return response.json()
}

export async function getUserData(): Promise<{
  user: any
}> {
  // Use mock data directly when running on server-side
  if (isServerSide) {
    const { currentUser } = await import('./userData')
    return {
      user: currentUser
    }
  }

  // During runtime, use API routes
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3000/api'

  const response = await fetch(`${API_BASE}/user`)
  if (!response.ok) {
    throw new Error('Failed to fetch user data')
  }
  return response.json()
}
