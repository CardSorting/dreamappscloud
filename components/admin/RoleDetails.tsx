'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Shield,
  Key,
  Users,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import LoadingSkeleton from '@/components/LoadingSkeleton';

interface RoleDetailsProps {
  roleId: string;
  permissions: {
    canCreateRoles: boolean;
    canUpdateRoles: boolean;
    canDeleteRoles: boolean;
    canManagePermissions: boolean;
  };
}

interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}

interface RoleData {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  userCount: number;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export default function RoleDetails({ roleId, permissions }: RoleDetailsProps) {
  const router = useRouter();
  const [role, setRole] = useState<RoleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch role data
  useEffect(() => {
    fetchRole();
  }, [roleId]);

  const fetchRole = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/${roleId}/`
      );
      if (response.ok) {
        const data = await response.json();
        setRole(data.role);
      } else if (response.status === 404) {
        router.push('/admin/roles');
      }
    } catch (error) {
      console.error('Error fetching role:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete role
  const handleDeleteRole = async () => {
    if (!permissions.canDeleteRoles ?? !role ?? role.isSystem) return;

    if (
      !confirm(
        `Are you sure you want to delete role "${role.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/${roleId}/`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? 'Failed to delete role');
      }

      router.push('/admin/roles');
    } catch (error: any) {
      console.error('Error deleting role:', error);
      alert(error.message ?? 'Failed to delete role');
    } finally {
      setActionLoading(false);
    }
  };

  // Format date
  const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  // Group permissions by resource
  const groupPermissionsByResource = (perms: Permission[]) => {
    return perms.reduce(
      (acc, perm) => {
        if (!acc[perm.resource]) {
          acc[perm.resource] = [];
        }
        acc[perm.resource]!.push(perm);
        return acc;
      },
      {} as Record<string, Permission[]>
    );
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!role) {
    return (
      <div className='text-center py-12'>
        <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
          Role not found
        </h2>
        <p className='text-gray-600 dark:text-gray-400 mt-2'>
          The role you're looking for doesn&apos;t exist or has been deleted.
        </p>
        <Button onClick={() => router.push('/admin/roles')} className='mt-4'>
          Back to Roles
        </Button>
      </div>
    );
  }

  const groupedPermissions = groupPermissionsByResource(role.permissions);

  return (
    <div className='max-w-6xl mx-auto space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center space-x-4'>
          <Button
            variant='ghost'
            onClick={() => router.back()}
            className='flex items-center space-x-2'
          >
            <ArrowLeft className='w-4 h-4' />
            <span>Back to Roles</span>
          </Button>
          <div>
            <div className='flex items-center space-x-2'>
              <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
                {role.name}
              </h1>
              {role.isSystem && (
                <span className='inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300'>
                  System Role
                </span>
              )}
            </div>
            <p className='text-gray-600 dark:text-gray-400'>Role Details</p>
          </div>
        </div>

        <div className='flex items-center space-x-2'>
          {permissions.canUpdateRoles && !role.isSystem && (
            <Button
              onClick={() => router.push(`/admin/roles/${roleId}/edit`)}
              className='flex items-center space-x-2'
            >
              <Edit className='w-4 h-4' />
              <span>Edit Role</span>
            </Button>
          )}
          {permissions.canDeleteRoles &&
            !role.isSystem &&
            role.userCount === 0 && (
              <Button
                variant='outline'
                onClick={handleDeleteRole}
                disabled={actionLoading}
                className='flex items-center space-x-2 text-red-600 hover:text-red-800'
              >
                <Trash2 className='w-4 h-4' />
                <span>Delete Role</span>
              </Button>
            )}
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
        {/* Role Information */}
        <div className='lg:col-span-3 space-y-6'>
          {/* Basic Info */}
          <Card className='p-6'>
            <div className='flex items-center space-x-2 mb-6'>
              <Shield className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Role Information
              </h2>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Role Name
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {role.name}
                </p>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Role Type
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {role.isSystem ? 'System Role' : 'Custom Role'}
                </p>
              </div>
              <div className='md:col-span-2'>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Description
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {role.description ?? 'No description provided'}
                </p>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Role ID
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1 font-mono'>
                  {role.id}
                </p>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Users Assigned
                </label>
                <div className='flex items-center space-x-2 mt-1'>
                  <Users className='w-4 h-4 text-gray-400' />
                  <span className='text-sm text-gray-900 dark:text-white'>
                    {role.userCount} user{role.userCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Permissions */}
          <Card className='p-6'>
            <div className='flex items-center space-x-2 mb-6'>
              <Key className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Permissions ({role.permissions.length})
              </h2>
            </div>

            {role.permissions.length > 0 ? (
              <div className='space-y-6'>
                {Object.entries(groupedPermissions).map(
                  ([resource, resourcePermissions]) => (
                    <div
                      key={resource}
                      className='border border-gray-200 dark:border-gray-700 rounded-lg p-4'
                    >
                      <div className='flex items-center justify-between mb-4'>
                        <h3 className='text-sm font-medium text-gray-900 dark:text-white capitalize'>
                          {resource}
                        </h3>
                        <span className='text-xs text-gray-500 dark:text-gray-400'>
                          {resourcePermissions.length} permission
                          {resourcePermissions.length !== 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>
                        {resourcePermissions.map(permission => (
                          <div
                            key={permission.id}
                            className='flex items-start space-x-2 p-2 bg-gray-50 dark:bg-gray-800 rounded'
                          >
                            <div className='w-2 h-2 bg-green-500 rounded-full mt-2'></div>
                            <div className='flex-1 min-w-0'>
                              <span className='text-sm font-medium text-gray-900 dark:text-white'>
                                {permission.action}
                              </span>
                              {permission.description && (
                                <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                                  {permission.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className='text-center py-8'>
                <Key className='w-12 h-12 text-gray-400 mx-auto mb-4' />
                <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-2'>
                  No permissions assigned
                </h3>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  This role doesn&apos;t have any permissions assigned.
                </p>
                {permissions.canUpdateRoles && !role.isSystem && (
                  <Button
                    size='sm'
                    onClick={() => router.push(`/admin/roles/${roleId}/edit`)}
                    className='mt-4'
                  >
                    Assign Permissions
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          {/* Quick Stats */}
          <Card className='p-6'>
            <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-4'>
              Quick Stats
            </h3>
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  Users Assigned
                </span>
                <span className='text-sm font-medium text-gray-900 dark:text-white'>
                  {role.userCount}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  Permissions
                </span>
                <span className='text-sm font-medium text-gray-900 dark:text-white'>
                  {role.permissions.length}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  Type
                </span>
                <span className='text-sm font-medium text-gray-900 dark:text-white'>
                  {role.isSystem ? 'System' : 'Custom'}
                </span>
              </div>
            </div>
          </Card>

          {/* Timestamps */}
          <Card className='p-6'>
            <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-4'>
              Timestamps
            </h3>
            <div className='space-y-3'>
              <div>
                <div className='flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400'>
                  <Calendar className='w-3 h-3' />
                  <span>Created</span>
                </div>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {formatDate(role.createdAt)}
                </p>
              </div>
              <div>
                <div className='flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400'>
                  <Calendar className='w-3 h-3' />
                  <span>Last Updated</span>
                </div>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {formatDate(role.updatedAt)}
                </p>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card className='p-6'>
            <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-4'>
              Actions
            </h3>
            <div className='space-y-2'>
              {permissions.canUpdateRoles && !role.isSystem && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => router.push(`/admin/roles/${roleId}/edit`)}
                  className='w-full justify-start'
                >
                  <Edit className='w-4 h-4 mr-2' />
                  Edit Role
                </Button>
              )}
              {permissions.canDeleteRoles && !role.isSystem && (
                <>
                  {role.userCount === 0 ? (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={handleDeleteRole}
                      disabled={actionLoading}
                      className='w-full justify-start text-red-600 hover:text-red-800'
                    >
                      <Trash2 className='w-4 h-4 mr-2' />
                      Delete Role
                    </Button>
                  ) : (
                    <div className='p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-md'>
                      <div className='flex items-center space-x-1'>
                        <AlertTriangle className='w-4 h-4 text-yellow-600 dark:text-yellow-400' />
                        <span className='text-xs text-yellow-800 dark:text-yellow-300'>
                          Cannot delete: has assigned users
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
