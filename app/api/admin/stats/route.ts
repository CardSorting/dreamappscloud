import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface AdminStatsResponse {
  success: boolean;
  stats?: {
    total_users: number;
    active_users: number;
    recent_active_users: number;
    total_models: number;
    active_models: number;
    total_tasks: number;
    completed_tasks: number;
    pending_tasks: number;
    total_generations: number;
    total_downloads: number;
    average_rating: number;
    system_health: number;
    storage_used: number;
  };
  error?: string;
}

/**
 * Get admin dashboard statistics
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<AdminStatsResponse>> {
  try {
    console.log('📊 Fetching admin statistics...');

    // Call Django admin stats endpoint
    const response = await djangoApiClient.getAdminStats();

    if (response.success) {
      console.log(`✅ Admin stats fetched successfully`);
      return NextResponse.json({
        success: true,
        stats: response.stats,
      });
    } else {
      console.log(`❌ Admin stats fetch failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error || 'Failed to fetch admin statistics',
        },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
