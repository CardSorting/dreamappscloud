import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import UserManagement from '@/components/admin/UserManagement'

export default async function AdminUsersPage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_CREATE),
    canUpdateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_UPDATE),
    canDeleteUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_DELETE),
    canManageRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <UserManagement 
      currentUser={session.user} 
      permissions={permissions}
    />
  )
}
