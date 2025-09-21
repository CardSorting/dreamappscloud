import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import UserForm from '@/components/admin/UserForm'

export default async function CreateUserPage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Check if user can create users
  const canCreateUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_CREATE)
  if (!canCreateUsers) {
    redirect('/admin/users')
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canCreateUsers: true,
    canUpdateUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_UPDATE),
    canDeleteUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_DELETE),
    canManageRoles: await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Create New User
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Add a new user to the system and assign roles.
        </p>
      </div>

      <UserForm 
        mode="create"
        permissions={permissions}
      />
    </div>
  )
}
