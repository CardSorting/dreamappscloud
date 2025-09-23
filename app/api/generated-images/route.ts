import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'
import { FrontendGeneratedImage } from '@/lib/djangoSchema'

// GET /api/generated-images - Get user's generated images from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    console.log(`🐍 Fetching generated images for user: ${auth.djangoUser.username}`)
    
    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    // Get processing tasks from Django backend
    const djangoResponse = await djangoApiClient.getTasks(status)
    
    if (djangoResponse.success && djangoResponse.data) {
      // Transform Django tasks to frontend format
      let transformedImages: FrontendGeneratedImage[] = djangoResponse.data
        .filter(task => task.status === 'completed' && task.output_image_url)
        .slice(offset, offset + limit)
        .map(task => ({
          id: task.task_id,
          userId: task.user?.toString() || auth.userId,
          prompt: task.prompt,
          negativePrompt: task.negative_prompt,
          imagePath: `/api/django-image/${task.task_id}`,
          filename: `django_${task.task_id}.png`,
          model: task.model.toString(),
          width: task.width,
          height: task.height,
          samplingMethod: task.scheduler,
          samplingSteps: task.num_inference_steps,
          cfgScale: task.guidance_scale,
          seed: task.seed?.toString(),
          likes: 0, // Django doesn't have likes yet
          isPublic: true, // Default to public
          isFavorite: false, // Default to not favorite
          createdAt: new Date(task.created_at),
          updatedAt: new Date(task.completed_at || task.created_at),
          djangoTaskId: task.task_id,
          djangoTask: task
        }))

      return NextResponse.json({
        images: transformedImages,
        count: transformedImages.length,
        total: djangoResponse.data.filter(task => task.status === 'completed').length,
        backend: 'django',
        source: 'django-backend',
        user: auth.djangoUser.username
      })
    } else {
      console.error('❌ Django tasks fetch failed:', djangoResponse.error)
      return NextResponse.json({
        error: `Django backend error: ${djangoResponse.error}`,
        backend: 'django'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error fetching generated images:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/generated-images - Create a new generated image (redirects to generate-image)
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    // Redirect to the generate-image endpoint
    return NextResponse.json({
      message: 'Please use Django backend /api/generate/ endpoint for image generation',
      redirect: `${process.env.DJANGO_API_URL || 'http://localhost:8000'}/api/generate/`
    }, { status: 301 })

  } catch (error) {
    console.error('Error in generated images POST:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}