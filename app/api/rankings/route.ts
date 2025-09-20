import { NextResponse } from 'next/server'
import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { eq, desc, and, gte } from 'drizzle-orm'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get('type') || 'popular'
  const limit = parseInt(searchParams.get('limit') || '10')

  try {
    let query = db.select().from(aiModels)

    switch (type) {
      case 'popular':
        // Most popular based on popularity score and download count
        query = query.orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'rated':
        // Highest rated aiModels
        query = query.orderBy(desc(aiModels.rating), desc(aiModels.ratingCount)) as any
        break
      
      case 'featured':
        // Featured aiModels
        query = query
          .where(eq(aiModels.isFeatured, true))
          .orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'trending':
        // Trending aiModels
        query = query
          .where(eq(aiModels.isTrending, true))
          .orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'new':
        // New releases
        query = query
          .where(eq(aiModels.isNewRelease, true))
          .orderBy(desc(aiModels.releaseDate)) as any
        break
      
      case 'free':
        // All models are free, so just order by download count
        query = query
          .orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'editor-choice':
        // Editor's choice aiModels
        query = query
          .where(eq(aiModels.isEditorChoice, true))
          .orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'weekly-downloads':
        // Apps with most weekly downloads
        query = query.orderBy(desc(aiModels.downloadCount)) as any
        break
      
      case 'monthly-downloads':
        // Apps with most monthly downloads
        query = query.orderBy(desc(aiModels.downloadCount)) as any
        break
      
      default:
        query = query.orderBy(desc(aiModels.downloadCount)) as any
    }

    const results = await query.limit(limit)
    
    return NextResponse.json({
      type,
      results,
      total: results.length
    })
  } catch (error) {
    console.error('Error fetching rankings:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
