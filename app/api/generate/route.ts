import { NextResponse, type NextRequest } from 'next/server';

/**
 * POST /api/generate
 * Proxy to Django backend for image generation with proper session handling
 */
export async function POST(request: NextRequest) {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');

    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required for image generation' },
        { status: 401 }
      );
    }

    // Extract sessionid from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    if (!sessionIdMatch) {
      return NextResponse.json(
        { error: 'Invalid session cookie' },
        { status: 401 }
      );
    }

    const sessionId = sessionIdMatch[1];
    const cleanSessionCookie = `sessionid=${sessionId}`;

    // Get request body
    const body = await request.json();

    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Forward request to Django backend with session cookie
    const response = await fetch(`${djangoUrl}/api/generate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cleanSessionCookie,
      },
      body: JSON.stringify(body),
    });

    // Get response data
    const data = await response.json();

    // Return the response with the same status code
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Image generation proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
