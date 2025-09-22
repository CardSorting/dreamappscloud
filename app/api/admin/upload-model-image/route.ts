import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// Directory for model images
const MODEL_IMAGES_DIR = join(process.cwd(), 'public', 'model-images')

// Ensure model images directory exists
if (!existsSync(MODEL_IMAGES_DIR)) {
  mkdir(MODEL_IMAGES_DIR, { recursive: true })
}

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

    const formData = await request.formData()
    const file = formData.get('image') as File

    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 })
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 })
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomString = Math.random().toString(36).substring(2, 15)
    const fileExtension = file.name.split('.').pop() || 'jpg'
    const filename = `model_${timestamp}_${randomString}.${fileExtension}`
    
    // Save file to model images directory
    const filepath = join(MODEL_IMAGES_DIR, filename)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    await writeFile(filepath, buffer)
    
    // Return the public URL
    const publicUrl = `/model-images/${filename}`
    
    return NextResponse.json({ 
      success: true,
      imageUrl: publicUrl,
      filename: filename
    })

  } catch (error) {
    console.error('Error uploading model image:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}
