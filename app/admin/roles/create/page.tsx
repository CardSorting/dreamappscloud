import RoleForm from '@/components/admin/RoleForm';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function CreateRolePage() {
  // Check if user can create roles using Django RBAC
  const canCreateRoles = await checkDjangoPermission('roles:create');
  if (!canCreateRoles) {
    redirect('/admin/roles');
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: true,
    canUpdateRoles: await checkDjangoPermission('roles:update'),
    canDeleteRoles: await checkDjangoPermission('roles:delete'),
    canManagePermissions: await checkDjangoPermission('roles:manage'),
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
          Create New Role
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>
          Create a new role and assign permissions.
        </p>
      </div>

      <RoleForm mode='create' permissions={permissions} />
    </div>
  );
}
