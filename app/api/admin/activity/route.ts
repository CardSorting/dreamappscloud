import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminActivityResponse {
  success: boolean;
  activities?: Array<{
    id: string;
    action: string;
    user: string;
    timestamp: string;
    type: 'user' | 'model' | 'generation' | 'admin';
    details: string;
  }>;
  error?: string;
}

/**
 * Get recent admin activity
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminActivityResponse>> {
  try {
    console.log('📈 Fetching admin activity...');

    // Call Django admin activity endpoint
    const response = await djangoApiClient.getAdminActivity();

    if (response.success) {
      console.log(
        `✅ Admin activity fetched successfully: ${response.activities?.length ?? 0} activities`
      );
      return NextResponse.json({
        success: true,
        activities: response.activities,
      });
    } else {
      console.log(`❌ Admin activity fetch failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to fetch admin activity',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin activity error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
