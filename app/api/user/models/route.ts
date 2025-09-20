import { NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/session'
import { db } from '@/db'
import { userDownloads, aiModels } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

// Get user's downloaded/installed models
export async function GET() {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's downloaded models with model details
    const userModels = await db
      .select({
        download: userDownloads,
        model: aiModels
      })
      .from(userDownloads)
      .leftJoin(aiModels, eq(userDownloads.modelId, aiModels.id))
      .where(eq(userDownloads.userId, session.user.id))

    // Also include hardcoded models that are always available
    const hardcodedModels = [
      {
        download: null,
        model: {
          id: 'illustrious',
          name: 'Basic Model - Illustrious',
          description: 'High-quality anime-style generations',
          creator: 'System',
          category: 'Checkpoint',
          modelType: 'Checkpoint',
          baseModel: 'Stable Diffusion',
          version: '1.0',
          size: 'Built-in',
          images: [''],
          tags: 'anime, illustration, high-quality',
          rating: 4.8,
          downloadCount: 0,
          isInstalled: true,
          canRemove: false // System models cannot be removed
        }
      },
      {
        download: null,
        model: {
          id: 'juicy-majic',
          name: 'Juicy Majic 🍸 Illustrious - V4',
          description: 'Enhanced model with vibrant colors',
          creator: 'System',
          category: 'Checkpoint',
          modelType: 'Checkpoint',
          baseModel: 'Stable Diffusion',
          version: '4.0',
          size: 'Built-in',
          images: [''],
          tags: 'anime, illustration, vibrant, enhanced',
          rating: 4.9,
          downloadCount: 0,
          isInstalled: true,
          canRemove: false // System models cannot be removed
        }
      }
    ]

    // Combine user models with hardcoded models
    const allModels = [
      ...hardcodedModels,
      ...userModels.map(item => ({
        download: item.download,
        model: item.model ? {
          ...item.model,
          isInstalled: item.download?.isInstalled || false,
          canRemove: true // Downloaded models can be removed
        } : null
      })).filter(item => item.model !== null)
    ]

    return NextResponse.json({ models: allModels })
  } catch (error) {
    console.error('Error fetching user models:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Remove a model from user's collection
export async function DELETE(request: Request) {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { modelId } = await request.json()

    if (!modelId) {
      return NextResponse.json({ error: 'Model ID is required' }, { status: 400 })
    }

    // Prevent removal of system models
    if (modelId === 'illustrious' || modelId === 'juicy-majic') {
      return NextResponse.json({ error: 'Cannot remove system models' }, { status: 400 })
    }

    // Remove the model from user's downloads
    await db
      .delete(userDownloads)
      .where(
        and(
          eq(userDownloads.userId, session.user.id),
          eq(userDownloads.modelId, modelId)
        )
      )

    return NextResponse.json({ success: true, message: 'Model removed successfully' })
  } catch (error) {
    console.error('Error removing model:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
