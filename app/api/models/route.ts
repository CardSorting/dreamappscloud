import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'
import { FrontendAIModel } from '@/lib/djangoSchema'

// GET /api/models - Get all models from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const modelType = searchParams.get('modelType')

    console.log('🐍 Fetching models from Django backend')
    
    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    // Map frontend category to Django architecture
    const architecture = category === 'anime' ? 'sd15' : 
                        category === 'realistic' ? 'sdxl' : 
                        category === 'furry' ? 'vpred' : undefined
    
    const djangoResponse = await djangoApiClient.getModels(architecture)
    
    if (djangoResponse.success && djangoResponse.data) {
      // Transform Django models to frontend format
      let transformedModels: FrontendAIModel[] = djangoResponse.data.map(djangoModel => ({
        id: djangoModel.id.toString(),
        name: djangoModel.name,
        creator: 'Django Backend',
        category: djangoModel.architecture.name,
        modelType: 'Checkpoint',
        baseModel: djangoModel.architecture.display_name,
        description: `${djangoModel.architecture.display_name} model`,
        longDescription: `AI model for ${djangoModel.architecture.display_name} architecture. File size: ${djangoModel.file_size_gb}GB.`,
        version: '1.0',
        modelPath: djangoModel.file_path,
        images: [], // Django models don't have preview images
        tags: [],
        trainedWords: [],
        rating: 4.5,
        ratingCount: 0,
        favoriteCount: 0,
        commentCount: 0,
        nsfw: false,
        isFeatured: djangoModel.is_fallback,
        isEditorChoice: djangoModel.is_fallback,
        isTrending: false,
        isNewRelease: false,
        releaseDate: new Date(djangoModel.created_at),
        lastUpdated: new Date(djangoModel.updated_at),
        createdAt: new Date(djangoModel.created_at),
        updatedAt: new Date(djangoModel.updated_at),
        // Django-specific fields
        djangoModel: {
          architecture: djangoModel.architecture,
          recommendedResolutions: djangoModel.recommended_resolutions,
          recommendedCfg: djangoModel.recommended_cfg,
          recommendedSteps: djangoModel.recommended_steps,
          recommendedSamplers: djangoModel.recommended_samplers,
          predictionType: djangoModel.prediction_type,
          defaultPrompts: djangoModel.default_prompts,
          loadingTimeSeconds: djangoModel.loading_time_seconds,
          memoryUsageMb: djangoModel.memory_usage_mb
        }
      }))

      // Apply search filter if provided
      if (search) {
        const searchLower = search.toLowerCase()
        transformedModels = transformedModels.filter(model => 
          model.name.toLowerCase().includes(searchLower) ||
          model.description.toLowerCase().includes(searchLower) ||
          model.baseModel.toLowerCase().includes(searchLower)
        )
      }

      // Apply model type filter if provided
      if (modelType) {
        transformedModels = transformedModels.filter(model => 
          model.modelType.toLowerCase() === modelType.toLowerCase()
        )
      }

      return NextResponse.json({
        models: transformedModels,
        count: transformedModels.length,
        backend: 'django',
        source: 'django-backend',
        user: auth.djangoUser.username
      })
    } else {
      console.error('❌ Django models fetch failed:', djangoResponse.error)
      return NextResponse.json({
        error: `Django backend error: ${djangoResponse.error}`,
        backend: 'django'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error fetching Django models:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}