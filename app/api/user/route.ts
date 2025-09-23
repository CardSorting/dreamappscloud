import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';
import { FrontendUser } from '@/lib/djangoSchema';
import { NextRequest, NextResponse } from 'next/server';

// GET /api/user - Get current user profile from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized - Django token required' },
        { status: 401 }
      );
    }

    console.warn(`🐍 Fetching user profile for: ${auth.djangoUser.username}`);

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Get user profile from Django backend
    const profileResponse = await djangoApiClient.getUserProfile();

    if (profileResponse.success && profileResponse.data) {
      const profile = profileResponse.data;

      // Transform Django user to frontend format
      const frontendUser: FrontendUser = {
        id: auth.djangoUser.id.toString(),
        name:
          `${auth.djangoUser.first_name} ${auth.djangoUser.last_name}`.trim() ||
          auth.djangoUser.username,
        email: auth.djangoUser.email,
        image: undefined, // Django doesn&apos;t have user images yet
        djangoUserId: auth.djangoUser.id,
        djangoUser: auth.djangoUser,
        djangoProfile: profile,
      };

      return NextResponse.json({
        user: frontendUser,
        profile: {
          defaultModel: profile.default_model,
          defaultConfiguration: profile.default_configuration,
          defaultWidth: profile.default_width,
          defaultHeight: profile.default_height,
          defaultSteps: profile.default_steps,
          defaultCfgScale: profile.default_cfg_scale,
          defaultScheduler: profile.default_scheduler,
          enableWaifu2xByDefault: profile.enable_waifu2x_by_default,
          defaultWaifu2xMethod: profile.default_waifu2x_method,
          defaultWaifu2xScale: profile.default_waifu2x_scale,
          totalGenerations: profile.total_generations,
          totalImagesGenerated: profile.total_images_generated,
          totalProcessingTime: profile.total_processing_time,
          maxConcurrentTasks: profile.max_concurrent_tasks,
          dailyGenerationLimit: profile.daily_generation_limit,
          monthlyGenerationLimit: profile.monthly_generation_limit,
          subscriptionTier: profile.subscription_tier,
          subscriptionExpiresAt: profile.subscription_expires_at,
          isPremiumUser: profile.is_premium_user,
          remainingDailyGenerations: profile.remaining_daily_generations,
        },
        backend: 'django',
        source: 'django-backend',
      });
    } else {
      console.error(
        '❌ Django user profile fetch failed:',
        profileResponse.error
      );
      return NextResponse.json(
        {
          error: `Django backend error: ${profileResponse.error}`,
          backend: 'django',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/user - Update user profile via Django backend
export async function PUT(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized - Django token required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.warn(
      `🐍 Updating user profile via Django backend for user: ${auth.djangoUser.username}`
    );

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Update user profile via Django backend
    const updateResponse = await djangoApiClient.makeRequest('user/profile/', {
      method: 'PUT',
      body: JSON.stringify(body),
    });

    if (updateResponse.success && updateResponse.data) {
      return NextResponse.json({
        message: 'User profile updated successfully',
        profile: updateResponse.data,
        backend: 'django',
        source: 'django-backend',
      });
    } else {
      console.error(
        '❌ Django user profile update failed:',
        updateResponse.error
      );
      return NextResponse.json(
        {
          error: `Django backend error: ${updateResponse.error}`,
          backend: 'django',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
