import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, needsSystemSetup } from '@/lib/rbac'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'
import LoadingSkeleton from '@/components/LoadingSkeleton'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Check if system needs setup first
  const needsSetup = await needsSystemSetup()
  
  if (needsSetup) {
    // Use a more graceful redirect with a slight delay for smoother transition
    redirect('/admin-setup')
  }

  const session = await getCurrentSession()
  
  // Check if user is authenticated
  if (!session?.user) {
    redirect('/auth/signin?callbackUrl=/admin')
  }

  // Check if user has admin access
  const hasAdminAccess = await hasPermission(session.user.id, PERMISSIONS.ADMIN_ACCESS)
  if (!hasAdminAccess) {
    redirect('/?error=access-denied')
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <AdminSidebar user={session.user} />
        
        {/* Main content area */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <AdminHeader user={session.user} />
          
          {/* Main content */}
          <main className="flex-1 overflow-y-auto p-6">
            <Suspense fallback={<LoadingSkeleton />}>
              {children}
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  )
}
