import RoleForm from '@/components/admin/RoleForm';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function EditRolePage({
  params,
}: {
  params: { id: string };
}) {
  // Check if user can update roles using Django RBAC
  const canUpdateRoles = await checkDjangoPermission('roles:update');
  if (!canUpdateRoles) {
    redirect('/admin/roles');
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: await checkDjangoPermission('roles:create'),
    canUpdateRoles: true,
    canDeleteRoles: await checkDjangoPermission('roles:delete'),
    canManagePermissions: await checkDjangoPermission('roles:manage'),
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
          Edit Role
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>
          Update role information and manage permissions.
        </p>
      </div>

      <RoleForm mode='edit' roleId={params.id} permissions={permissions} />
    </div>
  );
}
