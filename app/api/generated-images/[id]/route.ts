import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { generatedImages } from '@/db/schema'
import { getCurrentSession } from '@/lib/auth'
import { eq, and } from 'drizzle-orm'

interface RouteContext {
  params: Promise<{ id: string }>
}

// DELETE /api/generated-images/[id] - Delete a generated image
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Check if the image belongs to the user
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

    // Delete the image file first
    const { deleteGeneratedImage } = await import('@/lib/imageStorage')
    const imageRecord = image[0]
    if (!imageRecord) {
      return NextResponse.json({ error: 'Image record not found' }, { status: 404 })
    }
    const fileDeleted = await deleteGeneratedImage(imageRecord.filename)
    
    if (!fileDeleted) {
      console.warn(`Could not delete image file: ${imageRecord.filename}`)
    }

    // Delete the database record
    await db
      .delete(generatedImages)
      .where(
        and(
          eq(generatedImages.id, id),
          eq(generatedImages.userId, session.user.id)
        )
      )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting generated image:', error)
    return NextResponse.json(
      { error: 'Failed to delete image' },
      { status: 500 }
    )
  }
}
