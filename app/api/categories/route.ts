import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';
import { DjangoCategory } from '@/lib/djangoSchema';

// GET /api/categories - Get categories from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    // Categories can be accessed without authentication
    console.log(`🐍 Fetching categories from Django backend`);

    // Set auth token if available
    if (auth) {
      djangoApiClient.setAuthToken(auth.djangoToken);
    }

    // Get categories from Django backend using the API client
    const djangoResponse = await djangoApiClient.getCategories();

    if (djangoResponse.success && djangoResponse.data) {
      return NextResponse.json({
        categories: djangoResponse.data,
        count: djangoResponse.data.length,
        backend: 'django',
        source: 'django-backend',
        user: auth?.djangoUser.username ?? 'anonymous',
      });
    } else {
      console.error('❌ Django categories fetch failed:', djangoResponse.error);
      return NextResponse.json(
        {
          error: `Django backend error: ${djangoResponse.error}`,
          backend: 'django',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/categories - Create a new category (admin only)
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
    console.log(`🐍 Creating new category via Django backend`);

    // For now, redirect to Django backend for category creation
    return NextResponse.json(
      {
        message:
          'Please use Django backend /api/v1/categories/ endpoint for category creation',
        redirect: `${process.env.DJANGO_API_URL ?? 'http://localhost:8000'}/api/v1/categories/`,
      },
      { status: 301 }
    );
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
