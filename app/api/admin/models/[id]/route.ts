import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, hasRole, DEFAULT_ROLES } from '@/lib/rbac'
import { parseModelImages } from '@/lib/types'
import { eq } from 'drizzle-orm'

interface RouteParams {
  params: { id: string }
}

// GET /api/admin/models/[id] - Get single model
export async function GET(request: NextRequest, { params }: RouteParams) {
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

    const { id } = await params

    const [model] = await db
      .select()
      .from(aiModels)
      .where(eq(aiModels.id, id))

    if (!model) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    // Parse JSON fields
    const parsedModel = {
      ...model,
      images: parseModelImages(model.images),
      tags: typeof model.tags === 'string' ? JSON.parse(model.tags) : model.tags,
      trainedWords: typeof model.trainedWords === 'string' ? JSON.parse(model.trainedWords) : model.trainedWords,
    }

    return NextResponse.json(parsedModel)

  } catch (error) {
    console.error('Error fetching model:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/admin/models/[id] - Update model
export async function PUT(request: NextRequest, { params }: RouteParams) {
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

    // Check if user is admin or superadmin (restricted from changing model type)
    const isAdmin = await hasRole(session.user.id, DEFAULT_ROLES.ADMIN)
    const isSuperAdmin = await hasRole(session.user.id, DEFAULT_ROLES.SUPER_ADMIN)
    const canChangeModelType = !isAdmin && !isSuperAdmin

    const { id } = await params
    const body = await request.json()

    // Check if model exists
    const [existingModel] = await db
      .select()
      .from(aiModels)
      .where(eq(aiModels.id, id))

    if (!existingModel) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    // Prepare update data
    const updateData: any = {
      updatedAt: new Date(),
    }

    // Only update provided fields
    if (body.name !== undefined) updateData.name = body.name
    if (body.creator !== undefined) updateData.creator = body.creator
    if (body.category !== undefined) updateData.category = body.category
    
    // Prevent model type changes for admin/superadmin users
    if (body.modelType !== undefined) {
      if (!canChangeModelType) {
        return NextResponse.json({ 
          error: 'Admin and Super Admin users cannot change model type' 
        }, { status: 403 })
      }
      updateData.modelType = body.modelType
    }
    
    if (body.baseModel !== undefined) updateData.baseModel = body.baseModel
    if (body.description !== undefined) updateData.description = body.description
    if (body.longDescription !== undefined) updateData.longDescription = body.longDescription
    if (body.version !== undefined) updateData.version = body.version
    if (body.modelPath !== undefined) updateData.modelPath = body.modelPath
    if (body.trainedWords !== undefined) updateData.trainedWords = JSON.stringify(body.trainedWords)
    if (body.tags !== undefined) updateData.tags = JSON.stringify(body.tags)
    if (body.images !== undefined) updateData.images = JSON.stringify(body.images)
    if (body.nsfw !== undefined) updateData.nsfw = Boolean(body.nsfw)
    if (body.isFeatured !== undefined) updateData.isFeatured = Boolean(body.isFeatured)
    if (body.isEditorChoice !== undefined) updateData.isEditorChoice = Boolean(body.isEditorChoice)
    if (body.isTrending !== undefined) updateData.isTrending = Boolean(body.isTrending)
    if (body.isNewRelease !== undefined) updateData.isNewRelease = Boolean(body.isNewRelease)
    if (body.releaseDate !== undefined) updateData.releaseDate = new Date(body.releaseDate)

    // Update model
    const [updatedModel] = await db
      .update(aiModels)
      .set(updateData)
      .where(eq(aiModels.id, id))
      .returning()

    if (!updatedModel) {
      return NextResponse.json(
        { error: 'Model not found or update failed' },
        { status: 404 }
      )
    }

    // Parse JSON fields for response
    const parsedModel = {
      ...updatedModel,
      images: parseModelImages(updatedModel.images),
      tags: updatedModel.tags ? JSON.parse(updatedModel.tags) : [],
      trainedWords: updatedModel.trainedWords ? JSON.parse(updatedModel.trainedWords) : [],
    }

    return NextResponse.json(parsedModel)

  } catch (error) {
    console.error('Error updating model:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/models/[id] - Delete model
export async function DELETE(request: NextRequest, { params }: RouteParams) {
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

    const { id } = await params

    // Check if model exists
    const [existingModel] = await db
      .select()
      .from(aiModels)
      .where(eq(aiModels.id, id))

    if (!existingModel) {
      return NextResponse.json({ error: 'Model not found' }, { status: 404 })
    }

    // Delete model
    await db
      .delete(aiModels)
      .where(eq(aiModels.id, id))

    return NextResponse.json({ message: 'Model deleted successfully' })

  } catch (error) {
    console.error('Error deleting model:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
