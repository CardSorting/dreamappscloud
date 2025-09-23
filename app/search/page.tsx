import AppCard from '@/components/AppCard';
import FilterBar from '@/components/FilterBar';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import SearchBar from '@/components/SearchBar';
import { searchApps } from '@/lib/api';
import { Suspense } from 'react';

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    rating?: string;
    sortBy?: string;
  }>;
}

async function SearchResults({
  searchParams,
}: {
  searchParams: SearchPageProps['searchParams'];
}) {
  const resolvedSearchParams = await searchParams;
  if (!resolvedSearchParams.q) {
    return (
      <div className='text-center py-12'>
        <div className='text-6xl mb-4'>🔍</div>
        <h2 className='text-2xl font-bold text-gray-900 mb-2'>
          Start your search
        </h2>
        <p className='text-gray-600'>
          Search for apps, developers, or browse by category
        </p>
      </div>
    );
  }

  try {
    const { results, total, query } = await searchApps({
      q: resolvedSearchParams.q,
      ...(resolvedSearchParams.category && {
        category: resolvedSearchParams.category,
      }),
      ...(resolvedSearchParams.price && { price: resolvedSearchParams.price }),
      ...(resolvedSearchParams.rating && {
        rating: resolvedSearchParams.rating,
      }),
      ...(resolvedSearchParams.sortBy && {
        sortBy: resolvedSearchParams.sortBy,
      }),
    });

    if (results.length === 0) {
      return (
        <div className='text-center py-12'>
          <div className='text-6xl mb-4'>🔍</div>
          <h2 className='text-2xl font-bold text-gray-900 mb-2'>
            No apps found
          </h2>
          <p className='text-gray-600 mb-6'>
            Try adjusting your search terms or filters
          </p>
        </div>
      );
    }

    return (
      <>
        <div className='mb-6'>
          <h1 className='text-2xl font-bold text-gray-900 mb-2'>
            Search Results for "{query}"
          </h1>
          <p className='text-gray-600'>{total} apps found</p>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {results.map((app: any) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      </>
    );
  } catch (error) {
    return (
      <div className='text-center py-12'>
        <div className='text-6xl mb-4'>❌</div>
        <h2 className='text-2xl font-bold text-gray-900 mb-2'>Search failed</h2>
        <p className='text-gray-600'>
          There was an error performing your search. Please try again.
        </p>
      </div>
    );
  }
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Search Header */}
      <div className='bg-white border-b border-gray-200 sticky top-16 z-30'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='max-w-2xl mx-auto'>
            <SearchBar
              placeholder='Search for apps, developers, or categories...'
              showFilters={true}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <FilterBar />

      {/* Results */}
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <Suspense
          fallback={
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {[...Array(6)].map((_, i) => (
                <LoadingSkeleton key={i} />
              ))}
            </div>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
