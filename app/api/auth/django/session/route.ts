import { NextResponse, type NextRequest } from 'next/server';

interface DjangoSessionRequest {
  username: string;
  password: string;
}

interface DjangoSessionResponse {
  success: boolean;
  user?: {
    id: number;
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    is_staff: boolean;
    is_active: boolean;
  };
  expires?: string;
  error?: string;
}

/**
 * POST /api/auth/django/session
 * Authenticate user and create Django session
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<DjangoSessionResponse>> {
  try {
    const body: DjangoSessionRequest = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Username and password are required',
        },
        { status: 400 }
      );
    }

    console.warn(
      `🔐 Attempting Django session authentication for user: ${username}`
    );

    // Authenticate with Django backend using session-based authentication
    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // First, authenticate with Django to get session cookie
    const authResponse = await fetch(`${djangoUrl}/api/v1/auth/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });

    if (!authResponse.ok) {
      console.warn(`❌ Django authentication failed for user: ${username}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid username or password',
        },
        { status: 401 }
      );
    }

    // Get session cookies from Django response
    const setCookieHeader = authResponse.headers.get('set-cookie');
    console.warn(`🍪 Django set-cookie header: ${setCookieHeader}`);

    if (!setCookieHeader) {
      console.warn(
        `❌ No session cookie received from Django for user: ${username}`
      );
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create session',
        },
        { status: 500 }
      );
    }

    // Extract sessionid from the cookie header
    const sessionIdMatch = setCookieHeader.match(/sessionid=([^;]+)/);
    if (!sessionIdMatch) {
      console.warn(
        `❌ No sessionid found in Django response for user: ${username}`
      );
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create session',
        },
        { status: 500 }
      );
    }

    const sessionId = sessionIdMatch[1];
    const sessionCookie = `sessionid=${sessionId}`;
    console.warn(`🍪 Using session cookie: ${sessionCookie}`);

    // Get user details using the session
    const userResponse = await fetch(`${djangoUrl}/api/v1/user/`, {
      method: 'GET',
      headers: {
        Cookie: sessionCookie,
        'Content-Type': 'application/json',
      },
    });

    console.warn(`👤 User response status: ${userResponse.status}`);

    if (!userResponse.ok) {
      console.warn(`❌ Failed to get user details for: ${username}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to get user details',
        },
        { status: 500 }
      );
    }

    const userData = await userResponse.json();

    console.warn(
      `✅ Django session authentication successful for user: ${username}`
    );

    // Create response with session cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        is_staff: userData.is_staff,
        is_active: userData.is_active,
      },
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    });

    // Set Django session cookie in the response
    response.headers.set('Set-Cookie', sessionCookie);

    return response;
  } catch (error) {
    console.error('Django session authentication error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/auth/django/session
 * Check current Django session and get user info
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<DjangoSessionResponse>> {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');

    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: false,
          error: 'No session found',
        },
        { status: 401 }
      );
    }

    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Extract sessionid from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    if (!sessionIdMatch) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid session cookie',
        },
        { status: 401 }
      );
    }

    const sessionId = sessionIdMatch[1];
    const cleanSessionCookie = `sessionid=${sessionId}`;

    // Verify session with Django backend
    const userResponse = await fetch(`${djangoUrl}/api/v1/user/`, {
      method: 'GET',
      headers: {
        Cookie: cleanSessionCookie,
        'Content-Type': 'application/json',
      },
    });

    if (!userResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid session',
        },
        { status: 401 }
      );
    }

    const userData = await userResponse.json();

    return NextResponse.json({
      success: true,
      user: {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        first_name: userData.first_name,
        last_name: userData.last_name,
        is_staff: userData.is_staff,
        is_active: userData.is_active,
      },
      expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    });
  } catch (error) {
    console.error('Django session check error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/auth/django/session
 * Sign out and destroy Django session
 */
export async function DELETE(
  request: NextRequest
): Promise<NextResponse<DjangoSessionResponse>> {
  try {
    // Get Django session cookie from request
    const sessionCookie = request.headers.get('cookie');

    if (!sessionCookie) {
      return NextResponse.json(
        {
          success: true,
          error: 'No session to destroy',
        },
        { status: 200 }
      );
    }

    const djangoUrl =
      process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

    // Extract sessionid from the cookie header
    const sessionIdMatch = sessionCookie.match(/sessionid=([^;]+)/);
    if (sessionIdMatch) {
      const sessionId = sessionIdMatch[1];
      const cleanSessionCookie = `sessionid=${sessionId}`;

      // Sign out from Django backend
      await fetch(`${djangoUrl}/api/v1/auth/logout/`, {
        method: 'POST',
        headers: {
          Cookie: cleanSessionCookie,
          'Content-Type': 'application/json',
        },
      });
    }

    // Create response
    const response = NextResponse.json({
      success: true,
    });

    // Clear session cookie
    response.headers.set(
      'Set-Cookie',
      'sessionid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax'
    );

    return response;
  } catch (error) {
    console.error('Django session logout error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
