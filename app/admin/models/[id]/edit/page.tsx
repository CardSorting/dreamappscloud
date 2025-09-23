import { EditModelSkeleton } from '@/components/LoadingSkeleton';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import EditModelClient from './EditModelClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params: _params,
}: PageProps): Promise<Metadata> {
  return {
    title: `Edit Model - Admin Panel`,
    description: 'Edit AI model details',
  };
}

export default async function EditModelPage({ params }: PageProps) {
  const { id } = await params;

  // Check if user has model management permissions using Django RBAC
  const hasModelPermission = await checkDjangoPermission('models:manage');
  if (!hasModelPermission) {
    redirect('/admin?error=access-denied');
  }

  // TODO: Implement Django-based role checking for model type changes
  // For now, allow all users with model management permissions to change model types
  // This can be enhanced later with specific Django permissions like 'models:change_type'
  const canChangeModelType = true;

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Edit Model
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            Edit AI model information and settings.
          </p>
        </div>
      </div>

      <Suspense fallback={<EditModelSkeleton />}>
        <EditModelClient modelId={id} canChangeModelType={canChangeModelType} />
      </Suspense>
    </div>
  );
}
