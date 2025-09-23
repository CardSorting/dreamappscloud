import UserManagement from '@/components/admin/UserManagement';
import { checkDjangoAdminAccess } from '@/lib/djangoAuth';

export default async function AdminUsersPage() {
  // Check Django admin access and get user info
  const { user: currentUser, permissions } = await checkDjangoAdminAccess();

  if (!currentUser) {
    return (
      <div className='flex items-center justify-center h-64'>
        <div className='text-center'>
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

  return <UserManagement currentUser={currentUser} permissions={permissions} />;
}
