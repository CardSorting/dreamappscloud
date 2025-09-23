import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q');

    if (!q) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    console.log(`🐍 Searching via Django backend for: ${q}`);

    // Set auth token if available
    if (auth) {
      djangoApiClient.setAuthToken(auth.djangoToken);
    }

    // Search using Django backend
    const searchResponse = await djangoApiClient.search(q);

    if (searchResponse.success && searchResponse.data) {
      return NextResponse.json({
        results: searchResponse.data.models,
        categories: searchResponse.data.categories,
        reviews: searchResponse.data.reviews,
        total: searchResponse.data.total_results,
        query: searchResponse.data.query,
        backend: 'django',
        source: 'django-backend',
        user: auth?.djangoUser.username ?? 'anonymous',
      });
    } else {
      console.error('❌ Django search failed:', searchResponse.error);
      return NextResponse.json(
        {
          error: `Django backend error: ${searchResponse.error}`,
          backend: 'django',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error searching:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
