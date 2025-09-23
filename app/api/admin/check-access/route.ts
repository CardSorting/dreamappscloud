import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminAccessResponse {
  success: boolean;
  hasAdminAccess?: boolean;
  isSuperUser?: boolean;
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
    last_login?: string;
  };
  error?: string;
}

/**
 * Check if current user has admin access
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminAccessResponse>> {
  try {
    console.log('🔐 Checking admin access...');

    // Call Django admin access check endpoint
    const response = await djangoApiClient.checkAdminAccess();

    if (response.success) {
      console.log(
        `✅ Admin access check successful: ${response.hasAdminAccess}`
      );
      return NextResponse.json({
        success: true,
        hasAdminAccess: response.hasAdminAccess,
        isSuperUser: response.isSuperUser,
        user: response.user,
      });
    } else {
      console.log(`❌ Admin access check failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to check admin access',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin access check error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
