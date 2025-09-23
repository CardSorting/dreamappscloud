'use client';

import LoadingSkeleton from '@/components/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { DjangoAdminUser } from '@/lib/djangoAdmin';
import {
  AlertCircle,
  Calendar,
  Download,
  Edit,
  Filter,
  Loader2,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  Shield,
  Trash2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface UserManagementProps {
  currentUser: {
    id: string | number;
    is_staff?: boolean;
  };
  permissions: {
    canCreateUsers: boolean;
    canUpdateUsers: boolean;
    canDeleteUsers: boolean;
    canManageRoles: boolean;
  };
}

// Use Django admin types
type UserData = DjangoAdminUser;

interface _UsersResponse {
  users: UserData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function UserManagement({
  currentUser,
  permissions,
}: UserManagementProps) {
  const router = useRouter();

  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check if user has admin access
  const isAdmin = currentUser?.is_staff ?? false;

  // Fetch users
  const fetchUsers = useCallback(async (page = 1, search = '') => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/?${params}`,
        {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users ?? []);
        setTotalPages(data.pagination?.pages ?? 1);
        setTotalUsers(data.pagination?.total ?? 0);
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (error: unknown) {
      console.error('Error fetching users:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to fetch users';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
    fetchUsers(1, term);
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchUsers(page, searchTerm);
  };

  // Handle create user
  const handleCreateUser = () => {
    router.push('/admin/users/create');
  };

  // Handle edit user
  const handleEditUser = (user: UserData) => {
    router.push(`/admin/users/${user.id}/edit`);
  };

  // Handle delete user
  const handleDeleteUser = async (userId: number) => {
    if (!permissions.canDeleteUsers) {
      return;
    }

    if (
      !confirm(
        'Are you sure you want to delete this user? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      setActionLoading(userId.toString());

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${userId}/delete/`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        // Refresh the users list
        fetchUsers(currentPage, searchTerm);
      } else {
        const errorData = await response.json();
        alert(errorData.error ?? 'Failed to delete user');
      }
    } catch (error: unknown) {
      console.error('Error deleting user:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete user';
      alert(errorMessage);
    } finally {
      setActionLoading(null);
    }
  };

  // Handle view user details
  const handleViewUser = (user: UserData) => {
    router.push(`/admin/users/${user.id}`);
  };

  // Format date
  const formatDate = (date: Date | string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  // Load users on mount
  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin, fetchUsers]);

  if (!isAdmin) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            Access Denied
          </h2>
          <p className='text-gray-600 dark:text-gray-400'>
            You don&apos;t have admin access to manage users.
          </p>
        </div>
      </div>
    );
  }

  if (loading && users.length === 0) {
    return <LoadingSkeleton />;
  }

  if (error) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            Error Loading Users
          </h2>
          <p className='text-gray-600 dark:text-gray-400'>{error}</p>
          <Button
            onClick={() => fetchUsers(currentPage, searchTerm)}
            className='mt-4'
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
            User Management
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Manage users, roles, and permissions ({totalUsers} total users)
          </p>
        </div>
        {permissions.canCreateUsers && (
          <Button
            onClick={handleCreateUser}
            className='flex items-center space-x-2'
          >
            <Plus className='w-4 h-4' />
            <span>Add User</span>
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      <Card className='p-4'>
        <div className='flex items-center space-x-4'>
          <div className='flex-1 relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
            <Input
              placeholder='Search users by name or email...'
              value={searchTerm}
              onChange={e => handleSearch(e.target.value)}
              className='pl-10'
            />
          </div>
          <Button variant='outline' className='flex items-center space-x-2'>
            <Filter className='w-4 h-4' />
            <span>Filters</span>
          </Button>
          <Button variant='outline' className='flex items-center space-x-2'>
            <Download className='w-4 h-4' />
            <span>Export</span>
          </Button>
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  User
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Email Status
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Roles
                </th>
                <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Joined
                </th>
                <th className='px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider'>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className='bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700'>
              {users.map(user => (
                <tr
                  key={user.id}
                  className='hover:bg-gray-50 dark:hover:bg-gray-800'
                >
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center'>
                      <div className='w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center'>
                        <span className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                          {(user.first_name ?? user.username)
                            ?.charAt(0)
                            ?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div className='ml-4'>
                        <div className='text-sm font-medium text-gray-900 dark:text-white'>
                          {user.first_name && user.last_name
                            ? `${user.first_name} ${user.last_name}`
                            : user.username}
                        </div>
                        <div className='text-sm text-gray-500 dark:text-gray-400'>
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center'>
                      <Mail className='w-4 h-4 mr-2 text-gray-400' />
                      <span
                        className={`text-sm ${
                          user.is_active
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center space-x-1'>
                      <Shield className='w-4 h-4 text-gray-400' />
                      <span className='text-sm text-gray-900 dark:text-white'>
                        {user.is_staff ? (
                          <span className='text-blue-600 dark:text-blue-400'>
                            {user.is_superuser ? 'Superuser' : 'Staff'}
                          </span>
                        ) : (
                          <span className='text-gray-500'>User</span>
                        )}
                      </span>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap'>
                    <div className='flex items-center'>
                      <Calendar className='w-4 h-4 mr-2 text-gray-400' />
                      <span className='text-sm text-gray-900 dark:text-white'>
                        {formatDate(user.date_joined)}
                      </span>
                    </div>
                  </td>
                  <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                    <div className='flex items-center justify-end space-x-2'>
                      {permissions.canUpdateUsers && (
                        <Button
                          variant='ghost'
                          size='sm'
                          onClick={() => handleEditUser(user)}
                          className='text-blue-600 hover:text-blue-800'
                        >
                          <Edit className='w-4 h-4' />
                        </Button>
                      )}
                      {permissions.canDeleteUsers &&
                        user.id !== Number(currentUser?.id) && (
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleDeleteUser(user.id)}
                            disabled={actionLoading === user.id.toString()}
                            className='text-red-600 hover:text-red-800'
                          >
                            {actionLoading === user.id.toString() ? (
                              <Loader2 className='w-4 h-4 animate-spin' />
                            ) : (
                              <Trash2 className='w-4 h-4' />
                            )}
                          </Button>
                        )}
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => handleViewUser(user)}
                        className='text-gray-600 hover:text-gray-800'
                      >
                        <MoreHorizontal className='w-4 h-4' />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className='px-6 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700'>
            <div className='flex items-center justify-between'>
              <div className='text-sm text-gray-700 dark:text-gray-300'>
                Page {currentPage} of {totalPages}
              </div>
              <div className='flex space-x-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
