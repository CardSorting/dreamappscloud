import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';
import type { DjangoAIModel } from '@/lib/djangoSchema';
import { NextResponse, type NextRequest } from 'next/server';

// GET /api/models/[id] - Get a specific AI model from Django backend
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = await authenticateRequest(request);

    // Fetching AI model from Django backend

    // Set auth token if available
    if (auth) {
      djangoApiClient.setAuthToken(auth.djangoToken);
    }

    // Get all models from Django backend and find the specific one
    const djangoResponse = await djangoApiClient.getModels();

    if (djangoResponse.success && djangoResponse.data) {
      // Handle paginated response from Django
      const responseData = djangoResponse.data as
        | DjangoAIModel[]
        | { results: DjangoAIModel[] };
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

      // Find the specific model by slug
      const model = models.find(m => m.slug === id);

      if (!model) {
        return NextResponse.json({ error: 'Model not found' }, { status: 404 });
      }

      // Map Django field names to frontend field names
      const mappedModel = {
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
      };

      return NextResponse.json({
        model: mappedModel,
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
    console.error('Error fetching AI model:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
