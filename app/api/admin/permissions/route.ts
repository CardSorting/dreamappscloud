import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminPermissionsResponse {
  success: boolean;
  permissions?: Array<{
    id: string;
    name: string;
    resource: string;
    action: string;
    description: string;
    display_name: string;
    created_at: string;
  }>;
  error?: string;
}

/**
 * Get all permissions
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminPermissionsResponse>> {
  try {
    console.log('🔑 Fetching admin permissions...');

    // Call Django admin permissions endpoint
    const response = await djangoApiClient.getAdminPermissions();

    if (response.success) {
      console.log(
        `✅ Admin permissions fetched successfully: ${response.permissions?.length || 0} permissions`
      );
      return NextResponse.json({
        success: true,
        permissions: response.permissions,
      });
    } else {
      console.log(`❌ Admin permissions fetch failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error || 'Failed to fetch permissions',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin permissions error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
