'use client';

import LoadingSkeleton from '@/components/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DjangoAdminUser, useDjangoAdmin } from '@/lib/djangoAdmin';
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
import { useEffect, useState } from 'react';

interface UserManagementProps {
  // No longer need props - data comes from Django admin hook
}

// Use Django admin types
type UserData = DjangoAdminUser;

interface UsersResponse {
  users: UserData[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function UserManagement({}: UserManagementProps) {
  const router = useRouter();
  const {
    user: currentUser,
    isAdmin,
    isSuperUser,
    getUsers,
    deleteUser,
  } = useDjangoAdmin();

  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check permissions
  const permissions = {
    canCreateUsers: isSuperUser,
    canUpdateUsers: isAdmin,
    canDeleteUsers: isSuperUser,
    canManageRoles: isSuperUser,
  };

  // Fetch users
  const fetchUsers = async (page = 1, search = '') => {
    try {
      setLoading(true);
      setError(null);

      const result = await getUsers(page, 10, search);

      if (result) {
        setUsers(result.users);
        setTotalPages(result.pagination.pages);
        setTotalUsers(result.pagination.total);
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (error: any) {
      console.error('Error fetching users:', error);
      setError(error.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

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
    if (!permissions.canDeleteUsers) return;

    if (
      !confirm(
        'Are you sure you want to delete this user? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      setActionLoading(userId.toString());

      const result = await deleteUser(userId);

      if (result.success) {
        // Refresh the users list
        fetchUsers(currentPage, searchTerm);
      } else {
        alert(result.error || 'Failed to delete user');
      }
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(error.message || 'Failed to delete user');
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
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
          <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
          <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>
            Access Denied
          </h2>
          <p className='text-gray-600 dark:text-gray-400'>
            You don't have admin access to manage users.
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
                          {(user.first_name || user.username)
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
