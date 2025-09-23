import RoleManagement from '@/components/admin/RoleManagement';
import {
  checkDjangoAdminAccess,
  convertDjangoUserToFrontendUser,
} from '@/lib/djangoAuth';

export default async function AdminRolesPage() {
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
            You don&apos;t have admin access to manage roles.
          </p>
        </div>
      </div>
    );
  }

  // Convert Django user to frontend User type
  const frontendUser = convertDjangoUserToFrontendUser(currentUser);

  return (
    <RoleManagement currentUser={frontendUser} permissions={permissions} />
  );
}
