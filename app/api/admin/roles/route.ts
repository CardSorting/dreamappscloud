import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminRolesResponse {
  success: boolean;
  roles?: Array<{
    id: string;
    name: string;
    description: string;
    is_system: boolean;
    color: string;
    icon: string;
    user_count: number;
    permission_count: number;
    permissions: Array<{
      id: string;
      name: string;
      resource: string;
      action: string;
      description: string;
    }>;
    created_at: string;
  }>;
  error?: string;
}

/**
 * Get all roles
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminRolesResponse>> {
  try {
    console.log('🛡️ Fetching admin roles...');

    // Call Django admin roles endpoint
    const response = await djangoApiClient.getAdminRoles();

    if (response.success) {
      console.log(
        `✅ Admin roles fetched successfully: ${response.roles?.length ?? 0} roles`
      );
      return NextResponse.json({
        success: true,
        roles: response.roles,
      });
    } else {
      console.log(`❌ Admin roles fetch failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to fetch roles',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin roles error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
