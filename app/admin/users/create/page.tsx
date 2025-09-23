import UserForm from '@/components/admin/UserForm';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function CreateUserPage() {
  // Check if user can create users using Django RBAC
  const canCreateUsers = await checkDjangoPermission('users:create');
  if (!canCreateUsers) {
    redirect('/admin/users');
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: true,
    canUpdateUsers: await checkDjangoPermission('users:update'),
    canDeleteUsers: await checkDjangoPermission('users:delete'),
    canManageRoles: await checkDjangoPermission('roles:manage'),
  };

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
          Create New User
        </h1>
        <p className='text-gray-600 dark:text-gray-400 mt-1'>
          Add a new user to the system and assign roles.
        </p>
      </div>

      <UserForm mode='create' permissions={permissions} />
    </div>
  );
}
