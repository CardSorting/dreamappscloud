'use client';

import CategoryCard from '@/components/CategoryCard';
import CategorySearchBar from '@/components/CategorySearchBar';
import { DjangoCategory } from '@/lib/djangoSchema';
import { ensureArray } from '@/lib/jsonUtils';
import { useState } from 'react';

interface CategoriesClientProps {
  popularCategories: DjangoCategory[];
  otherCategories: DjangoCategory[];
}

export default function CategoriesClient({
  popularCategories,
  otherCategories,
}: CategoriesClientProps) {
  const [filteredPopular, setFilteredPopular] = useState(popularCategories);
  const [filteredOther, setFilteredOther] = useState(otherCategories);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handlePopularFilter = (categories: DjangoCategory[]) => {
    setFilteredPopular(categories);
    setShowSearchResults(true);
  };

  const handleOtherFilter = (categories: DjangoCategory[]) => {
    setFilteredOther(categories);
    setShowSearchResults(true);
  };

  const handleClearSearch = () => {
    setFilteredPopular(popularCategories);
    setFilteredOther(otherCategories);
    setShowSearchResults(false);
  };

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
      {/* Search Bar */}
      <CategorySearchBar
        categories={[...popularCategories, ...otherCategories]}
        onFilteredCategories={filtered => {
          const popular = filtered.filter(cat => cat.app_count > 500);
          const other = filtered.filter(cat => cat.app_count <= 500);
          setFilteredPopular(popular);
          setFilteredOther(other);
          setShowSearchResults(true);
        }}
      />

      {/* Search Results or Default View */}
      {showSearchResults ? (
        <div>
          <div className='flex items-center justify-between mb-8'>
            <div>
              <h2 className='text-3xl font-bold text-gray-900 mb-2'>
                Search Results
              </h2>
              <p className='text-gray-600'>Categories matching your search</p>
            </div>
            <button
              onClick={handleClearSearch}
              className='text-primary-600 hover:text-primary-700 font-medium'
            >
              Clear Search
            </button>
          </div>

          {filteredPopular.length > 0 && (
            <div className='mb-12'>
              <h3 className='text-xl font-semibold text-gray-800 mb-6'>
                Popular Categories
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
                {filteredPopular.map(category => (
                  <div key={category.id} className='group'>
                    <CategoryCard category={category} />
                    {ensureArray(category.featured_apps).length > 0 && (
                      <div className='mt-4 p-4 bg-white rounded-lg shadow-sm border border-gray-200 group-hover:shadow-md transition-shadow'>
                        <h4 className='text-sm font-medium text-gray-700 mb-3'>
                          Featured Apps
                        </h4>
                        <div className='flex space-x-3'>
                          {ensureArray(category.featured_apps)
                            .slice(0, 3)
                            .map((appId, index) => (
                              <div key={appId} className='flex-shrink-0'>
                                <div className='w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center'>
                                  <span className='text-gray-400 text-xs'>
                                    App {index + 1}
                                  </span>
                                </div>
                              </div>
                            ))}
                          {category.featured_apps.length === 3 && (
                            <div className='flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center'>
                              <span className='text-xs text-gray-500'>
                                +{category.app_count - 3}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredOther.length > 0 && (
            <div>
              <h3 className='text-xl font-semibold text-gray-800 mb-6'>
                Other Categories
              </h3>
              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'>
                {filteredOther.map(category => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          )}

          {filteredPopular.length === 0 && filteredOther.length === 0 && (
            <div className='text-center py-12'>
              <div className='text-gray-400 mb-4'>
                <svg
                  className='mx-auto h-12 w-12'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                  />
                </svg>
              </div>
              <h3 className='text-lg font-medium text-gray-900 mb-2'>
                No categories found
              </h3>
              <p className='text-gray-600 mb-4'>
                Try adjusting your search terms or browse all categories
              </p>
              <button
                onClick={handleClearSearch}
                className='inline-flex items-center px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors'
              >
                View All Categories
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Popular Categories Section */}
          {popularCategories.length > 0 && (
            <div className='mb-16'>
              <div className='flex items-center justify-between mb-8'>
                <div>
                  <h2 className='text-3xl font-bold text-gray-900 mb-2'>
                    Popular Categories
                  </h2>
                  <p className='text-gray-600'>
                    Most popular and highly-rated app categories
                  </p>
                </div>
                <div className='hidden md:flex items-center space-x-2 text-sm text-gray-500'>
                  <span>🔥 Trending</span>
                </div>
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
                {popularCategories.map(category => (
                  <div key={category.id} className='group'>
                    <CategoryCard category={category} />
                    {/* Featured Apps Preview */}
                    {ensureArray(category.featured_apps).length > 0 && (
                      <div className='mt-4 p-4 bg-white rounded-lg shadow-sm border border-gray-200 group-hover:shadow-md transition-shadow'>
                        <h4 className='text-sm font-medium text-gray-700 mb-3'>
                          Featured Apps
                        </h4>
                        <div className='flex space-x-3'>
                          {ensureArray(category.featured_apps)
                            .slice(0, 3)
                            .map((appId, index) => (
                              <div key={appId} className='flex-shrink-0'>
                                <div className='w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center'>
                                  <span className='text-gray-400 text-xs'>
                                    App {index + 1}
                                  </span>
                                </div>
                              </div>
                            ))}
                          {category.featured_apps.length === 3 && (
                            <div className='flex-shrink-0 w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center'>
                              <span className='text-xs text-gray-500'>
                                +{category.app_count - 3}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Other Categories Section */}
          {otherCategories.length > 0 && (
            <div>
              <div className='mb-8'>
                <h2 className='text-3xl font-bold text-gray-900 mb-2'>
                  All Categories
                </h2>
                <p className='text-gray-600'>
                  Explore all available app categories
                </p>
              </div>

              <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6'>
                {otherCategories.map(category => (
                  <CategoryCard key={category.id} category={category} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Call to Action */}
      <div className='mt-16 text-center'>
        <div className='bg-white rounded-2xl shadow-lg p-8 border border-gray-200'>
          <h3 className='text-2xl font-bold text-gray-900 mb-4'>
            Can&apos;t find what you're looking for?
          </h3>
          <p className='text-gray-600 mb-6'>
            Try our advanced search to find apps by name, developer, or features
          </p>
          <a
            href='/search'
            className='inline-flex items-center px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors'
          >
            Search Apps
            <svg
              className='ml-2 w-4 h-4'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
