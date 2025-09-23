import { NextRequest } from 'next/server';
import { djangoApiClient } from '@/lib/djangoApiClient';

export interface AuthenticatedUser {
  userId: string;
  authMethod: 'django';
  djangoToken: string;
  djangoUser: any;
}

/**
 * Authenticate requests using Django token authentication only
 */
export async function authenticateRequest(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  const authHeader = request.headers.get('authorization');

  if (!authHeader?.startsWith('Token ')) {
    return null;
  }

  const token = authHeader.substring(6);

  try {
    // Set the token for the API client
    djangoApiClient.setAuthToken(token);

    // Verify the token by getting current user
    const userResponse = await djangoApiClient.getCurrentUser();

    if (userResponse.success && userResponse.data) {
      return {
        userId: userResponse.data.id.toString(),
        authMethod: 'django',
        djangoToken: token,
        djangoUser: userResponse.data,
      };
    }
  } catch (error) {
    console.warn('Django token authentication failed:', error);
  }

  return null;
}

/**
 * Get authentication info for logging/debugging
 */
export function getAuthInfo(user: AuthenticatedUser): string {
  return `Django Token: ${user.djangoUser?.username ?? 'unknown'}`;
}
