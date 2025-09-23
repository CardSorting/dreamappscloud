import UserForm from '@/components/admin/UserForm';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function EditUserPage({
  params,
}: {
  params: { id: string };
}) {
  // Check if user can update users using Django RBAC
  const canUpdateUsers = await checkDjangoPermission('users:update');
  if (!canUpdateUsers) {
    redirect('/admin/users');
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: await checkDjangoPermission('users:create'),
    canUpdateUsers: true,
    canDeleteUsers: await checkDjangoPermission('users:delete'),
    canManageRoles: await checkDjangoPermission('roles:manage'),
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
          Edit User
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>
          Update user information and manage their roles.
        </p>
      </div>

      <UserForm mode='edit' userId={params.id} permissions={permissions} />
    </div>
  );
}
