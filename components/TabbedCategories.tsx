'use client';

import { DjangoAIModel, DjangoCategory } from '@/lib/djangoSchema';
import Link from 'next/link';
import { useState } from 'react';
import FeaturedAppsCarousel from './FeaturedAppsCarousel';

// Create a type that extends DjangoCategory but overrides featured_apps
type CategoryWithFeaturedApps = Omit<DjangoCategory, 'featured_apps'> & {
  featured_apps?: DjangoAIModel[];
};

interface TabbedCategoriesProps {
  categories: CategoryWithFeaturedApps[];
}

export default function TabbedCategories({
  categories,
}: TabbedCategoriesProps) {
  const [activeTab, setActiveTab] = useState(0);
  const activeCategory = categories[activeTab];

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Tab Navigation */}
      <div className='mb-8'>
        <div className='border-b border-gray-200'>
          <nav
            className='-mb-px flex space-x-8 overflow-x-auto scrollbar-hide'
            aria-label='Tabs'
          >
            {categories.map((category, index) => (
              <button
                key={category.id}
                onClick={() => setActiveTab(index)}
                className={`
                  group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200
                  ${
                    activeTab === index
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <span className='text-2xl mr-3'>{category.icon}</span>
                <div className='text-left'>
                  <div className='font-semibold'>{category.name}</div>
                  <div className='text-xs text-gray-400'>
                    {category.app_count.toLocaleString()} apps
                  </div>
                </div>
                {activeTab === index && (
                  <div className='ml-2 w-2 h-2 bg-primary-500 rounded-full'></div>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className='min-h-[400px]'>
        {activeCategory && (
          <div className='space-y-6'>
            {/* Category Header */}
            <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-4'>
                  <div className='text-5xl'>{activeCategory.icon}</div>
                  <div>
                    <h2 className='text-3xl font-bold text-gray-900'>
                      {activeCategory.name}
                    </h2>
                    <p className='text-gray-600 mt-1'>
                      {activeCategory.app_count.toLocaleString()} apps available
                    </p>
                  </div>
                </div>
                <div className='hidden md:flex items-center space-x-4 text-sm text-gray-500'>
                  <div className='flex items-center'>
                    <div className='w-2 h-2 bg-green-500 rounded-full mr-2'></div>
                    <span>Most Popular</span>
                  </div>
                  <div className='flex items-center'>
                    <div className='w-2 h-2 bg-blue-500 rounded-full mr-2'></div>
                    <span>Trending</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Featured Apps Carousel */}
            {activeCategory.featured_apps &&
            activeCategory.featured_apps.length > 0 ? (
              <FeaturedAppsCarousel
                apps={activeCategory.featured_apps}
                categoryName={activeCategory.name}
                categoryId={activeCategory.id}
              />
            ) : (
              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center'>
                <div className='text-gray-400 mb-6'>
                  <svg
                    className='mx-auto h-16 w-16'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4'
                    />
                  </svg>
                </div>
                <h3 className='text-xl font-medium text-gray-900 mb-3'>
                  No featured apps yet
                </h3>
                <p className='text-gray-600 mb-6'>
                  Check back soon for featured apps in this category
                </p>
                <Link
                  href={`/categories/${activeCategory.id}`}
                  className='inline-flex items-center px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors'
                >
                  Browse All {activeCategory.name} Apps
                </Link>
              </div>
            )}

            {/* Category Stats */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                <div className='flex items-center'>
                  <div className='flex-shrink-0'>
                    <div className='w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center'>
                      <svg
                        className='w-5 h-5 text-green-600'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M13 7h8m0 0v8m0-8l-8 8-4-4-6 6'
                        />
                      </svg>
                    </div>
                  </div>
                  <div className='ml-4'>
                    <p className='text-sm font-medium text-gray-500'>
                      Total Apps
                    </p>
                    <p className='text-2xl font-bold text-gray-900'>
                      {activeCategory.app_count.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                <div className='flex items-center'>
                  <div className='flex-shrink-0'>
                    <div className='w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center'>
                      <svg
                        className='w-5 h-5 text-blue-600'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z'
                        />
                      </svg>
                    </div>
                  </div>
                  <div className='ml-4'>
                    <p className='text-sm font-medium text-gray-500'>
                      Featured Apps
                    </p>
                    <p className='text-2xl font-bold text-gray-900'>
                      {activeCategory.featured_apps?.length || 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                <div className='flex items-center'>
                  <div className='flex-shrink-0'>
                    <div className='w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center'>
                      <svg
                        className='w-5 h-5 text-purple-600'
                        fill='none'
                        stroke='currentColor'
                        viewBox='0 0 24 24'
                      >
                        <path
                          strokeLinecap='round'
                          strokeLinejoin='round'
                          strokeWidth={2}
                          d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                        />
                      </svg>
                    </div>
                  </div>
                  <div className='ml-4'>
                    <p className='text-sm font-medium text-gray-500'>Updated</p>
                    <p className='text-2xl font-bold text-gray-900'>Daily</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
