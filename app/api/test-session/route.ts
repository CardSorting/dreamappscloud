import { NextResponse, type NextRequest } from 'next/server';

/**
 * GET /api/test-session
 * Test endpoint to debug Django session authentication
 */
export async function GET(request: NextRequest) {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');
    console.log('🧪 Test session - Received cookies:', sessionCookie);

    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          error: 'No cookies found',
        },
        { status: 401 }
      );
    }

    // Extract sessionid and csrftoken from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    const csrfTokenMatch = sessionCookie.match(/csrftoken=([^;]+)/);

    console.log('🧪 Session ID match:', sessionIdMatch);
    console.log('🧪 CSRF Token match:', csrfTokenMatch);

    if (!sessionIdMatch) {
      return NextResponse.json(
        {
          success: false,
          error: 'No sessionid found in cookies',
          cookies: sessionCookie,
        },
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

    console.log('🧪 Using forwarded cookies:', forwardedCookies.join('; '));

    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Test session with Django backend
    console.log(
      `🧪 Testing session with Django: ${djangoUrl}/api/test-session/`
    );
    const response = await fetch(`${djangoUrl}/api/test-session/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: forwardedCookies.join('; '),
      },
    });

    console.log(`🧪 Django test response status: ${response.status}`);

    // Get response data
    const data = await response.json();
    console.log('🧪 Django test response data:', data);

    // Return the response with the same status code
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('🧪 Test session error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
