import { NextResponse, type NextRequest } from 'next/server';

/**
 * POST /api/generate
 * Proxy to Django backend for image generation with proper session handling
 */
export async function POST(request: NextRequest) {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');
    console.log('🍪 Received cookies:', sessionCookie);

    if (!sessionCookie) {
      console.log('❌ No cookies found in request');
      return NextResponse.json(
        { error: 'Authentication required for image generation' },
        { status: 401 }
      );
    }

    // Extract sessionid and csrftoken from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    const csrfTokenMatch = sessionCookie.match(/csrftoken=([^;]+)/);

    console.log('🔍 Session ID match:', sessionIdMatch);
    console.log('🔍 CSRF Token match:', csrfTokenMatch);

    if (!sessionIdMatch) {
      console.log('❌ No sessionid found in cookies:', sessionCookie);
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

    console.log('🍪 Using forwarded cookies:', forwardedCookies.join('; '));

    // Get request body
    const body = await request.json();

    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Forward request to Django backend with session cookie
    console.log(`🚀 Forwarding request to Django: ${djangoUrl}/api/generate/`);
    const response = await fetch(`${djangoUrl}/api/generate/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: forwardedCookies.join('; '),
      },
      body: JSON.stringify(body),
    });

    console.log(`📡 Django response status: ${response.status}`);
    console.log(
      `📡 Django response headers:`,
      Object.fromEntries(response.headers.entries())
    );

    // Get response data
    const data = await response.json();
    console.log('📄 Django response data:', data);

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
