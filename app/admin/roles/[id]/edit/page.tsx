import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import RoleForm from '@/components/admin/RoleForm'

export default async function EditRolePage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can update roles
  const canUpdateRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_UPDATE)
  if (!canUpdateRoles) {
    redirect('/admin/roles')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE),
    canUpdateRoles: true,
    canDeleteRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_DELETE),
    canManagePermissions: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Edit Role
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Update role information and manage permissions.
        </p>
      </div>

      <RoleForm 
        mode="edit"
        roleId={params.id}
        permissions={permissions}
      />
    </div>
  )
}
