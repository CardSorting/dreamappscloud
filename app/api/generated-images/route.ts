import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { generatedImages } from '@/db/schema'
import { getCurrentSession } from '@/lib/auth'
import { desc, eq } from 'drizzle-orm'
import crypto from 'crypto'

// GET /api/generated-images - Get user's generated images
export async function GET(_request: NextRequest) {
  try {
    console.log('Fetching generated images...')
    const session = await getCurrentSession()
    
    if (!session) {
      console.log('No session found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Session found:', { userId: session.user.id })

    const images = await db
      .select()
      .from(generatedImages)
      .where(eq(generatedImages.userId, session.user.id))
      .orderBy(desc(generatedImages.createdAt))

    console.log(`Found ${images.length} images for user ${session.user.id}`)
    return NextResponse.json({ images })
  } catch (error) {
    console.error('Error fetching generated images:', error)
    return NextResponse.json(
      { error: `Failed to fetch images: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    )
  }
}

// POST /api/generated-images - Create a new generated image
export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      console.log('No session found for POST')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      prompt,
      negativePrompt,
      imageUrl,
      imageBase64,
      model,
      width = 512,
      height = 512,
      samplingMethod = 'Euler a',
      samplingSteps = 20,
      cfgScale = 7,
      seed,
      isPublic = true
    } = body

    if (!prompt || (!imageUrl && !imageBase64) || !model) {
      return NextResponse.json(
        { error: 'Missing required fields: prompt, (imageUrl or imageBase64), model' },
        { status: 400 }
      )
    }

    // Import the image storage utility
    const { saveGeneratedImage, saveGeneratedImageFromBase64 } = await import('@/lib/imageStorage')
    
    let imagePath: string
    let filename: string

    try {
      // Save the image to public directory
      if (imageBase64) {
        const result = await saveGeneratedImageFromBase64(imageBase64, prompt, session.user.id)
        imagePath = result.imagePath
        filename = result.filename
      } else if (imageUrl) {
        const result = await saveGeneratedImage(imageUrl, prompt, session.user.id)
        imagePath = result.imagePath
        filename = result.filename
      } else {
        throw new Error('No image data provided')
      }
    } catch (imageError) {
      console.error('Error saving image:', imageError)
      return NextResponse.json(
        { error: 'Failed to save image file' },
        { status: 500 }
      )
    }

    const imageId = crypto.randomUUID()
    
    const newImage = await db.insert(generatedImages).values({
      id: imageId,
      userId: session.user.id,
      prompt,
      negativePrompt,
      imagePath,
      filename,
      model,
      width,
      height,
      samplingMethod,
      samplingSteps,
      cfgScale,
      seed,
      isPublic,
    }).returning()

    return NextResponse.json({ image: newImage[0] }, { status: 201 })
  } catch (error) {
    console.error('Error creating generated image:', error)
    return NextResponse.json(
      { error: 'Failed to create image' },
      { status: 500 }
    )
  }
}
