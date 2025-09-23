/**
 * Authentication utilities for Django backend integration
 *
 * This module provides a simplified auth interface that works with Django's
 * authentication system. The actual authentication is handled by Django.
 */

export interface User {
  id: string;
  name?: string;
  email?: string;
  image?: string | null;
  avatar?: string | null;
}

export interface Session {
  user: User;
  expires: string;
}

/**
 * Get the current session from Django backend
 * This function checks Django's server-side session
 */
export async function auth(): Promise<Session | null> {
  try {
    // Check Django session via API endpoint
    const response = await fetch('/api/auth/django/session', {
      method: 'GET',
      credentials: 'include', // Include Django session cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.user) {
        return {
          user: {
            id: data.user.id.toString(),
            name: data.user.username,
            email: data.user.email,
            image: null,
            avatar: null,
          },
          expires:
            data.expires ||
            new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

/**
 * Sign in with Django backend using session-based authentication
 */
export async function signIn(credentials: {
  username: string;
  password: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch('/api/auth/django/session', {
      method: 'POST',
      credentials: 'include', // Include Django session cookies
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (response.ok && data.success) {
      return { success: true };
    } else {
      return { success: false, error: data.error || 'Authentication failed' };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Authentication failed',
    };
  }
}

/**
 * Sign out from Django backend
 */
export async function signOut(): Promise<void> {
  try {
    // Sign out from Django session
    await fetch('/api/auth/django/session', {
      method: 'DELETE',
      credentials: 'include', // Include Django session cookies
    });
  } catch (error) {
    console.error('Sign out error:', error);
  }
}

/**
 * Get current user from Django backend
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const response = await fetch('/api/auth/django/session', {
      method: 'GET',
      credentials: 'include', // Include Django session cookies
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.user) {
        return {
          id: data.user.id.toString(),
          name: data.user.username,
          email: data.user.email,
          image: null,
          avatar: null,
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
}

/**
 * Get current session (alias for auth function)
 */
export async function getCurrentSession(): Promise<Session | null> {
  return auth();
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await auth();
  return session !== null;
}

/**
 * Get authentication token (deprecated - using Django sessions now)
 */
export function getAuthToken(): string | null {
  // Django sessions are handled server-side, no client-side token needed
  return null;
}

/**
 * Set authentication token (deprecated - using Django sessions now)
 */
export function setAuthToken(token: string): void {
  // Django sessions are handled server-side, no client-side token needed
  console.warn(
    'setAuthToken is deprecated. Django sessions are handled server-side.'
  );
}

/**
 * Clear authentication token (deprecated - using Django sessions now)
 */
export function clearAuthToken(): void {
  // Django sessions are handled server-side, no client-side token needed
  console.warn(
    'clearAuthToken is deprecated. Django sessions are handled server-side.'
  );
}

/**
 * NextAuth handlers (placeholder for compatibility)
 */
export const handlers = {
  GET: async () => new Response('Not implemented', { status: 501 }),
  POST: async () => new Response('Not implemented', { status: 501 }),
};
