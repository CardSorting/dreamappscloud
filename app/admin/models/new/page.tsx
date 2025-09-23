import { NewModelSkeleton } from '@/components/LoadingSkeleton';
import { checkDjangoPermission } from '@/lib/djangoAuth';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import NewModelClient from './NewModelClient';

export const metadata: Metadata = {
  title: 'Add New Model - Admin Panel',
  description: 'Add a new AI model to the system',
};

export default async function NewModelPage() {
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
            Add New Model
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-2'>
            Create a new AI model entry in the system.
          </p>
        </div>
      </div>

      <Suspense fallback={<NewModelSkeleton />}>
        <NewModelClient />
      </Suspense>
    </div>
  );
}
