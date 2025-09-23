import { NextResponse, type NextRequest } from 'next/server';

/**
 * GET /api/jobs/[id]
 * Proxy to Django backend for task status with proper session handling
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');

    if (!sessionCookie) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Extract sessionid and csrftoken from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    const csrfTokenMatch = sessionCookie.match(/csrftoken=([^;]+)/);

    if (!sessionIdMatch) {
      return NextResponse.json(
        { error: 'Invalid session cookie' },
        { status: 401 }
      );
    }

    const sessionId = sessionIdMatch[1];
    const csrfToken = csrfTokenMatch ? csrfTokenMatch[1] : '';

    // Forward all relevant cookies to Django
    const forwardedCookies = [`sessionid=${sessionId}`];
    if (csrfToken) {
      forwardedCookies.push(`csrftoken=${csrfToken}`);
    }

    const taskId = params.id;
    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Forward request to Django backend with session cookie
    const response = await fetch(`${djangoUrl}/api/task/${taskId}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: forwardedCookies.join('; '),
      },
    });

    // Get response data
    const data = await response.json();

    // Return the response with the same status code
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Task status proxy error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
