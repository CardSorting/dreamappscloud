import { NextResponse } from 'next/server'
import { db } from '@/db'
import { categories, aiModels } from '@/db/schema'
import { eq, inArray, and, or, like, gte, lt, desc, asc, count } from 'drizzle-orm'
import { ensureArray } from '@/lib/jsonUtils'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const rating = searchParams.get('rating')
    const sortBy = searchParams.get('sortBy') || 'popularity'
    const subcategory = searchParams.get('subcategory')
    const search = searchParams.get('search')

    const category = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    
    if (!category.length) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // Build conditions for filtering
    const conditions = [eq(aiModels.category, category[0]!.name)]


    // Rating filter
    if (rating) {
      const minRating = parseFloat(rating.replace('+', ''))
      conditions.push(gte(aiModels.rating, minRating))
    }

    // Search functionality
    if (search) {
      const searchLower = `%${search.toLowerCase()}%`
      conditions.push(
        or(
          like(aiModels.name, searchLower),
          like(aiModels.creator, searchLower),
          like(aiModels.description, searchLower)
        )!
      )
    }

    // Subcategory filter (using tags for now)
    if (subcategory) {
      // This would need to be implemented based on your subcategory logic
      // For now, we'll skip this filter
    }

    // Build query with conditions
    let query = db.select().from(aiModels)
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any
    }

    // Apply sorting
    switch (sortBy) {
      case 'rating':
        query = query.orderBy(desc(aiModels.rating), desc(aiModels.rating)) as any
        break
      case 'newest':
        query = query.orderBy(desc(aiModels.releaseDate), desc(aiModels.lastUpdated)) as any
        break
      case 'name':
        query = query.orderBy(asc(aiModels.name)) as any
        break
      case 'trending':
        query = query.orderBy(desc(aiModels.downloadCount)) as any
        break
      case 'downloads':
        query = query.orderBy(desc(aiModels.downloadCount)) as any
        break
      default: // popularity
        query = query.orderBy(desc(aiModels.downloadCount), desc(aiModels.downloadCount)) as any
    }

    // Get total count for pagination
    let countQuery = db.select({ count: count() }).from(aiModels)
    if (conditions.length > 0) {
      countQuery = countQuery.where(and(...conditions)) as any
    }
    const totalResult = await countQuery
    const total = totalResult[0]?.count || 0

    // Apply pagination
    const offset = (page - 1) * limit
    query = query.limit(limit).offset(offset) as any

    const categoryApps = await query
    const featuredAppsIds = ensureArray(category[0]!.featuredApps)
    const featuredApps = featuredAppsIds.length > 0 ? await db.select().from(aiModels).where(inArray(aiModels.id, featuredAppsIds)) : []

    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      category: category[0]!,
      aiModels: categoryApps,
      featuredApps,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('Error fetching category:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
