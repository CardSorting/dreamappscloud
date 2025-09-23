'use client';

import { useCallback, useEffect, useState } from 'react';

export interface DjangoUser {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  is_staff: boolean;
  is_active: boolean;
}

export interface DjangoSession {
  user: DjangoUser;
  expires: string;
}

interface DjangoSessionState {
  session: DjangoSession | null;
  user: DjangoUser | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  error: string | null;
}

/**
 * Django Session Management Hook
 *
 * This hook manages authentication state with Django's server-side session management.
 * It uses Django's session cookies instead of client-side localStorage.
 */
export function useDjangoSession() {
  const [state, setState] = useState<DjangoSessionState>({
    session: null,
    user: null,
    status: 'loading',
    error: null,
  });

  // Check Django session on mount
  useEffect(() => {
    checkDjangoSession();
  }, []);

  const checkDjangoSession = useCallback(async () => {
    try {
      // Check if user is authenticated by calling Django's session endpoint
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
          setState({
            session: {
              user: data.user,
              expires:
                data.expires ||
                new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            },
            user: data.user,
            status: 'authenticated',
            error: null,
          });
        } else {
          setState(prev => ({ ...prev, status: 'unauthenticated' }));
        }
      } else {
        setState(prev => ({ ...prev, status: 'unauthenticated' }));
      }
    } catch (error) {
      console.error('Error checking Django session:', error);
      setState(prev => ({ ...prev, status: 'unauthenticated' }));
    }
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    setState(prev => ({ ...prev, status: 'loading', error: null }));

    try {
      // Authenticate with Django using session-based authentication
      const response = await fetch('/api/auth/django/session', {
        method: 'POST',
        credentials: 'include', // Include Django session cookies
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.user) {
        setState({
          session: {
            user: data.user,
            expires:
              data.expires ||
              new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          },
          user: data.user,
          status: 'authenticated',
          error: null,
        });
        return { success: true };
      } else {
        const error = data.error || 'Authentication failed';
        setState(prev => ({
          ...prev,
          status: 'unauthenticated',
          error,
        }));
        return { success: false, error };
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Authentication failed';
      setState(prev => ({
        ...prev,
        status: 'unauthenticated',
        error: errorMessage,
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      // Sign out from Django session
      await fetch('/api/auth/django/session', {
        method: 'DELETE',
        credentials: 'include', // Include Django session cookies
      });
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setState({
        session: null,
        user: null,
        status: 'unauthenticated',
        error: null,
      });
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      // Refresh Django session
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
          setState(prev => ({
            ...prev,
            session: {
              user: data.user,
              expires:
                data.expires ||
                new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            },
            user: data.user,
            error: null,
          }));
          return { success: true };
        }
      }

      // Session is invalid
      setState({
        session: null,
        user: null,
        status: 'unauthenticated',
        error: null,
      });
      return { success: false, error: 'Session expired' };
    } catch (error) {
      setState({
        session: null,
        user: null,
        status: 'unauthenticated',
        error: null,
      });
      return { success: false, error: 'Failed to refresh session' };
    }
  }, []);

  return {
    session: state.session,
    user: state.user,
    status: state.status,
    error: state.error,
    signIn,
    signOut,
    refreshSession,
    isLoading: state.status === 'loading',
  };
}

/**
 * Get current Django session (server-side compatible)
 * This function can be used in server components or API routes
 */
export async function getDjangoSession(): Promise<DjangoSession | null> {
  try {
    const response = await fetch('/api/auth/django/session', {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && data.user) {
        return {
          user: data.user,
          expires:
            data.expires ||
            new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };
      }
    }

    return null;
  } catch (error) {
    console.error('Error getting Django session:', error);
    return null;
  }
}

/**
 * Get current Django user (server-side compatible)
 */
export async function getDjangoUser(): Promise<DjangoUser | null> {
  try {
    const session = await getDjangoSession();
    return session?.user || null;
  } catch (error) {
    console.error('Error getting Django user:', error);
    return null;
  }
}
