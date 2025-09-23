import Link from 'next/link';
import { ArrowRight, Star, Download } from 'lucide-react';
import { getApps } from '@/lib/api';
import CachedImage from '@/components/CachedImage';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';

export default async function HeroSection() {
  const featuredApps = await getApps({ type: 'featured' });
  const featuredApp = featuredApps[0];

  if (!featuredApp) {
    return null;
  }

  return (
    <section className='bg-gradient-to-br from-primary-50 to-primary-100 py-16'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
          {/* Content */}
          <div className='space-y-8'>
            <div className='space-y-4'>
              <h1 className='text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight'>
                Discover Amazing
                <span className='text-primary-600 block'>Apps</span>
              </h1>
              <p className='text-xl text-gray-600 max-w-lg'>
                Find the perfect apps for your devices. From productivity tools
                to entertainment, we have everything you need.
              </p>
            </div>

            <div className='flex flex-col sm:flex-row gap-4'>
              <Link
                href='/categories'
                className='btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2'
              >
                <span>Browse Categories</span>
                <ArrowRight className='w-5 h-5' />
              </Link>
              <Link
                href='/featured'
                className='btn-secondary text-lg px-8 py-3'
              >
                View Featured
              </Link>
            </div>

            {/* Stats */}
            <div className='grid grid-cols-3 gap-8 pt-8'>
              <div className='text-center'>
                <div className='text-2xl font-bold text-primary-600'>10K+</div>
                <div className='text-sm text-gray-600'>Apps Available</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-primary-600'>50M+</div>
                <div className='text-sm text-gray-600'>Downloads</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-primary-600'>4.8★</div>
                <div className='text-sm text-gray-600'>Average Rating</div>
              </div>
            </div>
          </div>

          {/* Featured App Showcase */}
          <div className='relative'>
            <div className='card p-8 bg-white/80 backdrop-blur-sm'>
              <div className='flex items-center space-x-6'>
                {/* App Icon */}
                <div className='flex-shrink-0'>
                  <div className='w-16 h-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center overflow-hidden shadow-sm'>
                    <CachedImage
                      src={getSafeImageUrl(featuredApp.images)}
                      alt={featuredApp.name}
                      width={64}
                      height={64}
                      className='w-full h-full object-cover rounded-2xl'
                      fallback='/placeholder-icon.png'
                    />
                  </div>
                </div>

                {/* App Info */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-start justify-between'>
                    <div className='flex-1 min-w-0'>
                      <div className='text-sm font-medium text-primary-600 uppercase tracking-wide mb-2'>
                        Featured App
                      </div>
                      <h3 className='font-bold text-lg text-gray-900 truncate mb-1'>
                        {featuredApp.name ?? 'Unknown App'}
                      </h3>

                      <p className='text-sm text-gray-500 truncate mb-2'>
                        {featuredApp.creator ?? 'Unknown Creator'}
                      </p>

                      {/* Rating and Category Row */}
                      <div className='flex items-center space-x-4 mb-2'>
                        {/* Rating */}
                        <div className='flex items-center space-x-1'>
                          <Star className='w-4 h-4 text-yellow-400 fill-current' />
                          <span className='text-sm font-medium text-gray-700'>
                            {featuredApp.rating
                              ? featuredApp.rating.toFixed(1)
                              : '0.0'}
                          </span>
                        </div>

                        {/* Category Badge */}
                        <span className='text-xs bg-gradient-to-r from-primary-50 to-primary-100 text-primary-700 px-3 py-1 rounded-full font-medium border border-primary-200'>
                          {featuredApp.category ?? 'App'}
                        </span>
                      </div>

                      {/* Tags */}
                      {featuredApp.tags &&
                        ensureArray(featuredApp.tags).length > 0 && (
                          <div className='flex flex-wrap gap-1 mt-1'>
                            {ensureArray(featuredApp.tags)
                              .slice(0, 3)
                              .map((tag, index) => (
                                <span
                                  key={index}
                                  className='text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium'
                                >
                                  {tag}
                                </span>
                              ))}
                            {featuredApp.tags.length > 3 && (
                              <span className='text-xs text-gray-400 px-1 py-1'>
                                +{featuredApp.tags.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                    </div>

                    {/* Right Side - Action Indicator */}
                    <div className='flex-shrink-0 ml-4 flex items-center'>
                      <Link
                        href={`/ai-models/${featuredApp.id}`}
                        className='flex items-center text-sm text-primary-600 font-medium hover:text-primary-700 transition-colors'
                      >
                        <span>View Details</span>
                        <svg
                          className='w-5 h-5 ml-1 transform hover:translate-x-1 transition-transform'
                          fill='currentColor'
                          viewBox='0 0 20 20'
                        >
                          <path
                            fillRule='evenodd'
                            d='M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z'
                            clipRule='evenodd'
                          />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative elements */}
            <div className='absolute -top-4 -right-4 w-24 h-24 bg-primary-200 rounded-full opacity-20'></div>
            <div className='absolute -bottom-4 -left-4 w-32 h-32 bg-primary-300 rounded-full opacity-10'></div>
          </div>
        </div>
      </div>
    </section>
  );
}
