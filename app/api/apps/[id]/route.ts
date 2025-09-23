import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get models from Django API
    const modelsResponse = await djangoApiClient.getModels();
    if (!modelsResponse.success ?? !modelsResponse.data) {
      return NextResponse.json(
        { error: 'Failed to fetch models' },
        { status: 500 }
      );
    }

    // Find the specific model
    const app = modelsResponse.data.find(model => model.id === id);
    if (!app) {
      return NextResponse.json(
        { error: 'AI Model not found' },
        { status: 404 }
      );
    }

    // Get related apps (same category, different model)
    const relatedApps = modelsResponse.data
      .filter(
        model => model.category?.name === app.category?.name && model.id !== id
      )
      .slice(0, 4);

    // For now, return empty reviews array since Django API doesn&apos;t have reviews endpoint
    // This would need to be implemented in Django if reviews are needed
    const appReviews: any[] = [];

    return NextResponse.json({
      app,
      reviews: appReviews,
      relatedApps,
    });
  } catch (error) {
    console.error('Error fetching AI model:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
