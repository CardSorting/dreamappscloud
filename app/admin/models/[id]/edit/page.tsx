import { Suspense } from 'react'
import { Metadata } from 'next'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { redirect } from 'next/navigation'
import EditModelClient from './EditModelClient'
import { EditModelSkeleton } from '@/components/LoadingSkeleton'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return {
    title: `Edit Model - Admin Panel`,
    description: 'Edit AI model details',
  }
}

export default async function EditModelPage({ params }: PageProps) {
  const { id } = await params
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
            Edit Model
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Edit AI model information and settings.
          </p>
        </div>
      </div>

      <Suspense fallback={<EditModelSkeleton />}>
        <EditModelClient modelId={id} />
      </Suspense>
    </div>
  )
}
