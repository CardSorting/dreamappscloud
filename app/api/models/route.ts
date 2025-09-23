import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';
import type { DjangoAIModel } from '@/lib/djangoSchema';
import { NextResponse, type NextRequest } from 'next/server';

// GET /api/models - Get AI models from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    // Models can be accessed without authentication for public browsing
    // but authenticated users get additional data

    const { searchParams } = new URL(request.url);
    const architecture = searchParams.get('architecture');
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const trending = searchParams.get('trending');
    const limit = parseInt(searchParams.get('limit') ?? '50', 10);
    const offset = parseInt(searchParams.get('offset') ?? '0', 10);

    console.log(`🐍 Fetching AI models from Django backend`);

    // Set auth token if available
    if (auth) {
      djangoApiClient.setAuthToken(auth.djangoToken);
    }

    // Get models from Django backend
    const djangoResponse = await djangoApiClient.getModels(
      architecture ?? undefined
    );

    if (djangoResponse.success && djangoResponse.data) {
      // Handle paginated response from Django
      const responseData = djangoResponse.data as any;
      let models: DjangoAIModel[] = [];

      if (Array.isArray(responseData)) {
        // Direct array response
        models = responseData;
      } else if (responseData.results && Array.isArray(responseData.results)) {
        // Paginated response
        models = responseData.results;
      } else {
        console.error('Unexpected Django response format:', responseData);
        throw new Error('Invalid response format from Django backend');
      }

      // Apply filters
      if (category) {
        models = models.filter(model => model.category?.name === category);
      }
      if (featured === 'true') {
        models = models.filter(model => model.is_featured);
      }
      if (trending === 'true') {
        models = models.filter(model => model.is_trending);
      }

      // Apply pagination
      const paginatedModels = models.slice(offset, offset + limit);

      // Map Django field names to frontend field names
      const mappedModels = paginatedModels.map(model => ({
        ...model,
        trainedWords: model.trained_words, // Map snake_case to camelCase
        ratingCount: model.rating_count,
        favoriteCount: model.favorite_count,
        commentCount: model.comment_count,
        isFeatured: model.is_featured,
        isEditorChoice: model.is_editor_choice,
        isTrending: model.is_trending,
        isNewRelease: model.is_new_release,
        releaseDate: model.release_date,
        lastUpdated: model.last_updated,
        createdAt: model.created_at,
        updatedAt: model.updated_at,
        modelType: model.model_type,
        baseModel: model.base_model,
        longDescription: model.long_description,
        modelPath: model.file_path,
      }));

      return NextResponse.json({
        models: mappedModels,
        count: mappedModels.length,
        total: models.length,
        backend: 'django',
        source: 'django-backend',
        user: auth?.djangoUser.username ?? 'anonymous',
      });
    }
    console.error('❌ Django models fetch failed:', djangoResponse.error);
    return NextResponse.json(
      {
        error: `Django backend error: ${djangoResponse.error}`,
        backend: 'django',
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Error fetching AI models:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/models - Create a new AI model (admin only)
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized - Django token required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log(`🐍 Creating new AI model via Django backend`);

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Create model via Django backend
    const djangoResponse = await djangoApiClient.createModel(body);

    if (djangoResponse.success && djangoResponse.data) {
      return NextResponse.json(
        {
          model: djangoResponse.data,
          message: 'Model created successfully',
          backend: 'django',
        },
        { status: 201 }
      );
    }
    console.error('❌ Django model creation failed:', djangoResponse.error);
    return NextResponse.json(
      {
        error: `Django backend error: ${djangoResponse.error}`,
        backend: 'django',
      },
      { status: 500 }
    );
  } catch (error) {
    console.error('Error creating AI model:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
