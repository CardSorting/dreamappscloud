import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminUsersResponse {
  success: boolean;
  data?: {
    users: Array<{
      id: number;
      username: string;
      email: string;
      first_name: string;
      last_name: string;
      is_staff: boolean;
      is_active: boolean;
      is_superuser: boolean;
      date_joined: string;
      last_login?: string;
      roles: string[];
    }>;
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
  error?: string;
}

interface CreateUserRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  is_staff?: boolean;
  is_active?: boolean;
}

interface CreateUserResponse {
  success: boolean;
  user?: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    is_staff: boolean;
    is_active: boolean;
    is_superuser: boolean;
    date_joined: string;
  };
  error?: string;
}

/**
 * Get users with pagination and search
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminUsersResponse>> {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const limit = searchParams.get('limit') || '10';
    const search = searchParams.get('search') || '';

    console.log(
      `👥 Fetching admin users: page=${page}, limit=${limit}, search=${search}`
    );

    // Call Django admin users endpoint
    const response = await djangoApiClient.getAdminUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
    });

    if (response.success) {
      console.log(
        `✅ Admin users fetched successfully: ${response.data?.users.length ?? 0} users`
      );
      return NextResponse.json({
        success: true,
        data: response.data,
      });
    } else {
      console.log(`❌ Admin users fetch failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to fetch users',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin users error:', error);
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
 * Create a new user
 */
export async function POST(
  request: NextRequest
): Promise<NextResponse<CreateUserResponse>> {
  try {
    const body: CreateUserRequest = await request.json();
    const {
      username,
      email,
      first_name,
      last_name,
      password,
      is_staff,
      is_active,
    } = body;

    if (!username ?? !email ?? (!first_name || !last_name || !password)) {
      return NextResponse.json(
        {
          success: false,
          error: 'All required fields must be provided',
        },
        { status: 400 }
      );
    }

    console.log(`👤 Creating new user: ${username}`);

    // Call Django admin create user endpoint
    const response = await djangoApiClient.createAdminUser({
      username,
      email,
      first_name,
      last_name,
      password,
      is_staff: is_staff ?? false,
      is_active: is_active !== false,
    });

    if (response.success) {
      console.log(`✅ User created successfully: ${username}`);
      return NextResponse.json(
        {
          success: true,
          user: response.user,
        },
        { status: 201 }
      );
    } else {
      console.log(`❌ User creation failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to create user',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
