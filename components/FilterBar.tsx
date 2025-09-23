'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, ChevronDown, X } from 'lucide-react';

interface FilterBarProps {
  onFilterChange?: (filters: FilterState) => void;
}

interface FilterState {
  category: string;
  rating: string;
  sortBy: string;
}

export default function FilterBar({ onFilterChange }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.get('category') || '',
    rating: searchParams.get('rating') || '',
    sortBy: searchParams.get('sortBy') || 'popularity',
  });

  useEffect(() => {
    setFilters({
      category: searchParams.get('category') || '',
      rating: searchParams.get('rating') || '',
      sortBy: searchParams.get('sortBy') || 'popularity',
    });
  }, [searchParams]);

  const ratingOptions = [
    { value: '', label: 'All Ratings' },
    { value: '4.5+', label: '4.5+ Stars' },
    { value: '4+', label: '4+ Stars' },
    { value: '3+', label: '3+ Stars' },
  ];

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest' },
    { value: 'name', label: 'Name A-Z' },
  ];

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    // Update URL parameters
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    router.push(`?${params.toString()}`);
    onFilterChange?.(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      category: '',
      rating: '',
      sortBy: 'popularity',
    };
    setFilters(clearedFilters);

    // Clear URL parameters
    const params = new URLSearchParams(searchParams.toString());
    params.delete('category');
    params.delete('rating');
    params.delete('sortBy');

    router.push(`?${params.toString()}`);
    onFilterChange?.(clearedFilters);
  };

  const hasActiveFilters =
    filters.category ?? filters.rating ?? filters.sortBy !== 'popularity';

  return (
    <div className='bg-white border-b border-gray-200 sticky top-16 z-40'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center justify-between py-4'>
          <div className='flex items-center space-x-4'>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className='flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors'
            >
              <Filter className='w-4 h-4' />
              <span>Filters</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              />
              {hasActiveFilters && (
                <div className='w-2 h-2 bg-primary-600 rounded-full'></div>
              )}
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className='flex items-center space-x-1 text-sm text-gray-600 hover:text-primary-600 transition-colors'
              >
                <X className='w-4 h-4' />
                <span>Clear all</span>
              </button>
            )}
          </div>

          <div className='flex items-center space-x-2'>
            <span className='text-sm text-gray-600'>Sort by:</span>
            <select
              value={filters.sortBy}
              onChange={e => handleFilterChange('sortBy', e.target.value)}
              className='border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent'
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isOpen && (
          <div className='border-t border-gray-200 py-4'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              {/* Category Filter */}
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={e => handleFilterChange('category', e.target.value)}
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                >
                  <option value=''>All Categories</option>
                  <option value='Games'>Games</option>
                  <option value='Productivity'>Productivity</option>
                  <option value='Photo & Video'>Photo & Video</option>
                  <option value='Social'>Social</option>
                  <option value='Education'>Education</option>
                  <option value='Health'>Health</option>
                  <option value='Music'>Music</option>
                  <option value='News'>News</option>
                </select>
              </div>

              {/* Rating Filter */}
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-2'>
                  Rating
                </label>
                <select
                  value={filters.rating}
                  onChange={e => handleFilterChange('rating', e.target.value)}
                  className='w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent'
                >
                  {ratingOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
