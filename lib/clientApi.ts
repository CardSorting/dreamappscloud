import { App, Category, Review } from '@/db/schema'

// Client-side API functions that use fetch instead of direct database access
export async function getApps(params?: {
  type?: 'featured' | 'top-charts' | 'new-releases'
  category?: string
  search?: string
  limit?: number
}): Promise<App[]> {
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3001/api'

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
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3001/api'

  const response = await fetch(`${API_BASE}/apps/${id}`)
  if (!response.ok) {
    throw new Error('App not found')
  }
  return response.json()
}

export async function getCategories(): Promise<Category[]> {
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3001/api'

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
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3001/api'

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
  const API_BASE = process.env.NODE_ENV === 'production' 
    ? 'https://your-domain.com/api' 
    : 'http://localhost:3001/api'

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
