import { ModelDetailSkeleton } from '@/components/LoadingSkeleton';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import ModelDetailClient from './ModelDetailClient';

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({
  params: _params,
}: PageProps): Promise<Metadata> {
  return {
    title: `Model Details - Admin Panel`,
    description: 'View and manage AI model details',
  };
}

export default async function ModelDetailPage({ params }: PageProps) {
  // Check if user has model management permissions using Django RBAC
  const hasModelPermission = await checkDjangoPermission('models:manage');
  if (!hasModelPermission) {
    redirect('/admin?error=access-denied');
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            Model Details
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            View and manage individual AI model information.
          </p>
        </div>
      </div>

      <Suspense fallback={<ModelDetailSkeleton />}>
        <ModelDetailClient modelId={params.id} />
      </Suspense>
    </div>
  );
}
