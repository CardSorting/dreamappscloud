'use client';

import { SimpleCachedImage } from '@/components/CachedImage';
import { DjangoAIModel } from '@/lib/djangoSchema';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';
import { Star } from 'lucide-react';
import Link from 'next/link';

interface SimpleAppCardProps {
  app: DjangoAIModel;
}

export default function SimpleAppCard({ app }: SimpleAppCardProps) {
  const formatRating = (rating: number | null | undefined): string => {
    if (!rating ?? isNaN(rating)) return '0.0';
    return Math.max(0, Math.min(5, rating)).toFixed(1);
  };

  const formatCount = (count: number | null | undefined): string => {
    if (!count ?? isNaN(count)) return '0';
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Star key={i} className='w-3 h-3 text-yellow-400 fill-yellow-400' />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <div key={i} className='relative'>
            <Star className='w-3 h-3 text-gray-300 fill-gray-300' />
            <div className='absolute inset-0 overflow-hidden w-1/2'>
              <Star className='w-3 h-3 text-yellow-400 fill-yellow-400' />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} className='w-3 h-3 text-gray-300 fill-gray-300' />
        );
      }
    }
    return stars;
  };

  return (
    <Link href={`/ai-models/${app.id}`} className='block group'>
      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:scale-[1.02] transition-all duration-300 h-full'>
        <div className='flex items-center p-6'>
          {/* App Icon */}
          <div className='flex-shrink-0 mr-4'>
            <div className='w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-sm'>
              <SimpleCachedImage
                src={getSafeImageUrl(app.images)}
                alt={app.name}
                className='w-full h-full object-cover rounded-2xl'
                fallback='/placeholder-icon.png'
              />
            </div>
          </div>

          {/* App Info - Main Content */}
          <div className='flex-1 min-w-0'>
            <div className='flex items-start justify-between'>
              <div className='flex-1 min-w-0'>
                <h3 className='font-bold text-lg text-gray-900 truncate group-hover:text-primary-600 transition-colors mb-1'>
                  {app.name ?? 'Unknown App'}
                </h3>

                <p className='text-sm text-gray-500 truncate mb-2'>
                  {app.creator ?? 'Unknown Creator'}
                </p>

                {/* Rating and Category Row */}
                <div className='flex items-center space-x-4 mb-2'>
                  {/* Rating Stars */}
                  <div className='flex items-center space-x-1'>
                    {renderStars(Number(formatRating(app.rating)))}
                    <span className='text-sm font-medium text-gray-700 ml-1'>
                      {formatRating(app.rating)}
                    </span>
                    <span className='text-xs text-gray-400'>
                      ({formatCount(app.rating_count)})
                    </span>
                  </div>

                  {/* Category Badge */}
                  <span className='text-xs bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 px-3 py-1 rounded-full font-medium border border-primary-200'>
                    {app.category?.name ?? 'App'}
                  </span>
                </div>

                {/* Tags */}
                {app.tags && ensureArray(app.tags).length > 0 && (
                  <div className='flex flex-wrap gap-1 mt-1'>
                    {ensureArray(app.tags)
                      .slice(0, 4)
                      .map((tag, index) => (
                        <span
                          key={index}
                          className='text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium'
                        >
                          {tag}
                        </span>
                      ))}
                    {app.tags.length > 4 && (
                      <span className='text-xs text-gray-400 px-1 py-1'>
                        +{app.tags.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Right Side - Action Indicator */}
              <div className='flex-shrink-0 ml-4 flex items-center'>
                <div className='flex items-center text-sm text-primary-600 font-medium group-hover:text-primary-700 transition-colors'>
                  <span className='hidden sm:inline'>View</span>
                  <svg
                    className='w-5 h-5 ml-1 transform group-hover:translate-x-1 transition-transform'
                    fill='currentColor'
                    viewBox='0 0 20 20'
                  >
                    <path
                      fillRule='evenodd'
                      d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
                      clipRule='evenodd'
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
