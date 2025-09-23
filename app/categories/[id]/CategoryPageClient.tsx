'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface CategoryPageClientProps {
  categoryId: string;
  children: React.ReactNode;
}

export default function CategoryPageClient({
  categoryId,
  children,
}: CategoryPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);

  const updateURL = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null ?? value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });

    // Reset to page 1 when filters change
    if (Object.keys(newParams).some(key => key !== 'page')) {
      params.delete('page');
    }

    router.push(`/categories/${categoryId}?${params.toString()}`);
  };

  const handleFilterChange = (filters: any) => {
    setIsLoading(true);
    updateURL(filters);
  };

  const handlePageChange = (page: number) => {
    setIsLoading(true);
    updateURL({ page: page.toString() });
  };

  const handleSortChange = (sortBy: string) => {
    setIsLoading(true);
    updateURL({ sortBy });
  };

  useEffect(() => {
    setIsLoading(false);
  }, [searchParams]);

  return (
    <div className={isLoading ? 'opacity-50 pointer-events-none' : ''}>
      {children}
    </div>
  );
}
