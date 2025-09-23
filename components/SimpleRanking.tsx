'use client';

import { DjangoAIModel } from '@/lib/djangoSchema';
import { Heart, Star, TrendingUp } from 'lucide-react';
import Link from 'next/link';

interface SimpleRankingProps {
  topCharts: DjangoAIModel[];
  featuredApps: DjangoAIModel[];
  newReleases: DjangoAIModel[];
}

export default function SimpleRanking({
  topCharts,
  featuredApps,
  newReleases,
}: SimpleRankingProps) {
  // Get top 5 apps safely
  const topApps = topCharts.slice(0, 5).filter(app => app && app.name);

  const formatCount = (count: number | null | undefined): string => {
    if (!count || isNaN(count)) return '0';
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const formatRating = (rating: number | null | undefined): string => {
    if (!rating || isNaN(rating)) return '0.0';
    return Math.max(0, Math.min(5, rating)).toFixed(1);
  };

  return (
    <div className='w-full'>
      {/* Header */}
      <div className='flex items-center justify-between mb-8'>
        <div className='flex items-center space-x-4'>
          <div className='w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center'>
            <TrendingUp className='w-7 h-7 text-white' />
          </div>
          <div>
            <h2 className='text-3xl font-bold text-gray-900'>Top Apps</h2>
            <p className='text-lg text-gray-600'>Most popular apps right now</p>
          </div>
        </div>
        <Link
          href='/top-charts'
          className='btn-secondary flex items-center space-x-2'
        >
          <span>View All</span>
          <TrendingUp className='w-4 h-4' />
        </Link>
      </div>

      {/* Simple App List */}
      <div className='bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden'>
        <div className='p-6'>
          <div className='space-y-4'>
            {topApps.map((app, index) => (
              <Link
                key={`simple-ranking-${app.id}`}
                href={`/ai-models/${app.id}`}
                className='flex items-center space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-200'
              >
                {/* Rank */}
                <div className='flex-shrink-0 w-8 h-8 flex items-center justify-center'>
                  <span className='text-gray-600 font-bold text-lg'>
                    {index + 1}
                  </span>
                </div>

                {/* App Icon */}
                <div className='flex-shrink-0 w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden'>
                  {app.images && app.images[0] && app.images[0].trim() ? (
                    <img
                      src={app.images[0]}
                      alt={app.name}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full bg-primary-100 rounded-xl flex items-center justify-center'>
                      <span className='text-primary-600 font-bold text-lg'>
                        {app.name?.charAt(0) || '?'}
                      </span>
                    </div>
                  )}
                </div>

                {/* App Info */}
                <div className='flex-1 min-w-0'>
                  <h4 className='font-bold text-gray-900 truncate group-hover:text-primary-600 transition-colors'>
                    {app.name || 'Unknown App'}
                  </h4>
                  <p className='text-gray-600 truncate text-sm'>
                    {app.creator || 'Unknown Creator'}
                  </p>
                  <div className='flex items-center space-x-4 mt-1'>
                    <div className='flex items-center space-x-1'>
                      <Star className='w-3 h-3 text-yellow-500 fill-current' />
                      <span className='text-xs font-medium text-gray-700'>
                        {formatRating(app.rating)}
                      </span>
                    </div>
                    <div className='flex items-center space-x-1'>
                      <Heart className='w-3 h-3 text-gray-400' />
                      <span className='text-xs text-gray-500'>
                        {formatCount(app.favorite_count)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div className='flex-shrink-0'>
                  <span className='text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full'>
                    {app.category?.name || 'App'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
