import { NextResponse } from 'next/server'
import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { eq, like, and, or, gte, lt, desc, asc } from 'drizzle-orm'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  const category = searchParams.get('category')
  const rating = searchParams.get('rating')
  const sortBy = searchParams.get('sortBy') || 'popularity'

  if (!q) {
    return NextResponse.json({ error: 'Search query is required' }, { status: 400 })
  }

  try {
    let query = db.select().from(aiModels)
    const conditions = []

    // Search functionality
    const searchLower = `%${q.toLowerCase()}%`
    conditions.push(
      or(
        like(aiModels.name, searchLower),
        like(aiModels.creator, searchLower),
        like(aiModels.category, searchLower)
      )
    )

    // Apply filters
    if (category) {
      conditions.push(eq(aiModels.category, category))
    }


    if (rating) {
      const minRating = parseFloat(rating)
      conditions.push(gte(aiModels.rating, minRating))
    }

    // Apply all conditions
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

    const results = await query

    return NextResponse.json({
      results,
      total: results.length,
      query: q
    })
  } catch (error) {
    console.error('Error searching aiModels:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
