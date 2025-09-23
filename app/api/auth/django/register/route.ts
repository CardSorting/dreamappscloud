import { NextRequest, NextResponse } from 'next/server';

interface DjangoRegisterRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
}

interface DjangoRegisterResponse {
  success: boolean;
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

/**
 * POST /api/auth/django/register
 * Register a new user with Django backend
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<DjangoRegisterResponse>> {
  try {
    const body: DjangoRegisterRequest = await request.json();
    const { username, email, first_name, last_name, password } = body;

    // Validate required fields
    if (!username ?? !email ?? (!first_name || !last_name || !password)) {
      return NextResponse.json(
        {
          success: false,
          error: 'All fields are required',
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a valid email address',
        },
        { status: 400 }
      );
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          error: 'Password must be at least 8 characters long',
        },
        { status: 400 }
      );
    }

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        },
        { status: 400 }
      );
    }

    // Validate username format
    if (username.length < 3) {
      return NextResponse.json(
        {
          success: false,
          error: 'Username must be at least 3 characters long',
        },
        { status: 400 }
      );
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Username can only contain letters, numbers, and underscores',
        },
        { status: 400 }
      );
    }

    console.log(
      `🔐 Attempting Django user registration for: ${username} (${email})`
    );

    // Register user with Django backend
    const djangoUrl = process.env.DJANGO_API_URL ?? 'http://localhost:8000';

    const registerResponse = await fetch(`${djangoUrl}/api/v1/auth/register/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        email,
        first_name,
        last_name,
        password,
      }),
    });

    const registerData = await registerResponse.json();

    if (!registerResponse.ok) {
      console.log(`❌ Django registration failed for user: ${username}`);

      // Handle specific Django validation errors
      if (registerData.username) {
        return NextResponse.json(
          {
            success: false,
            error: `Username: ${Array.isArray(registerData.username) ? registerData.username[0] : registerData.username}`,
          },
          { status: 400 }
        );
      }

      if (registerData.email) {
        return NextResponse.json(
          {
            success: false,
            error: `Email: ${Array.isArray(registerData.email) ? registerData.email[0] : registerData.email}`,
          },
          { status: 400 }
        );
      }

      if (registerData.password) {
        return NextResponse.json(
          {
            success: false,
            error: `Password: ${Array.isArray(registerData.password) ? registerData.password[0] : registerData.password}`,
          },
          { status: 400 }
        );
      }

      if (registerData.non_field_errors) {
        return NextResponse.json(
          {
            success: false,
            error: Array.isArray(registerData.non_field_errors)
              ? registerData.non_field_errors[0]
              : registerData.non_field_errors,
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: registerData.detail ?? 'Registration failed',
        },
        { status: registerResponse.status }
      );
    }

    console.log(`✅ Django registration successful for user: ${username}`);

    return NextResponse.json({
      success: true,
      user: {
        id: registerData.id,
        username: registerData.username,
        email: registerData.email,
        first_name: registerData.first_name,
        last_name: registerData.last_name,
        is_staff: registerData.is_staff ?? false,
        is_active: registerData.is_active !== false,
      },
    });
  } catch (error) {
    console.error('Django registration error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
