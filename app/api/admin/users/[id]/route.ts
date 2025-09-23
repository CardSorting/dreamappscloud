import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateUserRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  is_active?: boolean;
  is_staff?: boolean;
}

interface UpdateUserResponse {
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

interface DeleteUserResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Update user information
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse<UpdateUserResponse>> {
  try {
    const userId = parseInt(params.id);
    const body: UpdateUserRequest = await request.json();

    if (isNaN(userId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid user ID',
        },
        { status: 400 }
      );
    }

    console.log(`👤 Updating user: ${userId}`);

    // Call Django admin update user endpoint
    const response = await djangoApiClient.updateAdminUser(userId, body);

    if (response.success) {
      console.log(`✅ User updated successfully: ${userId}`);
      return NextResponse.json({
        success: true,
        user: response.user,
      });
    } else {
      console.log(`❌ User update failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to update user',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Update user error:', error);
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
 * Delete a user
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse<DeleteUserResponse>> {
  try {
    const userId = parseInt(params.id);

    if (isNaN(userId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid user ID',
        },
        { status: 400 }
      );
    }

    console.log(`🗑️ Deleting user: ${userId}`);

    // Call Django admin delete user endpoint
    const response = await djangoApiClient.deleteAdminUser(userId);

    if (response.success) {
      console.log(`✅ User deleted successfully: ${userId}`);
      return NextResponse.json({
        success: true,
        message: response.message,
      });
    } else {
      console.log(`❌ User deletion failed: ${response.error}`);
      return NextResponse.json(
        {
          success: false,
          error: response.error ?? 'Failed to delete user',
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
