import { Suspense } from 'react'
import { Metadata } from 'next'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import ModelsManagementClient from './ModelsManagementClient'
import { ModelsPageSkeleton } from '@/components/LoadingSkeleton'

export const metadata: Metadata = {
  title: 'Model Management - Admin Panel',
  description: 'Manage AI models in the admin panel',
}

export default async function ModelsManagementPage() {
  const session = await getCurrentSession()
  
  if (!session?.user) {
    redirect('/auth/signin?callbackUrl=/admin/models')
  }

  // Check if user has model management permissions
  const hasModelPermission = await hasPermission(session.user.id, PERMISSIONS.MODELS_MANAGE)
  if (!hasModelPermission) {
    redirect('/admin?error=access-denied')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Model Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage AI models, add new models, edit existing ones, and moderate content.
          </p>
        </div>
      </div>

      <Suspense fallback={<ModelsPageSkeleton />}>
        <ModelsManagementClient />
      </Suspense>
    </div>
  )
}
