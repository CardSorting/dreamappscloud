'use client';

import { DjangoCategory } from '@/lib/djangoSchema';
import { useMemo, useState } from 'react';

interface CategorySearchBarProps {
  categories: DjangoCategory[];
  onFilteredCategories: (categories: DjangoCategory[]) => void;
}

export default function CategorySearchBar({
  categories,
  onFilteredCategories,
}: CategorySearchBarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'app_count'>('app_count');

  const filteredAndSortedCategories = useMemo(() => {
    let filtered = categories;

    // Filter by search term
    if (searchTerm) {
      filtered = categories.filter(category =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort categories
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else {
        return b.app_count - a.app_count;
      }
    });

    return sorted;
  }, [categories, searchTerm, sortBy]);

  // Update parent component when filtered categories change
  useMemo(() => {
    onFilteredCategories(filteredAndSortedCategories);
  }, [filteredAndSortedCategories, onFilteredCategories]);

  return (
    <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8'>
      <div className='flex flex-col md:flex-row gap-4'>
        {/* Search Input */}
        <div className='flex-1'>
          <div className='relative'>
            <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
              <svg
                className='h-5 w-5 text-gray-400'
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
            <input
              type='text'
              placeholder='Search categories...'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className='block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-900 placeholder-gray-500'
            />
          </div>
        </div>

        {/* Sort Dropdown */}
        <div className='md:w-48'>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'name' | 'app_count')}
            className='block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-900 bg-white'
          >
            <option value='app_count'>Sort by Popularity</option>
            <option value='name'>Sort by Name</option>
          </select>
        </div>
      </div>

      {/* Results Summary */}
      {searchTerm && (
        <div className='mt-4 pt-4 border-t border-gray-200'>
          <p className='text-sm text-gray-600'>
            Found{' '}
            <span className='font-medium text-gray-900'>
              {filteredAndSortedCategories.length}
            </span>{' '}
            categories
            {searchTerm && (
              <>
                {' '}
                matching "
                <span className='font-medium text-gray-900'>{searchTerm}</span>"
              </>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
