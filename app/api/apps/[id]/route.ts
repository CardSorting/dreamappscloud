import { NextResponse } from 'next/server'
import { db } from '@/db'
import { aiModels, reviews } from '@/db/schema'
import { eq, and, ne } from 'drizzle-orm'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const app = await db.select().from(aiModels).where(eq(aiModels.id, id)).limit(1)
    
    if (!app.length) {
      return NextResponse.json({ error: 'AI Model not found' }, { status: 404 })
    }

    const appReviews = await db.select().from(reviews).where(eq(reviews.modelId, id))
    const relatedApps = await db.select().from(aiModels)
      .where(and(
        eq(aiModels.category, app[0]!.category),
        ne(aiModels.id, id)
      ))
      .limit(4)

    return NextResponse.json({
      app: app[0]!,
      reviews: appReviews,
      relatedApps
    })
  } catch (error) {
    console.error('Error fetching AI model:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
