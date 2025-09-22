import { Suspense } from 'react'
import { Metadata } from 'next'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect, notFound } from 'next/navigation'
import ModelDetailClient from './ModelDetailClient'
import { ModelDetailSkeleton } from '@/components/LoadingSkeleton'

interface PageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return {
    title: `Model Details - Admin Panel`,
    description: 'View and manage AI model details',
  }
}

export default async function ModelDetailPage({ params }: PageProps) {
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
            Model Details
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            View and manage individual AI model information.
          </p>
        </div>
      </div>

      <Suspense fallback={<ModelDetailSkeleton />}>
        <ModelDetailClient modelId={params.id} />
      </Suspense>
    </div>
  )
}
