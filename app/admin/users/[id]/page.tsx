import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import UserDetails from '@/components/admin/UserDetails'

export default async function UserDetailsPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can read users
  const canReadUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_READ)
  if (!canReadUsers) {
    redirect('/admin/users')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_CREATE),
    canUpdateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_UPDATE),
    canDeleteUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_DELETE),
    canManageRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <UserDetails 
      userId={params.id}
      currentUser={session.user}
      permissions={permissions}
    />
  )
}
