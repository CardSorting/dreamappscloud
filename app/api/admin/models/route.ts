import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { parseModelImages } from '@/lib/types'
import { eq, desc, asc, like, and, or } from 'drizzle-orm'

// GET /api/admin/models - List all models with admin controls
export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user has model management permissions
    const hasModelPermission = await hasPermission(session.user.id, PERMISSIONS.MODELS_MANAGE)
    if (!hasModelPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const offset = (page - 1) * limit

    // Build where conditions
    const whereConditions = []
    
    if (search) {
      whereConditions.push(
        or(
          like(aiModels.name, `%${search}%`),
          like(aiModels.creator, `%${search}%`),
          like(aiModels.description, `%${search}%`)
        )
      )
    }
    
    if (category && category !== 'all') {
      whereConditions.push(eq(aiModels.category, category))
    }

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined

    // Build order by
    let orderBy
    switch (sortBy) {
      case 'name':
        orderBy = sortOrder === 'desc' ? desc(aiModels.name) : asc(aiModels.name)
        break
      case 'creator':
        orderBy = sortOrder === 'desc' ? desc(aiModels.creator) : asc(aiModels.creator)
        break
      case 'rating':
        orderBy = sortOrder === 'desc' ? desc(aiModels.rating) : asc(aiModels.rating)
        break
      case 'createdAt':
      default:
        orderBy = sortOrder === 'desc' ? desc(aiModels.createdAt) : asc(aiModels.createdAt)
        break
    }

    // Fetch models
    const models = await db
      .select()
      .from(aiModels)
      .where(whereClause)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset)

    // Get total count for pagination
    const totalResult = await db
      .select({ count: aiModels.id })
      .from(aiModels)
      .where(whereClause)

    const total = totalResult.length

    // Parse JSON fields
    const parsedModels = models.map(model => ({
      ...model,
      images: parseModelImages(model.images),
      tags: typeof model.tags === 'string' ? JSON.parse(model.tags) : model.tags,
      trainedWords: typeof model.trainedWords === 'string' ? JSON.parse(model.trainedWords) : model.trainedWords,
    }))

    return NextResponse.json({
      models: parsedModels,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    })

  } catch (error) {
    console.error('Error fetching models:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/admin/models - Create new model
export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user has model management permissions
    const hasModelPermission = await hasPermission(session.user.id, PERMISSIONS.MODELS_MANAGE)
    if (!hasModelPermission) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['name', 'creator', 'category', 'modelType', 'baseModel', 'description']
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Generate unique ID
    const id = `model_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    // Prepare model data
    const modelData = {
      id,
      name: body.name,
      creator: body.creator,
      category: body.category,
      modelType: body.modelType,
      baseModel: body.baseModel,
      description: body.description,
      longDescription: body.longDescription || body.description,
      version: body.version || '1.0',
      modelPath: body.modelPath || null,
      trainedWords: JSON.stringify(body.trainedWords || []),
      tags: JSON.stringify(body.tags || []),
      images: JSON.stringify(body.images || []),
      rating: 0,
      ratingCount: 0,
      favoriteCount: 0,
      commentCount: 0,
      nsfw: Boolean(body.nsfw),
      isFeatured: Boolean(body.isFeatured),
      isEditorChoice: Boolean(body.isEditorChoice),
      isTrending: Boolean(body.isTrending),
      isNewRelease: Boolean(body.isNewRelease),
      releaseDate: body.releaseDate ? new Date(body.releaseDate) : new Date(),
    }

    // Insert model
    const [newModel] = await db
      .insert(aiModels)
      .values(modelData)
      .returning()

    if (!newModel) {
      return NextResponse.json(
        { error: 'Failed to create model' },
        { status: 500 }
      )
    }

    // Parse JSON fields for response
    const parsedModel = {
      ...newModel,
      images: parseModelImages(newModel.images),
      tags: newModel.tags ? JSON.parse(newModel.tags) : [],
      trainedWords: newModel.trainedWords ? JSON.parse(newModel.trainedWords) : [],
    }

    return NextResponse.json(parsedModel, { status: 201 })

  } catch (error) {
    console.error('Error creating model:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
