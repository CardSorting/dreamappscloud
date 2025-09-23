'use client';

import CachedImage from '@/components/CachedImage';
import type { DjangoAIModel } from '@/lib/djangoSchema';
import { getSafeImageUrl } from '@/lib/jsonUtils';
import { Heart, Share2, Star } from 'lucide-react';
import Link from 'next/link';

interface AppCardProps {
  app: DjangoAIModel;
  showCategory?: boolean;
  variant?: 'default' | 'compact' | 'featured';
}

export default function AppCard({
  app,
  showCategory = false,
  variant = 'default',
}: AppCardProps) {
  const formatRating = (rating: number | null | undefined) => {
    if (!rating || isNaN(rating)) {
      return '0.0';
    }
    return Math.max(0, Math.min(5, rating)).toFixed(1);
  };

  const formatReviewCount = (count: number | null | undefined) => {
    if (!count || isNaN(count)) {
      return '0';
    }
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // In a real app, this would toggle wishlist status
    console.warn('Toggle wishlist for:', app.name);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // In a real app, this would open share dialog
    console.warn('Share app:', app.name);
  };

  if (variant === 'compact') {
    return (
      <div className='app-card group'>
        <div className='p-3'>
          <div className='flex items-center space-x-3'>
            <Link
              href={`/ai-models/${app.id}`}
              className='flex items-center space-x-3 flex-1 min-w-0'
            >
              <div className='relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center'>
                <CachedImage
                  src={getSafeImageUrl(app.images)}
                  alt={`${app.name} icon`}
                  width={48}
                  height={48}
                  className='w-full h-full object-cover rounded-lg'
                  fallback='/placeholder-icon.png'
                />
              </div>
              <div className='flex-1 min-w-0'>
                <h3 className='font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors'>
                  {app.name}
                </h3>
                <p className='text-sm text-gray-600 truncate'>{app.creator}</p>
                <div className='flex items-center space-x-2 mt-1'>
                  <div className='flex items-center space-x-1'>
                    <Star className='w-3 h-3 fill-yellow-400 text-yellow-400' />
                    <span className='text-xs font-medium text-gray-900'>
                      {formatRating(app.rating)}
                    </span>
                  </div>
                  <span className='text-xs text-gray-500'>
                    ({formatReviewCount(app.rating_count)})
                  </span>
                </div>
              </div>
            </Link>
            <div className='flex-shrink-0'>
              <Link
                href={`/?model=${app.id}`}
                className='btn-primary text-xs py-1 px-3 hover:scale-105 transition-transform inline-block'
              >
                Use Model
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'featured') {
    return (
      <div className='app-card group'>
        <div className='p-6'>
          <div className='flex items-start space-x-4'>
            <Link
              href={`/ai-models/${app.id}`}
              className='relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center'
            >
              <CachedImage
                src={getSafeImageUrl(app.images)}
                alt={`${app.name} icon`}
                width={80}
                height={80}
                className='w-full h-full object-cover rounded-2xl'
                fallback='/placeholder-icon.png'
              />
            </Link>
            <div className='flex-1 min-w-0'>
              <div className='flex items-start justify-between'>
                <Link href={`/ai-models/${app.id}`} className='flex-1 min-w-0'>
                  <h3 className='text-lg font-bold text-gray-900 truncate group-hover:text-primary-600 transition-colors'>
                    {app.name}
                  </h3>
                  <p className='text-gray-600 truncate'>{app.creator}</p>
                  {showCategory && (
                    <p className='text-sm text-gray-500 mt-1'>
                      {app.category?.name ?? 'Uncategorized'}
                    </p>
                  )}
                </Link>
                <div className='flex items-center space-x-2 ml-4'>
                  <button
                    onClick={handleWishlist}
                    className='p-2 text-gray-400 hover:text-red-500 transition-colors'
                  >
                    <Heart className='w-4 h-4' />
                  </button>
                  <button
                    onClick={handleShare}
                    className='p-2 text-gray-400 hover:text-primary-600 transition-colors'
                  >
                    <Share2 className='w-4 h-4' />
                  </button>
                </div>
              </div>

              <div className='flex items-center space-x-2 mt-3'>
                <div className='flex items-center space-x-1'>
                  <Star className='w-4 h-4 fill-yellow-400 text-yellow-400' />
                  <span className='font-medium text-gray-900'>
                    {formatRating(app.rating)}
                  </span>
                </div>
                <span className='text-gray-500'>
                  ({formatReviewCount(app.rating_count)})
                </span>
              </div>

              <p
                className='text-sm text-gray-600 mt-2 overflow-hidden'
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {app.description}
              </p>

              <div className='flex items-center justify-between mt-4'>
                <Link
                  href={`/?model=${app.id}`}
                  className='btn-primary flex items-center space-x-2 hover:scale-105 transition-transform'
                >
                  <span>Use Model</span>
                </Link>
                <div className='flex items-center space-x-1 text-sm text-gray-500'>
                  <span>{app.model_type}</span>
                  {app.nsfw && (
                    <>
                      <span>•</span>
                      <span>18+</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className='app-card group'>
      <div className='p-4'>
        <div className='flex items-start space-x-3'>
          {/* App Icon */}
          <Link
            href={`/ai-models/${app.id}`}
            className='relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center'
          >
            <CachedImage
              src={getSafeImageUrl(app.images)}
              alt={`${app.name} icon`}
              width={64}
              height={64}
              className='w-full h-full object-cover rounded-xl'
              fallback='/placeholder-icon.png'
            />
          </Link>

          {/* App Info */}
          <div className='flex-1 min-w-0'>
            <div className='flex items-start justify-between'>
              <Link href={`/ai-models/${app.id}`} className='flex-1 min-w-0'>
                <h3 className='font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors'>
                  {app.name}
                </h3>
                <p className='text-sm text-gray-600 truncate'>{app.creator}</p>
                {showCategory && (
                  <p className='text-xs text-gray-500 mt-1'>
                    {app.category?.name ?? 'Uncategorized'}
                  </p>
                )}
              </Link>

              {/* Action Buttons */}
              <div className='flex items-center space-x-1 ml-2'>
                <button
                  onClick={handleWishlist}
                  className='p-1 text-gray-400 hover:text-red-500 transition-colors'
                >
                  <Heart className='w-4 h-4' />
                </button>
                <button
                  onClick={handleShare}
                  className='p-1 text-gray-400 hover:text-primary-600 transition-colors'
                >
                  <Share2 className='w-4 h-4' />
                </button>
              </div>
            </div>

            {/* Rating */}
            <div className='flex items-center space-x-2 mt-2'>
              <div className='flex items-center space-x-1'>
                <Star className='w-4 h-4 fill-yellow-400 text-yellow-400' />
                <span className='text-sm font-medium text-gray-900'>
                  {formatRating(app.rating)}
                </span>
              </div>
              <span className='text-sm text-gray-500'>
                ({formatReviewCount(app.rating_count)})
              </span>
            </div>

            {/* Description */}
            <p
              className='text-sm text-gray-600 mt-2 overflow-hidden'
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {app.description}
            </p>

            {/* Use Model Button */}
            <div className='flex items-center justify-between mt-3'>
              <div className='flex items-center space-x-1 text-xs text-gray-500'>
                <span>{app.model_type}</span>
                {app.nsfw && (
                  <>
                    <span>•</span>
                    <span>18+</span>
                  </>
                )}
              </div>
              <Link
                href={`/?model=${app.id}`}
                className='btn-primary text-xs py-1 px-3 hover:scale-105 transition-transform inline-block'
              >
                Use Model
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
