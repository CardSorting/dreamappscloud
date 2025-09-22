import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'
import { DjangoGenerationRequest } from '@/lib/djangoSchema'

// Interface for request parameters
interface RequestParams {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  samplingMethod?: string
  samplingSteps?: number
  cfgScale?: number
  seed?: string
  model?: string
  isPublic?: boolean
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      console.log('Django authentication required for image generation')
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const body = await request.json()
    
    const {
      prompt,
      negativePrompt,
      width = 512,
      height = 512,
      samplingMethod = 'DPM++ 2M',
      samplingSteps = 20,
      cfgScale = 7,
      seed,
      model,
      isPublic = true
    }: RequestParams = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Missing required field: prompt' },
        { status: 400 }
      )
    }

    console.log('🎨 Starting Django image generation...')
    console.log(`📝 Prompt: ${prompt}`)
    console.log(`🚫 Negative Prompt: ${negativePrompt}`)
    console.log(`📐 Dimensions: ${width}x${height}`)
    console.log(`🤖 Model: ${model || 'default'}`)
    console.log(`👤 User: ${auth.djangoUser.username}`)

    // Set the Django token for the API client
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    const djangoRequest: DjangoGenerationRequest = {
      prompt,
      width,
      height,
      steps: samplingSteps,
      cfg_scale: cfgScale,
      scheduler: samplingMethod,
      enable_waifu2x: true,
      waifu2x_method: 'modern_ai',
      waifu2x_scale: 2.0,
      waifu2x_noise_level: 1,
      waifu2x_style: 'art',
      waifu2x_tta: false
    }

    // Add optional parameters only if they exist
    if (negativePrompt) {
      djangoRequest.negative_prompt = negativePrompt
    }
    if (seed) {
      djangoRequest.seed = parseInt(seed.toString())
    }
    if (model) {
      djangoRequest.model_name = model
    }

    const djangoResponse = await djangoApiClient.generateImage(djangoRequest)
    
    if (djangoResponse.success && djangoResponse.data) {
      console.log('✅ Django backend generation successful')
      
      return NextResponse.json({
        taskId: djangoResponse.data.task_id,
        status: djangoResponse.data.status,
        message: djangoResponse.data.message,
        backend: 'django',
        user: auth.djangoUser.username
      }, { status: 202 })
    } else {
      console.error('❌ Django backend generation failed:', djangoResponse.error)
      return NextResponse.json(
        { error: `Django backend error: ${djangoResponse.error}` },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Error in Django image generation endpoint:', error)
    return NextResponse.json(
      { error: 'Failed to process image generation request' },
      { status: 500 }
    )
  }
}

// GET endpoint to check Django backend status
export async function GET() {
  try {
    const healthResponse = await djangoApiClient.healthCheck()
    
    if (healthResponse.success && healthResponse.data) {
      return NextResponse.json({
        status: 'ready',
        backend: 'django',
        available: true,
        models: {
          total: healthResponse.data.models?.total || 0,
          active: healthResponse.data.models?.active || 0
        },
        pipelines: {
          total: healthResponse.data.pipelines?.total || 0,
          ready: healthResponse.data.pipelines?.ready || 0
        },
        queue: {
          size: healthResponse.data.queue?.size || 0
        },
        features: [
          'Django backend integration',
          'Celery task processing',
          'Waifu2x enhancement',
          'Model management',
          'User authentication'
        ]
      })
    } else {
      return NextResponse.json({
        status: 'unavailable',
        backend: 'django',
        available: false,
        error: healthResponse.error || 'Django backend not responding'
      }, { status: 503 })
    }
  } catch (error) {
    console.error('Error checking Django backend status:', error)
    return NextResponse.json(
      { error: 'Failed to check Django backend status' },
      { status: 500 }
    )
  }
}