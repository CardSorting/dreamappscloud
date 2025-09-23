'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, X, ChevronDown, ChevronRight } from 'lucide-react';

interface CategorySidebarProps {
  categories: Array<{
    id: string;
    name: string;
    icon: string;
    appCount: number;
  }>;
}

interface FilterState {
  rating: string;
  sortBy: string;
  subcategory?: string;
}

export default function CategorySidebar({ categories }: CategorySidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['rating'])
  );
  const router = useRouter();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<FilterState>({
    rating: searchParams.get('rating') || '',
    sortBy: searchParams.get('sortBy') || 'popularity',
    subcategory: searchParams.get('subcategory') || '',
  });

  useEffect(() => {
    setFilters({
      rating: searchParams.get('rating') || '',
      sortBy: searchParams.get('sortBy') || 'popularity',
      subcategory: searchParams.get('subcategory') || '',
    });
  }, [searchParams]);

  const ratingOptions = [
    { value: '', label: 'All Ratings' },
    { value: '4.5+', label: '4.5+ Stars' },
    { value: '4+', label: '4+ Stars' },
    { value: '3+', label: '3+ Stars' },
    { value: '2+', label: '2+ Stars' },
  ];

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest' },
    { value: 'name', label: 'Name A-Z' },
  ];

  const subcategoryOptions = [
    { value: '', label: 'All Subcategories' },
    { value: 'action', label: 'Action' },
    { value: 'puzzle', label: 'Puzzle' },
    { value: 'strategy', label: 'Strategy' },
    { value: 'arcade', label: 'Arcade' },
    { value: 'simulation', label: 'Simulation' },
    { value: 'sports', label: 'Sports' },
    { value: 'racing', label: 'Racing' },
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
  };

  const clearFilters = () => {
    const clearedFilters = {
      rating: '',
      sortBy: 'popularity',
      subcategory: '',
    };
    setFilters(clearedFilters);

    // Clear URL parameters
    const params = new URLSearchParams(searchParams.toString());
    params.delete('rating');
    params.delete('sortBy');
    params.delete('subcategory');

    router.push(`?${params.toString()}`);
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const hasActiveFilters =
    filters.rating ?? (filters.sortBy !== 'popularity' || filters.subcategory);

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className='lg:hidden bg-white border-b border-gray-200 sticky top-16 z-40'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between py-4'>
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
        </div>
      </div>

      {/* Sidebar */}
      <div
        className={`${isOpen ? 'block' : 'hidden'} lg:block w-full lg:w-80 bg-white border-r border-gray-200 h-full overflow-y-auto`}
      >
        <div className='p-6'>
          <div className='flex items-center justify-between mb-6'>
            <h2 className='text-lg font-semibold text-gray-900'>Filters</h2>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className='text-sm text-primary-600 hover:text-primary-700 transition-colors'
              >
                Clear all
              </button>
            )}
          </div>

          {/* Sort By */}
          <div className='mb-6'>
            <button
              onClick={() => toggleSection('sort')}
              className='flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3'
            >
              <span>Sort By</span>
              {expandedSections.has('sort') ? (
                <ChevronDown className='w-4 h-4' />
              ) : (
                <ChevronRight className='w-4 h-4' />
              )}
            </button>
            {expandedSections.has('sort') && (
              <div className='space-y-2'>
                {sortOptions.map(option => (
                  <label key={option.value} className='flex items-center'>
                    <input
                      type='radio'
                      name='sortBy'
                      value={option.value}
                      checked={filters.sortBy === option.value}
                      onChange={e =>
                        handleFilterChange('sortBy', e.target.value)
                      }
                      className='mr-3 text-primary-600 focus:ring-primary-500'
                    />
                    <span className='text-sm text-gray-700'>
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Rating Filter */}
          <div className='mb-6'>
            <button
              onClick={() => toggleSection('rating')}
              className='flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3'
            >
              <span>Rating</span>
              {expandedSections.has('rating') ? (
                <ChevronDown className='w-4 h-4' />
              ) : (
                <ChevronRight className='w-4 h-4' />
              )}
            </button>
            {expandedSections.has('rating') && (
              <div className='space-y-2'>
                {ratingOptions.map(option => (
                  <label key={option.value} className='flex items-center'>
                    <input
                      type='radio'
                      name='rating'
                      value={option.value}
                      checked={filters.rating === option.value}
                      onChange={e =>
                        handleFilterChange('rating', e.target.value)
                      }
                      className='mr-3 text-primary-600 focus:ring-primary-500'
                    />
                    <span className='text-sm text-gray-700'>
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Subcategory Filter */}
          <div className='mb-6'>
            <button
              onClick={() => toggleSection('subcategory')}
              className='flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3'
            >
              <span>Subcategory</span>
              {expandedSections.has('subcategory') ? (
                <ChevronDown className='w-4 h-4' />
              ) : (
                <ChevronRight className='w-4 h-4' />
              )}
            </button>
            {expandedSections.has('subcategory') && (
              <div className='space-y-2'>
                {subcategoryOptions.map(option => (
                  <label key={option.value} className='flex items-center'>
                    <input
                      type='radio'
                      name='subcategory'
                      value={option.value}
                      checked={filters.subcategory === option.value}
                      onChange={e =>
                        handleFilterChange('subcategory', e.target.value)
                      }
                      className='mr-3 text-primary-600 focus:ring-primary-500'
                    />
                    <span className='text-sm text-gray-700'>
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Categories */}
          <div className='mb-6'>
            <button
              onClick={() => toggleSection('categories')}
              className='flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3'
            >
              <span>Browse Categories</span>
              {expandedSections.has('categories') ? (
                <ChevronDown className='w-4 h-4' />
              ) : (
                <ChevronRight className='w-4 h-4' />
              )}
            </button>
            {expandedSections.has('categories') && (
              <div className='space-y-2'>
                {categories.map(category => (
                  <a
                    key={category.id}
                    href={`/categories/${category.id}`}
                    className='flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors'
                  >
                    <div className='flex items-center space-x-3'>
                      <span className='text-lg'>{category.icon}</span>
                      <span className='text-sm text-gray-700'>
                        {category.name}
                      </span>
                    </div>
                    <span className='text-xs text-gray-500'>
                      {category.appCount}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
