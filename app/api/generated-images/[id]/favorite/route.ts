import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { generatedImages } from '@/db/schema'
import { getCurrentSession } from '@/lib/auth'
import { eq, and, sql } from 'drizzle-orm'

interface RouteContext {
  params: Promise<{ id: string }>
}

// POST /api/generated-images/[id]/favorite - Toggle favorite status of a generated image
export async function POST(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Check if the image exists and belongs to the user
    const image = await db
      .select()
      .from(generatedImages)
      .where(
        and(
          eq(generatedImages.id, id),
          eq(generatedImages.userId, session.user.id)
        )
      )
      .limit(1)

    if (!image.length) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 })
    }

    // Toggle favorite status
    await db
      .update(generatedImages)
      .set({
        isFavorite: sql`NOT ${generatedImages.isFavorite}`,
        updatedAt: new Date()
      })
      .where(
        and(
          eq(generatedImages.id, id),
          eq(generatedImages.userId, session.user.id)
        )
      )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error toggling favorite for generated image:', error)
    return NextResponse.json(
      { error: 'Failed to toggle favorite' },
      { status: 500 }
    )
  }
}
