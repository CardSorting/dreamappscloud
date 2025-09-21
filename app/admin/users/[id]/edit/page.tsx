import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import UserForm from '@/components/admin/UserForm'

export default async function EditUserPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can update users
  const canUpdateUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_UPDATE)
  if (!canUpdateUsers) {
    redirect('/admin/users')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_CREATE),
    canUpdateUsers: true,
    canDeleteUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_DELETE),
    canManageRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Edit User
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Update user information and manage their roles.
        </p>
      </div>

      <UserForm 
        mode="edit"
        userId={params.id}
        permissions={permissions}
      />
    </div>
  )
}
