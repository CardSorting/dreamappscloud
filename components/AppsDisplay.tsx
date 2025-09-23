'use client';

import type { DjangoAIModel } from '@/lib/djangoSchema';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import AppCard from './AppCard';
import AppListItem from './AppListItem';

interface AppsDisplayProps {
  apps: DjangoAIModel[];
}

export default function AppsDisplay({ apps }: AppsDisplayProps) {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const view = (searchParams.get('view') as 'grid' | 'list') || 'grid';
    setViewMode(view);
  }, [searchParams]);

  if (apps.length === 0) {
    return null;
  }

  if (viewMode === 'list') {
    return (
      <div className='space-y-4'>
        {apps.map(app => (
          <AppListItem key={app.id} app={app} />
        ))}
      </div>
    );
  }

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
      {apps.map(app => (
        <AppCard key={app.id} app={app} />
      ))}
    </div>
  );
}
