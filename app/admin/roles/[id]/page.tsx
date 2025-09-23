import RoleDetails from '@/components/admin/RoleDetails';
import { checkDjangoAdminAccess } from '@/lib/djangoAuth';
import { redirect } from 'next/navigation';

export default async function RoleDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  // Check Django admin access and get user info
  const { user: currentUser, permissions } = await checkDjangoAdminAccess();

  if (!currentUser) {
    redirect('/admin/roles');
  }

  // Check if user can read roles (basic admin access check)
  // Note: We'll add a specific 'roles:read' permission check if needed
  if (!currentUser.is_staff) {
    redirect('/admin/roles');
  }

  return <RoleDetails roleId={params.id} permissions={permissions} />;
}
