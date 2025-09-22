import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { db } from '@/db'
import { generatedImages } from '@/db/schema'
import crypto from 'crypto'
import { getQueueManager, JobPriority, GenerationParams } from '@/lib/queue'

// Interface for request parameters (extends GenerationParams)
interface RequestParams extends GenerationParams {
  priority?: JobPriority
  useQueue?: boolean
}

// Import the DreamFast bridge for direct processing
import { dreamfastBridge } from '@/lib/dreamfastBridge'

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      console.log('No valid authentication found for image generation')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    // Get available models to determine default (non-blocking with cache)
    const availableModels = await dreamfastBridge.listAvailableModels()
    const fallbackModelName = Object.values(availableModels.available_models)
      .find((model: any) => model.is_fallback)?.name ||
      Object.keys(availableModels.available_models)[0] ||
      'GALFreak' // Ultimate fallback

    let {
      prompt,
      negativePrompt,
      width = 512,
      height = 512,
      samplingMethod = 'Euler a',
      samplingSteps = 20,
      cfgScale = 7,
      seed,
      model = fallbackModelName,
      isPublic = true,
      priority = JobPriority.NORMAL,
      useQueue = true
    }: RequestParams & { isPublic?: boolean } = body

    if (!prompt) {
      return NextResponse.json(
        { error: 'Missing required field: prompt' },
        { status: 400 }
      )
    }

    // Validate that the requested model exists
    if (model && !availableModels.available_models[model]) {
      const availableModelNames = Object.keys(availableModels.available_models)
      return NextResponse.json(
        { 
          error: `Model '${model}' not found. Available models: ${availableModelNames.join(', ')}`,
          availableModels: availableModelNames
        },
        { status: 400 }
      )
    }

    // Special handling for novaFurryXL model - inject specific prompts
    if (model === 'DreamFur') {
      const furryPromptPrefix = 'masterpiece, best quality, amazing quality, very aesthetic, high resolution, ultra-detailed, absurdres, newest, scenery, furry, anthro'
      const furryPromptSuffix = 'BREAK, detailed background, detailed hair, depth of field, detailed fluffy fur, photorealistic details, volumetric lighting'
      
      // Inject the furry-specific prompt structure
      prompt = `${furryPromptPrefix}, ${prompt}, ${furryPromptSuffix}`
      
      // Set the negative prompt for furry model
      negativePrompt = 'human, multiple tails, modern, recent, old, oldest, graphic, cartoon, text, painting, crayon, graphite, abstract, glitch, deformed, mutated, ugly, disfigured, long body, lowres, bad anatomy, bad hands, missing fingers, extra digits, fewer digits, cropped, very displeasing, (worst quality, bad quality:1.2), bad anatomy, sketch, jpeg artifacts, signature, watermark, username, simple background, conjoined, bad ai-generated'
      
      console.log('🐺 Applied novaFurryXL-specific prompt injection')
    }

    console.log('🎨 Starting image generation...')
    console.log(`📝 Prompt: ${prompt}`)
    console.log(`🚫 Negative Prompt: ${negativePrompt}`)
    console.log(`📐 Dimensions: ${width}x${height}`)
    console.log(`🤖 Model: ${model}`)
    console.log(`⚡ Using queue: ${useQueue}`)

    try {
      if (useQueue) {
        // Use queue system for better resource management
        const queueManager = getQueueManager()
        
        // Create job parameters with proper types
        const jobParams: GenerationParams = {
          prompt,
          width,
          height,
          samplingMethod,
          samplingSteps,
          cfgScale,
          model
        }
        
        // Add optional parameters only if they exist
        if (negativePrompt) {
          jobParams.negativePrompt = negativePrompt
        }
        if (seed) {
          jobParams.seed = seed
        }

        // Add job to queue
        const jobId = await queueManager.addJob(
          jobParams,
          {
            userId: auth.userId,
            sessionId: auth.userId, // Use user ID as session identifier
            isPublic
          },
          priority
        )

        console.log(`📋 Job ${jobId} added to queue`)

        // Return job information immediately
        const queueStats = await queueManager.getStats()
        return NextResponse.json({
          jobId,
          status: 'queued',
          message: 'Image generation job added to queue',
          estimatedWaitTime: queueManager.getEstimatedWaitTime(jobId),
          queuePosition: queueStats.pendingJobs
        }, { status: 202 })
      } else {
        // Direct processing (legacy mode)
        const result = await dreamfastBridge.generateImage({
          prompt,
          negativePrompt,
          width,
          height,
          samplingMethod,
          samplingSteps,
          cfgScale,
          seed,
          modelName: model
        })

        if (!result.success) {
          throw new Error(result.error || 'Image generation failed')
        }

        // Extract filename from the generated path
        const filename = result.imagePath!.split('/').pop() || `generated_${Date.now()}.png`
        
        // Convert absolute path to public path for serving
        const publicPath = result.imagePath!.replace(process.cwd() + '/public', '')

        const imageId = crypto.randomUUID()
        
        // Save to database
        const newImage = await db.insert(generatedImages).values({
          id: imageId,
          userId: auth.userId,
          prompt,
          negativePrompt,
          imagePath: publicPath,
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

        console.log('✅ Image generation completed successfully (direct)')

        return NextResponse.json({ 
          image: newImage[0],
          message: 'Image generated successfully using DreamFast pipeline',
          stats: result.stats
        }, { status: 201 })
      }

    } catch (generationError) {
      console.error('Error during image generation:', generationError)
      return NextResponse.json(
        { error: 'Failed to generate image' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Error in image generation endpoint:', error)
    return NextResponse.json(
      { error: 'Failed to process image generation request' },
      { status: 500 }
    )
  }
}

// GET endpoint to check the status of the generation service and queue
export async function GET() {
  try {
    const availability = await dreamfastBridge.checkAvailability()
    const queueManager = getQueueManager()
    const queueStats = await queueManager.getStats()
    const queueHealth = await queueManager.getHealth()

    // Get available models from cache (non-blocking)
    const availableModels = dreamfastBridge.getCachedModels()

    if (availability.available) {
      return NextResponse.json({
        status: 'ready',
        pipeline: 'dreamfast',
        model: 'Hot-swappable models',
        available: true,
        availableModels: availableModels.available_models,
        modelCount: availableModels.model_count,
        modelDirectory: availableModels.model_directory,
        features: [
          'Hot model switching',
          'Optimized streaming pipeline',
          '88.8% loading improvement',
          '2.695s loading time',
          '95% quality preservation',
          '581MB memory usage',
          'Queue-based job processing',
          'Worker pool management',
          'Priority job handling'
        ],
        queue: {
          healthy: queueHealth.healthy,
          stats: queueStats,
          issues: queueHealth.issues
        }
      })
    } else {
      // Even when unavailable, show the fallback model that would be used
      const fallbackModel = Object.values(availableModels.available_models)
        .find((model: any) => model.is_fallback)?.name ||
        Object.keys(availableModels.available_models)[0] ||
        'No models available'

      return NextResponse.json({
        status: 'unavailable',
        pipeline: 'dreamfast',
        model: fallbackModel,
        available: false,
        error: availability.error,
        fallback: 'Using mock generation',
        queue: {
          healthy: queueHealth.healthy,
          stats: queueStats,
          issues: queueHealth.issues
        }
      }, { status: 503 })
    }
  } catch (error) {
    console.error('Error checking generation service status:', error)
    return NextResponse.json(
      { error: 'Failed to check service status' },
      { status: 500 }
    )
  }
}
