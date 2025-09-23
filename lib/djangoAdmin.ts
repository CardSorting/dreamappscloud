'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession } from './useSession';

export interface DjangoAdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
  is_superuser: boolean;
  date_joined: string;
  last_login?: string;
}

export interface DjangoAdminRole {
  id: number;
  name: string;
  description: string;
  permissions: DjangoAdminPermission[];
  user_count: number;
  created_at: string;
}

export interface DjangoAdminPermission {
  id: number;
  name: string;
  codename: string;
  content_type: string;
  description: string;
}

export interface DjangoAdminStats {
  total_users: number;
  active_users: number;
  total_models: number;
  pending_moderation: number;
  total_downloads: number;
  average_rating: number;
  system_health: number;
  storage_used: number;
}

export interface DjangoAdminActivity {
  id: number;
  action: string;
  user: string;
  timestamp: string;
  type: 'user' | 'model' | 'moderation' | 'admin';
  details?: string;
}

/**
 * Django Admin Hook
 *
 * This hook provides admin functionality integrated with Django's authentication system
 */
export function useDjangoAdmin() {
  const { session, user, status } = useSession();
  const [adminStats, setAdminStats] = useState<DjangoAdminStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<DjangoAdminActivity[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if user has admin access
  const hasAdminAccess = useCallback(async (): Promise<boolean> => {
    if (status !== 'authenticated' || !user) {
      return false;
    }

    try {
      const response = await fetch('/api/admin/check-access', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data.hasAdminAccess ?? false;
      }

      return false;
    } catch (error) {
      console.error('Error checking admin access:', error);
      return false;
    }
  }, [status, user]);

  // Get admin statistics
  const getAdminStats =
    useCallback(async (): Promise<DjangoAdminStats | null> => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/admin/stats', {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setAdminStats(data.stats);
            return data.stats;
          }
        }

        throw new Error('Failed to fetch admin stats');
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : 'Failed to fetch admin stats';
        setError(errorMessage);
        console.error('Error fetching admin stats:', error);
        return null;
      } finally {
        setLoading(false);
      }
    }, []);

  // Get recent activity
  const getRecentActivity = useCallback(async (): Promise<
    DjangoAdminActivity[]
  > => {
    try {
      const response = await fetch('/api/admin/activity', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRecentActivity(data.activities);
          return data.activities;
        }
      }

      return [];
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      return [];
    }
  }, []);

  // Get users with pagination
  const getUsers = useCallback(
    async (
      page = 1,
      limit = 10,
      search = ''
    ): Promise<{
      users: DjangoAdminUser[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    } | null> => {
      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          ...(search && { search }),
        });

        const response = await fetch(`/api/admin/users?${params}`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            return data.data;
          }
        }

        throw new Error('Failed to fetch users');
      } catch (error) {
        console.error('Error fetching users:', error);
        return null;
      }
    },
    []
  );

  // Get roles
  const getRoles = useCallback(async (): Promise<DjangoAdminRole[]> => {
    try {
      const response = await fetch('/api/admin/roles', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          return data.roles;
        }
      }

      return [];
    } catch (error) {
      console.error('Error fetching roles:', error);
      return [];
    }
  }, []);

  // Get permissions
  const getPermissions = useCallback(async (): Promise<
    DjangoAdminPermission[]
  > => {
    try {
      const response = await fetch('/api/admin/permissions', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          return data.permissions;
        }
      }

      return [];
    } catch (error) {
      console.error('Error fetching permissions:', error);
      return [];
    }
  }, []);

  // Create user
  const createUser = useCallback(
    async (userData: {
      username: string;
      email: string;
      first_name: string;
      last_name: string;
      password: string;
      is_staff?: boolean;
      is_active?: boolean;
    }): Promise<{
      success: boolean;
      user?: DjangoAdminUser;
      error?: string;
    }> => {
      try {
        const response = await fetch('/api/admin/users', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          return { success: true, user: data.user };
        } else {
          return {
            success: false,
            error: data.error ?? 'Failed to create user',
          };
        }
      } catch (error) {
        return { success: false, error: 'Network error' };
      }
    },
    []
  );

  // Update user
  const updateUser = useCallback(
    async (
      userId: number,
      userData: Partial<DjangoAdminUser>
    ): Promise<{
      success: boolean;
      user?: DjangoAdminUser;
      error?: string;
    }> => {
      try {
        const response = await fetch(`/api/admin/users/${userId}`, {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userData),
        });

        const data = await response.json();

        if (response.ok && data.success) {
          return { success: true, user: data.user };
        } else {
          return {
            success: false,
            error: data.error ?? 'Failed to update user',
          };
        }
      } catch (error) {
        return { success: false, error: 'Network error' };
      }
    },
    []
  );

  // Delete user
  const deleteUser = useCallback(
    async (userId: number): Promise<{ success: boolean; error?: string }> => {
      try {
        const response = await fetch(`/api/admin/users/${userId}`, {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        if (response.ok && data.success) {
          return { success: true };
        } else {
          return {
            success: false,
            error: data.error ?? 'Failed to delete user',
          };
        }
      } catch (error) {
        return { success: false, error: 'Network error' };
      }
    },
    []
  );

  // Load initial data
  useEffect(() => {
    if (status === 'authenticated' && user) {
      hasAdminAccess().then(hasAccess => {
        if (hasAccess) {
          getAdminStats();
          getRecentActivity();
        }
      });
    }
  }, [status, user, hasAdminAccess, getAdminStats, getRecentActivity]);

  return {
    // Session data
    session,
    user,
    status,

    // Admin data
    adminStats,
    recentActivity,
    loading,
    error,

    // Admin functions
    hasAdminAccess,
    getAdminStats,
    getRecentActivity,
    getUsers,
    getRoles,
    getPermissions,
    createUser,
    updateUser,
    deleteUser,

    // Computed values
    isAdmin: (user as any)?.is_staff ?? false,
    isSuperUser: (user as any)?.is_superuser ?? false,
  };
}
