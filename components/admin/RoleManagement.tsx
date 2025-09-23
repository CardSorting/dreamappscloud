'use client';

import LoadingSkeleton from '@/components/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { User } from '@/lib/auth';
import {
  AlertTriangle,
  Edit,
  Key,
  MoreHorizontal,
  Plus,
  Shield,
  Trash2,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// Types for roles and permissions
interface Role {
  id: number;
  name: string;
  description: string;
  permissions: Permission[];
  user_count: number;
  is_system: boolean;
  userCount: number;
}

interface Permission {
  id: number;
  name: string;
  description: string;
  resource: string;
  action: string;
}

interface RolesResponse {
  roles: Role[];
  availablePermissions: Permission[];
}

interface RoleManagementProps {
  currentUser: User;
  permissions: {
    canCreateRoles: boolean;
    canUpdateRoles: boolean;
    canDeleteRoles: boolean;
    canManagePermissions: boolean;
  };
}

export default function RoleManagement({
  currentUser: _currentUser,
  permissions,
}: RoleManagementProps) {
  const router = useRouter();
  const [roles, setRoles] = useState<Role[]>([]);
  const [_availablePermissions, setAvailablePermissions] = useState<
    Permission[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Fetch roles
  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch roles');
      }

      const data: RolesResponse = await response.json();
      setRoles(data.roles ?? []);
      setAvailablePermissions(data.availablePermissions ?? []);
    } catch (error: unknown) {
      console.error('Error fetching roles:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch roles';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handle create role
  const handleCreateRole = () => {
    router.push('/admin/roles/create');
  };

  // Handle edit role
  const handleEditRole = (role: Role) => {
    router.push(`/admin/roles/${role.id}/edit`);
  };

  // Handle view role
  const handleViewRole = (role: Role) => {
    router.push(`/admin/roles/${role.id}`);
  };

  // Handle delete role
  const handleDeleteRole = async (roleId: number, roleName: string) => {
    if (!permissions.canDeleteRoles) {
      return;
    }

    if (
      !confirm(
        `Are you sure you want to delete the role "${roleName}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(roleId.toString());
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/${roleId}/delete/`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete role');
      }

      // Refresh roles list
      fetchRoles();
    } catch (error: unknown) {
      console.error('Error deleting role:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete role';
      alert(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  // Group permissions by resource
  const groupPermissionsByResource = (perms: Permission[]) => {
    return perms.reduce(
      (acc, perm) => {
        if (!acc[perm.resource]) {
          acc[perm.resource] = [];
        }
        acc[perm.resource]?.push(perm);
        return acc;
      },
      {} as Record<string, Permission[]>
    );
  };

  // Load roles on mount
  useEffect(() => {
    fetchRoles();
  }, []);

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
            Roles & Permissions
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Manage user roles and their permissions ({roles.length} total roles)
          </p>
        </div>
        {permissions.canCreateRoles && (
          <Button
            onClick={handleCreateRole}
            className='flex items-center space-x-2'
          >
            <Plus className='w-4 h-4' />
            <span>Create Role</span>
          </Button>
        )}
      </div>

      {/* Roles Grid */}
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {roles.map(role => (
          <Card key={role.id} className='p-6 hover:shadow-md transition-shadow'>
            <div className='flex items-start justify-between mb-4'>
              <div className='flex items-center space-x-3'>
                <div
                  className={`p-2 rounded-lg ${
                    role.is_system
                      ? 'bg-orange-100 dark:bg-orange-900/20'
                      : 'bg-blue-100 dark:bg-blue-900/20'
                  }`}
                >
                  <Shield
                    className={`w-5 h-5 ${
                      role.is_system
                        ? 'text-orange-600 dark:text-orange-400'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                  />
                </div>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
                    {role.name}
                  </h3>
                  {role.is_system && (
                    <span className='inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300'>
                      System Role
                    </span>
                  )}
                </div>
              </div>
              {!role.is_system && (
                <div className='flex items-center space-x-1'>
                  {permissions.canUpdateRoles && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleEditRole(role)}
                      className='text-blue-600 hover:text-blue-800'
                    >
                      <Edit className='w-4 h-4' />
                    </Button>
                  )}
                  {permissions.canDeleteRoles && role.user_count === 0 && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleDeleteRole(role.id, role.name)}
                      disabled={actionLoading === role.id.toString()}
                      className='text-red-600 hover:text-red-800'
                    >
                      <Trash2 className='w-4 h-4' />
                    </Button>
                  )}
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => handleViewRole(role)}
                  >
                    <MoreHorizontal className='w-4 h-4' />
                  </Button>
                </div>
              )}
            </div>

            {/* Description */}
            {role.description && (
              <p className='text-sm text-gray-600 dark:text-gray-400 mb-4'>
                {role.description}
              </p>
            )}

            {/* Stats */}
            <div className='flex items-center justify-between mb-4'>
              <div className='flex items-center space-x-4'>
                <div className='flex items-center space-x-1'>
                  <Users className='w-4 h-4 text-gray-400' />
                  <span className='text-sm text-gray-600 dark:text-gray-400'>
                    {role.userCount} users
                  </span>
                </div>
                <div className='flex items-center space-x-1'>
                  <Key className='w-4 h-4 text-gray-400' />
                  <span className='text-sm text-gray-600 dark:text-gray-400'>
                    {role.permissions.length} permissions
                  </span>
                </div>
              </div>
            </div>

            {/* Permissions Preview */}
            <div className='space-y-2'>
              <h4 className='text-sm font-medium text-gray-900 dark:text-white'>
                Permissions
              </h4>
              <div className='space-y-1 max-h-24 overflow-y-auto'>
                {Object.entries(
                  groupPermissionsByResource(role.permissions)
                ).map(([resource, perms]) => (
                  <div
                    key={resource}
                    className='flex items-center justify-between'
                  >
                    <span className='text-xs font-medium text-gray-700 dark:text-gray-300 capitalize'>
                      {resource}
                    </span>
                    <span className='text-xs text-gray-500 dark:text-gray-400'>
                      {perms.length} permission{perms.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                ))}
              </div>
              {role.permissions.length === 0 && (
                <p className='text-xs text-gray-500 dark:text-gray-400'>
                  No permissions assigned
                </p>
              )}
            </div>

            {/* Warning for roles with users */}
            {!role.is_system &&
              role.userCount > 0 &&
              permissions.canDeleteRoles && (
                <div className='mt-4 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-md'>
                  <div className='flex items-center space-x-1'>
                    <AlertTriangle className='w-4 h-4 text-yellow-600 dark:text-yellow-400' />
                    <span className='text-xs text-yellow-800 dark:text-yellow-300'>
                      Cannot delete: has assigned users
                    </span>
                  </div>
                </div>
              )}
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {roles.length === 0 && (
        <Card className='p-12 text-center'>
          <Shield className='w-12 h-12 text-gray-400 mx-auto mb-4' />
          <h3 className='text-lg font-medium text-gray-900 dark:text-white mb-2'>
            No roles found
          </h3>
          <p className='text-gray-600 dark:text-gray-400 mb-4'>
            Get started by creating your first role.
          </p>
          {permissions.canCreateRoles && (
            <Button onClick={handleCreateRole}>
              <Plus className='w-4 h-4 mr-2' />
              Create Role
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
