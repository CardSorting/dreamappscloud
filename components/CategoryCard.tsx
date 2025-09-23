import { DjangoCategory } from '@/lib/djangoSchema';
import Link from 'next/link';

interface CategoryCardProps {
  category: DjangoCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const getAppCountColor = (count: number) => {
    if (count > 1000) return 'text-green-600 bg-green-50';
    if (count > 500) return 'text-blue-600 bg-blue-50';
    if (count > 100) return 'text-yellow-600 bg-yellow-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getAppCountLabel = (count: number) => {
    if (count > 1000) return 'Popular';
    if (count > 500) return 'Growing';
    if (count > 100) return 'Active';
    return 'New';
  };

  return (
    <Link
      href={`/categories/${category.id}`}
      className='block bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 group border border-gray-200 hover:border-primary-200 overflow-hidden'
    >
      <div className='p-6 text-center relative'>
        {/* Background gradient overlay */}
        <div className='absolute inset-0 bg-gradient-to-br from-transparent to-gray-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300'></div>

        {/* Content */}
        <div className='relative z-10'>
          {/* Icon with enhanced styling */}
          <div className='inline-flex items-center justify-center w-16 h-16 bg-gray-50 rounded-2xl mb-4 group-hover:bg-primary-50 group-hover:scale-110 transition-all duration-300'>
            <span className='text-3xl group-hover:scale-110 transition-transform duration-300'>
              {category.icon}
            </span>
          </div>

          {/* Category name */}
          <h3 className='font-bold text-gray-900 mb-2 group-hover:text-primary-700 transition-colors duration-200 text-lg'>
            {category.name}
          </h3>

          {/* App count with styling */}
          <div className='flex items-center justify-center space-x-2 mb-3'>
            <span className='text-2xl font-bold text-gray-800'>
              {category.app_count.toLocaleString()}
            </span>
            <span className='text-sm text-gray-500'>apps</span>
          </div>

          {/* Status badge */}
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getAppCountColor(category.app_count)}`}
          >
            <span className='w-1.5 h-1.5 rounded-full bg-current mr-2'></span>
            {getAppCountLabel(category.app_count)}
          </div>
        </div>

        {/* Hover effect indicator */}
        <div className='absolute bottom-0 left-0 right-0 h-1 bg-primary-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left'></div>
      </div>
    </Link>
  );
}
