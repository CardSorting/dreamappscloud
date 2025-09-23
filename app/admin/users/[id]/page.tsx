import UserDetails from '@/components/admin/UserDetails';
import {
  checkDjangoAdminAccess,
  convertDjangoUserToFrontendUser,
} from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function UserDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  // Check Django admin access and get user info
  const { user: currentUser, permissions } = await checkDjangoAdminAccess();

  if (!currentUser) {
    redirect('/admin/users');
  }

  // Check if user can read users (basic admin access check)
  // Note: We'll add a specific 'users:read' permission check if needed
  if (!currentUser.is_staff) {
    redirect('/admin/users');
  }

  // Convert Django user to frontend User type
  const frontendUser = convertDjangoUserToFrontendUser(currentUser);

  return (
    <UserDetails
      userId={params.id}
      currentUser={frontendUser}
      permissions={permissions}
    />
  );
}
