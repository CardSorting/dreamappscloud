import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { parseModelImages } from '@/lib/types'
import { eq, like, or, and } from 'drizzle-orm'

// GET /api/models - Get all models with images
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const modelType = searchParams.get('modelType')

    // Build the query with conditions
    let models
    if (search || category || modelType) {
      const conditions = []
      
      if (search) {
        conditions.push(
          or(
            like(aiModels.name, `%${search}%`),
            like(aiModels.description, `%${search}%`),
            like(aiModels.creator, `%${search}%`)
          )
        )
      }

      if (category) {
        conditions.push(eq(aiModels.category, category))
      }

      if (modelType) {
        conditions.push(eq(aiModels.modelType, modelType))
      }

      models = await db
        .select()
        .from(aiModels)
        .where(conditions.length === 1 ? conditions[0] : and(...conditions))
    } else {
      models = await db.select().from(aiModels)
    }

    // Parse JSON fields and format for frontend
    const parsedModels = models.map(model => ({
      id: model.id,
      name: model.name,
      creator: model.creator,
      category: model.category,
      modelType: model.modelType,
      baseModel: model.baseModel,
      description: model.description,
      longDescription: model.longDescription,
      version: model.version,
      modelPath: model.modelPath,
      images: parseModelImages(model.images),
      tags: typeof model.tags === 'string' ? JSON.parse(model.tags) : model.tags,
      trainedWords: typeof model.trainedWords === 'string' ? JSON.parse(model.trainedWords) : model.trainedWords,
      rating: model.rating,
      ratingCount: model.ratingCount,
      favoriteCount: model.favoriteCount,
      commentCount: model.commentCount,
      nsfw: model.nsfw,
      isFeatured: model.isFeatured,
      isEditorChoice: model.isEditorChoice,
      isTrending: model.isTrending,
      isNewRelease: model.isNewRelease,
      releaseDate: model.releaseDate,
      lastUpdated: model.lastUpdated,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt
    }))

    return NextResponse.json({
      models: parsedModels,
      count: parsedModels.length
    })

  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
