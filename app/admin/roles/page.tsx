import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import RoleManagement from '@/components/admin/RoleManagement'

export default async function AdminRolesPage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE),
    canUpdateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_UPDATE),
    canDeleteRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_DELETE),
    canManagePermissions: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <RoleManagement 
      currentUser={session.user} 
      permissions={permissions}
    />
  )
}
