'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User } from '@/lib/auth';
import {
  ArrowLeft,
  Edit,
  Trash2,
  User as UserIcon,
  Mail,
  Shield,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import LoadingSkeleton from '@/components/LoadingSkeleton';

interface UserDetailsProps {
  userId: string;
  currentUser: User;
  permissions: {
    canCreateUsers: boolean;
    canUpdateUsers: boolean;
    canDeleteUsers: boolean;
    canManageRoles: boolean;
  };
}

interface UserData {
  id: string;
  name: string;
  email: string;
  image?: string;
  emailVerified?: Date | null;
  roles: Array<{
    roleId: string;
    roleName: string;
    roleDescription: string;
    assignedAt: Date;
    assignedBy?: string;
  }>;
}

export default function UserDetails({
  userId,
  currentUser,
  permissions,
}: UserDetailsProps) {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch user data
  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${userId}/`
      );
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else if (response.status === 404) {
        router.push('/admin/users');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    if (!permissions.canDeleteUsers ?? !user) return;

    if (
      !confirm(
        `Are you sure you want to delete user "${user.name}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${userId}/`,
        {
          method: 'DELETE',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? 'Failed to delete user');
      }

      router.push('/admin/users');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(error.message ?? 'Failed to delete user');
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

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!user) {
    return (
      <div className='text-center py-12'>
        <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>
          User not found
        </h2>
        <p className='text-gray-600 dark:text-gray-400 mt-2'>
          The user you're looking for doesn&apos;t exist or has been deleted.
        </p>
        <Button onClick={() => router.push('/admin/users')} className='mt-4'>
          Back to Users
        </Button>
      </div>
    );
  }

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center space-x-4'>
          <Button
            variant='ghost'
            onClick={() => router.back()}
            className='flex items-center space-x-2'
          >
            <ArrowLeft className='w-4 h-4' />
            <span>Back to Users</span>
          </Button>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {user.name ?? 'Unnamed User'}
            </h1>
            <p className='text-gray-600 dark:text-gray-400'>User Details</p>
          </div>
        </div>

        <div className='flex items-center space-x-2'>
          {permissions.canUpdateUsers && (
            <Button
              onClick={() => router.push(`/admin/users/${userId}/edit`)}
              className='flex items-center space-x-2'
            >
              <Edit className='w-4 h-4' />
              <span>Edit User</span>
            </Button>
          )}
          {permissions.canDeleteUsers && userId !== currentUser.id && (
            <Button
              variant='outline'
              onClick={handleDeleteUser}
              disabled={actionLoading}
              className='flex items-center space-x-2 text-red-600 hover:text-red-800'
            >
              <Trash2 className='w-4 h-4' />
              <span>Delete User</span>
            </Button>
          )}
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* User Information */}
        <div className='lg:col-span-2 space-y-6'>
          {/* Basic Info */}
          <Card className='p-6'>
            <div className='flex items-center space-x-2 mb-6'>
              <UserIcon className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Basic Information
              </h2>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Full Name
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1'>
                  {user.name ?? 'Not provided'}
                </p>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Email Address
                </label>
                <div className='flex items-center space-x-2 mt-1'>
                  <p className='text-sm text-gray-900 dark:text-white'>
                    {user.email}
                  </p>
                  {user.emailVerified ? (
                    <CheckCircle className='w-4 h-4 text-green-500' />
                  ) : (
                    <XCircle className='w-4 h-4 text-red-500' />
                  )}
                </div>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  Email Status
                </label>
                <div className='flex items-center space-x-2 mt-1'>
                  <Mail className='w-4 h-4 text-gray-400' />
                  <span
                    className={`text-sm ${
                      user.emailVerified
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {user.emailVerified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              </div>
              <div>
                <label className='text-sm font-medium text-gray-500 dark:text-gray-400'>
                  User ID
                </label>
                <p className='text-sm text-gray-900 dark:text-white mt-1 font-mono'>
                  {user.id}
                </p>
              </div>
            </div>
          </Card>

          {/* Roles */}
          <Card className='p-6'>
            <div className='flex items-center space-x-2 mb-6'>
              <Shield className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Assigned Roles
              </h2>
            </div>

            {user.roles.length > 0 ? (
              <div className='space-y-4'>
                {user.roles.map(role => (
                  <div
                    key={role.roleId}
                    className='flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg'
                  >
                    <div>
                      <h3 className='text-sm font-medium text-gray-900 dark:text-white'>
                        {role.roleName}
                      </h3>
                      {role.roleDescription && (
                        <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                          {role.roleDescription}
                        </p>
                      )}
                    </div>
                    <div className='text-right'>
                      <div className='flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400'>
                        <Calendar className='w-3 h-3' />
                        <span>Assigned {formatDate(role.assignedAt)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className='text-center py-8'>
                <Shield className='w-12 h-12 text-gray-400 mx-auto mb-4' />
                <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-2'>
                  No roles assigned
                </h3>
                <p className='text-sm text-gray-500 dark:text-gray-400'>
                  This user doesn&apos;t have any roles assigned.
                </p>
                {permissions.canUpdateUsers && (
                  <Button
                    size='sm'
                    onClick={() => router.push(`/admin/users/${userId}/edit`)}
                    className='mt-4'
                  >
                    Assign Roles
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          {/* Profile Picture */}
          <Card className='p-6'>
            <div className='text-center'>
              <div className='w-24 h-24 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-4'>
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className='w-24 h-24 rounded-full'
                  />
                ) : (
                  <UserIcon className='w-12 h-12 text-gray-500' />
                )}
              </div>
              <h3 className='text-lg font-medium text-gray-900 dark:text-white'>
                {user.name ?? 'Unnamed User'}
              </h3>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                {user.email}
              </p>
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className='p-6'>
            <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-4'>
              Quick Stats
            </h3>
            <div className='space-y-3'>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  Roles Assigned
                </span>
                <span className='text-sm font-medium text-gray-900 dark:text-white'>
                  {user.roles.length}
                </span>
              </div>
              <div className='flex items-center justify-between'>
                <span className='text-sm text-gray-500 dark:text-gray-400'>
                  Email Status
                </span>
                <span
                  className={`text-sm font-medium ${
                    user.emailVerified
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {user.emailVerified ? 'Verified' : 'Unverified'}
                </span>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card className='p-6'>
            <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-4'>
              Actions
            </h3>
            <div className='space-y-2'>
              {permissions.canUpdateUsers && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => router.push(`/admin/users/${userId}/edit`)}
                  className='w-full justify-start'
                >
                  <Edit className='w-4 h-4 mr-2' />
                  Edit User
                </Button>
              )}
              {permissions.canDeleteUsers && userId !== currentUser.id && (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={handleDeleteUser}
                  disabled={actionLoading}
                  className='w-full justify-start text-red-600 hover:text-red-800'
                >
                  <Trash2 className='w-4 h-4 mr-2' />
                  Delete User
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
