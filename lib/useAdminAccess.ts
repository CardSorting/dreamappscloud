'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from './useSession';
import { djangoRbacClient } from './djangoRbacClient';

interface AdminAccessResponse {
  hasAdminAccess: boolean;
  userId?: string;
  userEmail?: string;
  username?: string;
  error?: string;
}

export function useAdminAccess() {
  const { session, status } = useSession();
  const [hasAdminAccess, setHasAdminAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasCheckedRef = useRef(false);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    const checkAdminAccess = async () => {
      if (status === 'loading') {
        return;
      }

      if (!session?.user) {
        setHasAdminAccess(false);
        setIsLoading(false);
        hasCheckedRef.current = false;
        userIdRef.current = null;
        return;
      }

      // Only check if we haven&apos;t checked for this user yet
      const currentUserId = session.user.id;
      if (hasCheckedRef.current && userIdRef.current === currentUserId) {
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Call Django RBAC API instead of local API
        const response = await djangoRbacClient.checkAdminAccess();

        if (response.success && response.data) {
          setHasAdminAccess(response.data.hasAdminAccess);
          hasCheckedRef.current = true;
          userIdRef.current = currentUserId;
        } else {
          setError(response.error ?? 'Failed to check admin access');
          setHasAdminAccess(false);
        }
      } catch (err: any) {
        console.error('Error checking admin access:', err);
        setError(err.message ?? 'Network error');
        setHasAdminAccess(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAdminAccess();
  }, [session?.user?.id, status]);

  return {
    hasAdminAccess,
    isLoading,
    error,
    isAuthenticated: !!session?.user,
  };
}
