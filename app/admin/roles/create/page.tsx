import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import RoleForm from '@/components/admin/RoleForm'

export default async function CreateRolePage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can create roles
  const canCreateRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE)
  if (!canCreateRoles) {
    redirect('/admin/roles')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: true,
    canUpdateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_UPDATE),
    canDeleteRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_DELETE),
    canManagePermissions: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Create New Role
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Create a new role and assign permissions.
        </p>
      </div>

      <RoleForm 
        mode="create"
        permissions={permissions}
      />
    </div>
  )
}
