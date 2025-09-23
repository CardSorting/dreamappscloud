'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Loader2, Shield, Key, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import LoadingSkeleton from '@/components/LoadingSkeleton';

interface RoleFormProps {
  mode: 'create' | 'edit';
  roleId?: string;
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
  permissions: Permission[];
  userCount: number;
}

export default function RoleForm({ mode, roleId, permissions }: RoleFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: [] as string[],
  });
  const [availablePermissions, setAvailablePermissions] = useState<
    Permission[]
  >([]);
  const [loading, setLoading] = useState(mode === 'edit');
  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch role data for editing
  useEffect(() => {
    if (mode === 'edit' && roleId) {
      fetchRole();
    }
  }, [mode, roleId]);

  // Fetch available permissions
  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchRole = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/${roleId}/`
      );
      if (response.ok) {
        const data = await response.json();
        const role: RoleData = data.role;
        setFormData({
          name: role.name,
          description: role.description ?? '',
          permissions: role.permissions.map(p => p.id),
        });
      }
    } catch (error) {
      console.error('Error fetching role:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/`
      );
      if (response.ok) {
        const data = await response.json();
        setAvailablePermissions(data.availablePermissions ?? []);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
    } finally {
      setPermissionsLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Handle permission selection
  const handlePermissionToggle = (permissionId: string) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId],
    }));
  };

  // Select all permissions for a resource
  const handleResourceToggle = (
    resource: string,
    resourcePermissions: Permission[]
  ) => {
    const resourcePermissionIds = resourcePermissions.map(p => p.id);
    const allSelected = resourcePermissionIds.every(id =>
      formData.permissions.includes(id)
    );

    if (allSelected) {
      // Remove all permissions for this resource
      setFormData(prev => ({
        ...prev,
        permissions: prev.permissions.filter(
          id => !resourcePermissionIds.includes(id)
        ),
      }));
    } else {
      // Add all permissions for this resource
      setFormData(prev => ({
        ...prev,
        permissions: [
          ...new Set([...prev.permissions, ...resourcePermissionIds]),
        ],
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Role name is required';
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
          ? `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/`
          : `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/roles/${roleId}/`;

      const method = mode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? `Failed to ${mode} role`);
      }

      // Redirect back to roles list
      router.push('/admin/roles');
    } catch (error: any) {
      console.error(`Error ${mode}ing role:`, error);
      setErrors({ submit: error.message });
    } finally {
      setSaving(false);
    }
  };

  // Group permissions by resource
  const groupPermissionsByResource = (perms: Permission[]) => {
    return perms.reduce(
      (acc, perm) => {
        const resource = perm.resource ?? 'unknown';
        if (!acc[resource]) {
          acc[resource] = [];
        }
        acc[resource].push(perm);
        return acc;
      },
      {} as Record<string, Permission[]>
    );
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  const groupedPermissions = groupPermissionsByResource(availablePermissions);

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      {/* Back Button */}
      <Button
        variant='ghost'
        onClick={() => router.back()}
        className='flex items-center space-x-2'
      >
        <ArrowLeft className='w-4 h-4' />
        <span>Back to Roles</span>
      </Button>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Role Information */}
        <div className='lg:col-span-1'>
          <Card className='p-6'>
            <form onSubmit={handleSubmit}>
              <div className='space-y-4'>
                <div className='flex items-center space-x-2 mb-4'>
                  <Shield className='w-5 h-5 text-gray-500' />
                  <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                    Role Information
                  </h2>
                </div>

                {/* Name */}
                <div>
                  <Label htmlFor='name'>Role Name *</Label>
                  <Input
                    id='name'
                    type='text'
                    value={formData.name}
                    onChange={e => handleInputChange('name', e.target.value)}
                    placeholder='Enter role name'
                    className={errors.name ? 'border-red-500' : ''}
                  />
                  {errors.name && (
                    <p className='text-red-500 text-sm mt-1'>{errors.name}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <Label htmlFor='description'>Description</Label>
                  <textarea
                    id='description'
                    value={formData.description}
                    onChange={e =>
                      handleInputChange('description', e.target.value)
                    }
                    placeholder='Enter role description'
                    rows={3}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                  />
                </div>

                {/* Submit Error */}
                {errors.submit && (
                  <div className='p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md'>
                    <p className='text-red-800 dark:text-red-400 text-sm'>
                      {errors.submit}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className='flex flex-col space-y-2 pt-4 border-t border-gray-200 dark:border-gray-700'>
                  <Button
                    type='submit'
                    disabled={saving}
                    className='flex items-center justify-center space-x-2'
                  >
                    {saving && <Loader2 className='w-4 h-4 animate-spin' />}
                    <Save className='w-4 h-4' />
                    <span>
                      {mode === 'create' ? 'Create Role' : 'Save Changes'}
                    </span>
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => router.back()}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>

        {/* Permissions */}
        <div className='lg:col-span-2'>
          <Card className='p-6'>
            <div className='flex items-center space-x-2 mb-6'>
              <Key className='w-5 h-5 text-gray-500' />
              <h2 className='text-lg font-medium text-gray-900 dark:text-white'>
                Permissions
              </h2>
            </div>

            {permissionsLoading ? (
              <div className='flex items-center space-x-2'>
                <Loader2 className='w-4 h-4 animate-spin' />
                <span className='text-sm text-gray-500'>
                  Loading permissions...
                </span>
              </div>
            ) : (
              <div className='space-y-6'>
                {Object.entries(groupedPermissions).map(
                  ([resource, resourcePermissions]) => {
                    const allSelected = resourcePermissions.every(p =>
                      formData.permissions.includes(p.id)
                    );
                    const someSelected = resourcePermissions.some(p =>
                      formData.permissions.includes(p.id)
                    );

                    return (
                      <div
                        key={resource}
                        className='border border-gray-200 dark:border-gray-700 rounded-lg p-4'
                      >
                        <div className='flex items-center justify-between mb-4'>
                          <div className='flex items-center space-x-2'>
                            <h3 className='text-sm font-medium text-gray-900 dark:text-white capitalize'>
                              {resource}
                            </h3>
                            <span className='text-xs text-gray-500 dark:text-gray-400'>
                              ({resourcePermissions.length} permissions)
                            </span>
                          </div>
                          <button
                            type='button'
                            onClick={() =>
                              handleResourceToggle(
                                resource,
                                resourcePermissions
                              )
                            }
                            className={`text-xs px-2 py-1 rounded ${
                              allSelected
                                ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300'
                                : someSelected
                                  ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-300'
                                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            {allSelected ? 'Deselect All' : 'Select All'}
                          </button>
                        </div>

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                          {resourcePermissions.map(permission => (
                            <label
                              key={permission.id}
                              className='flex items-start space-x-3 cursor-pointer p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors'
                            >
                              <input
                                type='checkbox'
                                checked={formData.permissions.includes(
                                  permission.id
                                )}
                                onChange={() =>
                                  handlePermissionToggle(permission.id)
                                }
                                className='mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                              />
                              <div className='flex-1 min-w-0'>
                                <div className='flex items-center space-x-1'>
                                  <span className='text-sm font-medium text-gray-900 dark:text-white'>
                                    {permission.action}
                                  </span>
                                  <span className='text-xs text-gray-500 dark:text-gray-400'>
                                    ({permission.name})
                                  </span>
                                </div>
                                {permission.description && (
                                  <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                                    {permission.description}
                                  </p>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  }
                )}

                {Object.keys(groupedPermissions).length === 0 && (
                  <div className='text-center py-8'>
                    <Key className='w-12 h-12 text-gray-400 mx-auto mb-4' />
                    <h3 className='text-sm font-medium text-gray-900 dark:text-white mb-2'>
                      No permissions available
                    </h3>
                    <p className='text-sm text-gray-500 dark:text-gray-400'>
                      There are no permissions to assign to this role.
                    </p>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
