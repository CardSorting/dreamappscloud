import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import RoleDetails from '@/components/admin/RoleDetails'

export default async function RoleDetailsPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can read roles
  const canReadRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_READ)
  if (!canReadRoles) {
    redirect('/admin/roles')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE),
    canUpdateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_UPDATE),
    canDeleteRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_DELETE),
    canManagePermissions: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <RoleDetails 
      roleId={params.id}
      permissions={permissions}
    />
  )
}
