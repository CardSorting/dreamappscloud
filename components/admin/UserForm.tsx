'use client';

import LoadingSkeleton from '@/components/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ArrowLeft,
  Loader2,
  Save,
  Shield,
  User,
  UserCheck,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface UserFormProps {
  mode: 'create' | 'edit';
  userId?: string;
  permissions: {
    canCreateUsers: boolean;
    canUpdateUsers: boolean;
    canDeleteUsers: boolean;
    canManageRoles: boolean;
  };
}

interface Role {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
}

interface _UserData {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
  is_superuser: boolean;
  date_joined: string;
  roles: Array<{
    roleId: string;
    roleName: string;
    roleDescription: string;
  }>;
}

export default function UserForm({ mode, userId, permissions }: UserFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    is_staff: false,
    is_active: true,
    roles: [] as string[],
  });
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(mode === 'edit');
  const [rolesLoading, setRolesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch user data for editing
  useEffect(() => {
    if (mode === 'edit' && userId) {
      fetchUser();
    }
  }, [mode, userId]);

  // Fetch available roles
  useEffect(() => {
    if (permissions.canManageRoles) {
      fetchRoles();
    } else {
      setRolesLoading(false);
    }
  }, [permissions.canManageRoles]);

  const fetchUser = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${userId}/`
      );
      if (response.ok) {
        const data = await response.json();
        const { user } = data;
        setFormData({
          username: user.username,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          password: '', // Don&apos;t populate password for edit mode
          is_staff: user.is_staff,
          is_active: user.is_active,
          roles: user.roles.map((r: any) => r.roleName),
        });
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/`
      );
      if (response.ok) {
        const data = await response.json();
        setAvailableRoles(data.roles ?? []);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setRolesLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle role selection
  const handleRoleToggle = (roleName: string) => {
    setFormData(prev => ({
      ...prev,
      roles: prev.roles.includes(roleName)
        ? prev.roles.filter(r => r !== roleName)
        : [...prev.roles, roleName],
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }

    if (mode === 'create' && !formData.password.trim()) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);

      const url =
        mode === 'create'
          ? `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/create/`
          : `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${userId}/`;

      const method = mode === 'create' ? 'POST' : 'PATCH';

      const requestData: {
        username: string;
        email: string;
        first_name: string;
        last_name: string;
        is_staff: boolean;
        is_active: boolean;
        password?: string;
      } = {
        username: formData.username,
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        is_staff: formData.is_staff,
        is_active: formData.is_active,
      };

      // Only include password for create mode
      if (mode === 'create') {
        requestData.password = formData.password;
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? `Failed to ${mode} user`);
      }

      // Handle role assignment separately if roles are provided
      if (formData.roles.length > 0) {
        try {
          const roleResponse = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/users/${mode === 'create' ? 'new' : userId}/roles/`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                roles: formData.roles,
              }),
            }
          );

          if (!roleResponse.ok) {
            console.warn('User created but role assignment failed');
          }
        } catch (roleError) {
          console.warn('User created but role assignment failed:', roleError);
        }
      }

      // Redirect back to users list
      router.push('/admin/users');
    } catch (error: unknown) {
      console.error(`Error ${mode}ing user:`, error);
      const errorMessage =
        error instanceof Error ? error.message : 'An unexpected error occurred';
      setErrors({ submit: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className='max-w-2xl mx-auto space-y-6'>
      {/* Back Button */}
      <Button
        variant='ghost'
        onClick={() => router.back()}
        className='flex items-center space-x-2'
      >
        <ArrowLeft className='w-4 h-4' />
        <span>Back to Users</span>
      </Button>

      <Card className='p-6'>
        <form onSubmit={handleSubmit} className='space-y-6'>
          {/* Basic Information */}
          <div className='space-y-4'>
            <div className='flex items-center space-x-2 mb-4'>
              <User className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Basic Information
              </h2>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Username */}
              <div>
                <Label htmlFor='username'>Username *</Label>
                <Input
                  id='username'
                  type='text'
                  value={formData.username}
                  onChange={e => handleInputChange('username', e.target.value)}
                  placeholder='Enter username'
                  className={errors.username ? 'border-red-500' : ''}
                />
                {errors.username && (
                  <p className='text-red-500 text-sm mt-1'>{errors.username}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <Label htmlFor='email'>Email Address *</Label>
                <Input
                  id='email'
                  type='email'
                  value={formData.email}
                  onChange={e => handleInputChange('email', e.target.value)}
                  placeholder="Enter user's email address"
                  className={errors.email ? 'border-red-500' : ''}
                />
                {errors.email && (
                  <p className='text-red-500 text-sm mt-1'>{errors.email}</p>
                )}
              </div>

              {/* First Name */}
              <div>
                <Label htmlFor='first_name'>First Name *</Label>
                <Input
                  id='first_name'
                  type='text'
                  value={formData.first_name}
                  onChange={e =>
                    handleInputChange('first_name', e.target.value)
                  }
                  placeholder='Enter first name'
                  className={errors.first_name ? 'border-red-500' : ''}
                />
                {errors.first_name && (
                  <p className='text-red-500 text-sm mt-1'>
                    {errors.first_name}
                  </p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <Label htmlFor='last_name'>Last Name *</Label>
                <Input
                  id='last_name'
                  type='text'
                  value={formData.last_name}
                  onChange={e => handleInputChange('last_name', e.target.value)}
                  placeholder='Enter last name'
                  className={errors.last_name ? 'border-red-500' : ''}
                />
                {errors.last_name && (
                  <p className='text-red-500 text-sm mt-1'>
                    {errors.last_name}
                  </p>
                )}
              </div>

              {/* Password (create mode only) */}
              {mode === 'create' && (
                <div className='md:col-span-2'>
                  <Label htmlFor='password'>Password *</Label>
                  <Input
                    id='password'
                    type='password'
                    value={formData.password}
                    onChange={e =>
                      handleInputChange('password', e.target.value)
                    }
                    placeholder='Enter password'
                    className={errors.password ? 'border-red-500' : ''}
                  />
                  {errors.password && (
                    <p className='text-red-500 text-sm mt-1'>
                      {errors.password}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* User Permissions */}
          <div className='space-y-4'>
            <div className='flex items-center space-x-2 mb-4'>
              <UserCheck className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                User Permissions
              </h2>
            </div>

            <div className='space-y-4'>
              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='is_staff'
                  checked={formData.is_staff}
                  onCheckedChange={(checked: boolean) =>
                    setFormData(prev => ({ ...prev, is_staff: checked }))
                  }
                />
                <Label htmlFor='is_staff' className='text-sm font-medium'>
                  Staff Access
                </Label>
                <span className='text-xs text-gray-500'>
                  Can access admin panel
                </span>
              </div>

              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='is_active'
                  checked={formData.is_active}
                  onCheckedChange={(checked: boolean) =>
                    setFormData(prev => ({ ...prev, is_active: checked }))
                  }
                />
                <Label htmlFor='is_active' className='text-sm font-medium'>
                  Active User
                </Label>
                <span className='text-xs text-gray-500'>
                  User account is active
                </span>
              </div>
            </div>
          </div>

          {/* Roles Section */}
          {permissions.canManageRoles && (
            <div className='space-y-4'>
              <div className='flex items-center space-x-2 mb-4'>
                <Shield className='w-5 h-5 text-gray-500' />
                <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                  Role Assignment
                </h2>
              </div>

              <div className='space-y-3 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg p-4'>
                {rolesLoading ? (
                  <div className='flex items-center space-x-2'>
                    <Loader2 className='w-4 h-4 animate-spin' />
                    <span className='text-sm text-gray-500'>
                      Loading roles...
                    </span>
                  </div>
                ) : (
                  availableRoles.map(role => (
                    <label
                      key={role.id}
                      className='flex items-start space-x-3 cursor-pointer p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
                    >
                      <input
                        type='checkbox'
                        checked={formData.roles.includes(role.name)}
                        onChange={() => handleRoleToggle(role.name)}
                        className='mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                      />
                      <div className='flex-1'>
                        <div className='flex items-center space-x-2'>
                          <span className='text-sm font-medium text-gray-900 dark:text-white'>
                            {role.name}
                          </span>
                          {role.isSystem && (
                            <span className='inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300'>
                              System
                            </span>
                          )}
                        </div>
                        {role.description && (
                          <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                            {role.description}
                          </p>
                        )}
                      </div>
                    </label>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Submit Error */}
          {errors.submit && (
            <div className='p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md'>
              <p className='text-red-800 dark:text-red-400 text-sm'>
                {errors.submit}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className='flex items-center justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700'>
            <Button
              type='button'
              variant='outline'
              onClick={() => router.back()}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              type='submit'
              disabled={saving}
              className='flex items-center space-x-2'
            >
              {saving && <Loader2 className='w-4 h-4 animate-spin' />}
              <Save className='w-4 h-4' />
              <span>{mode === 'create' ? 'Create User' : 'Save Changes'}</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
