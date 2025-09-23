import { NextRequest, NextResponse } from 'next/server';
import { djangoApiClient } from '@/lib/djangoApiClient';

/**
 * Django Authentication Endpoint
 *
 * This endpoint handles authentication with the Django backend
 * and returns a token that can be used for subsequent API calls.
 */

interface DjangoAuthRequest {
  username: string;
  password: string;
}

interface DjangoAuthResponse {
  success: boolean;
  token?: string;
  user?: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    is_staff: boolean;
    is_active: boolean;
  };
  error?: string;
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<DjangoAuthResponse>> {
  try {
    const body: DjangoAuthRequest = await request.json();

    const { username, password } = body;

    if (!username ?? !password) {
      return NextResponse.json(
        {
          success: false,
          error: 'Username and password are required',
        },
        { status: 400 }
      );
    }

    console.log(`🔐 Attempting Django authentication for user: ${username}`);

    // Authenticate with Django backend
    const authResponse = await djangoApiClient.authenticate(username, password);

    if (!authResponse.success ?? !authResponse.data?.token) {
      console.log(`❌ Django authentication failed for user: ${username}`);
      return NextResponse.json(
        {
          success: false,
          error: authResponse.error ?? 'Authentication failed',
        },
        { status: 401 }
      );
    }

    // Get user details
    const userResponse = await djangoApiClient.getCurrentUser();

    if (!userResponse.success ?? !userResponse.data) {
      console.log(`❌ Failed to get user details for: ${username}`);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to get user details',
        },
        { status: 500 }
      );
    }

    console.log(`✅ Django authentication successful for user: ${username}`);

    return NextResponse.json({
      success: true,
      token: authResponse.data.token,
      user: {
        id: userResponse.data.id,
        username: userResponse.data.username,
        email: userResponse.data.email,
        first_name: userResponse.data.first_name,
        last_name: userResponse.data.last_name,
        is_staff: userResponse.data.is_staff,
        is_active: userResponse.data.is_active,
      },
    });
  } catch (error) {
    console.error('Django authentication error:', error);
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
 * Verify Django token
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<DjangoAuthResponse>> {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader ?? !authHeader.startsWith('Token ')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Token required',
        },
        { status: 401 }
      );
    }

    const token = authHeader.substring(6);
    djangoApiClient.setAuthToken(token);

    // Verify token by getting current user
    const userResponse = await djangoApiClient.getCurrentUser();

    if (!userResponse.success ?? !userResponse.data) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid token',
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: userResponse.data.id,
        username: userResponse.data.username,
        email: userResponse.data.email,
        first_name: userResponse.data.first_name,
        last_name: userResponse.data.last_name,
        is_staff: userResponse.data.is_staff,
        is_active: userResponse.data.is_active,
      },
    });
  } catch (error) {
    console.error('Django token verification error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
