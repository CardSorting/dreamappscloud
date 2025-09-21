import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import AdminDashboard from '@/components/admin/AdminDashboard'

export default async function AdminPage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    return null // This should be handled by the layout
  }

  // Get user permissions for conditional rendering
  const permissions = {
    canViewAnalytics: await hasPermission(session.user.id, PERMISSIONS.SYSTEM_ANALYTICS),
    canManageUsers: await hasPermission(session.user.id, PERMISSIONS.USERS_READ),
    canManageModels: await hasPermission(session.user.id, PERMISSIONS.MODELS_READ),
    canModerateContent: await hasPermission(session.user.id, PERMISSIONS.CONTENT_MODERATE),
    canManageSystem: await hasPermission(session.user.id, PERMISSIONS.SYSTEM_MANAGE),
  }

  return (
    <AdminDashboard 
      user={session.user} 
      permissions={permissions}
    />
  )
}
