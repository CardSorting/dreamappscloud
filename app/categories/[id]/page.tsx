import { notFound } from 'next/navigation';
import CategorySidebar from '@/components/CategorySidebar';
import Pagination from '@/components/Pagination';
import CategoryPageSearchBar from '@/components/CategoryPageSearchBar';
import SortDropdown from '@/components/SortDropdown';
import ViewToggle from '@/components/ViewToggle';
import AppsDisplay from '@/components/AppsDisplay';
import Breadcrumb from '@/components/Breadcrumb';
import { getCategory, getCategories } from '@/lib/api';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface CategoryPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    page?: string;
    limit?: string;
    price?: string;
    rating?: string;
    sortBy?: string;
    subcategory?: string;
    search?: string;
    view?: string;
  }>;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  try {
    const { id } = await params;
    const resolvedSearchParams = await searchParams;
    const page = parseInt(resolvedSearchParams.page ?? '1');
    const limit = parseInt(resolvedSearchParams.limit ?? '12');

    const [categoryData, allCategories] = await Promise.all([
      getCategory(id, {
        page,
        limit,
        ...(resolvedSearchParams.price && {
          price: resolvedSearchParams.price,
        }),
        ...(resolvedSearchParams.rating && {
          rating: resolvedSearchParams.rating,
        }),
        ...(resolvedSearchParams.sortBy && {
          sortBy: resolvedSearchParams.sortBy,
        }),
        ...(resolvedSearchParams.subcategory && {
          subcategory: resolvedSearchParams.subcategory,
        }),
        ...(resolvedSearchParams.search && {
          search: resolvedSearchParams.search,
        }),
      }),
      getCategories(),
    ]);

    const { category, apps: categoryApps, pagination } = categoryData;

    return (
      <div className='min-h-screen bg-gray-50'>
        {/* Header */}
        <div className='bg-white border-b border-gray-200'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
            {/* Enhanced Breadcrumbs */}
            <Breadcrumb
              items={[
                { label: 'Home', href: '/', icon: '🏠' },
                { label: 'Categories', href: '/categories' },
                { label: category.name, icon: category.icon, current: true },
              ]}
              className='mb-4'
            />

            {/* Quick Back Button */}
            <Link
              href='/categories'
              className='inline-flex items-center space-x-2 text-gray-600 hover:text-primary-600 transition-colors mb-4 text-sm'
            >
              <ArrowLeft className='w-4 h-4' />
              <span>Back to All Categories</span>
            </Link>

            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-4'>
                <div className='text-4xl'>{category.icon}</div>
                <div>
                  <h1 className='text-3xl font-bold text-gray-900'>
                    {category.name}
                  </h1>
                  <p className='text-gray-600'>
                    {pagination.totalItems.toLocaleString()} apps available
                    {resolvedSearchParams.search && (
                      <span className='ml-2 text-primary-600'>
                        • Searching for "{resolvedSearchParams.search}"
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* View Toggle */}
              <ViewToggle />
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className='bg-white border-b border-gray-200'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
            <CategoryPageSearchBar categoryId={id} />
          </div>
        </div>

        {/* Main Content */}
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='flex flex-col lg:flex-row gap-8'>
            {/* Sidebar */}
            <div className='lg:w-80 flex-shrink-0'>
              <CategorySidebar categories={allCategories} />
            </div>

            {/* Main Content Area */}
            <div className='flex-1 min-w-0'>
              {/* Results Header */}
              <div className='flex items-center justify-between mb-6'>
                <div>
                  <h2 className='text-lg font-medium text-gray-900'>
                    {categoryApps.length > 0 ? (
                      <>
                        Showing{' '}
                        {(pagination.currentPage - 1) *
                          pagination.itemsPerPage +
                          1}
                        -
                        {Math.min(
                          pagination.currentPage * pagination.itemsPerPage,
                          pagination.totalItems
                        )}{' '}
                        of {pagination.totalItems.toLocaleString()} apps
                      </>
                    ) : (
                      'No apps found'
                    )}
                  </h2>
                  {resolvedSearchParams.search && (
                    <p className='text-sm text-gray-600 mt-1'>
                      Search results for "{resolvedSearchParams.search}"
                    </p>
                  )}
                </div>

                {/* Sort Dropdown */}
                <SortDropdown
                  currentSort={resolvedSearchParams.sortBy ?? 'popularity'}
                />
              </div>

              {/* Apps Display */}
              {categoryApps.length > 0 ? (
                <>
                  <div className='mb-8'>
                    <AppsDisplay apps={categoryApps} />
                  </div>

                  {/* Pagination */}
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.totalItems}
                    itemsPerPage={pagination.itemsPerPage}
                  />
                </>
              ) : (
                <div className='text-center py-12'>
                  <div className='text-6xl mb-4'>{category.icon}</div>
                  <h2 className='text-2xl font-bold text-gray-900 mb-2'>
                    No apps found
                  </h2>
                  <p className='text-gray-600 mb-4'>
                    {resolvedSearchParams.search
                      ? `No apps found matching "${resolvedSearchParams.search}"`
                      : 'There are no apps in this category yet.'}
                  </p>
                  {resolvedSearchParams.search && (
                    <Link
                      href={`/categories/${id}`}
                      className='inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-600 bg-primary-100 hover:bg-primary-200 transition-colors'
                    >
                      Clear search
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}
