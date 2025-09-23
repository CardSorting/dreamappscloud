'use client';

import { DjangoAIModel } from '@/lib/djangoSchema';
import { getSafeImageUrl } from '@/lib/jsonUtils';
import Link from 'next/link';
import { useRef, useState } from 'react';

interface FeaturedAppsCarouselProps {
  apps: DjangoAIModel[];
  categoryName: string;
  categoryId: string;
}

export default function FeaturedAppsCarousel({
  apps,
  categoryName,
  categoryId,
}: FeaturedAppsCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (!apps ?? apps.length === 0) {
    return null;
  }

  const scrollToIndex = (index: number) => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const itemWidth = 280; // Approximate width of each app card
      const scrollAmount = index * itemWidth;
      container.scrollTo({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
    setCurrentIndex(index);
  };

  const nextSlide = () => {
    const nextIndex = Math.min(currentIndex + 1, Math.max(0, apps.length - 3));
    scrollToIndex(nextIndex);
  };

  const prevSlide = () => {
    const prevIndex = Math.max(currentIndex - 1, 0);
    scrollToIndex(prevIndex);
  };

  const canScrollNext = currentIndex < Math.max(0, apps.length - 3);
  const canScrollPrev = currentIndex > 0;

  return (
    <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
      <div className='flex items-center justify-between mb-6'>
        <div>
          <h3 className='text-xl font-bold text-gray-900 mb-1'>
            Featured in {categoryName}
          </h3>
          <p className='text-sm text-gray-600'>
            Discover the most popular apps in this category
          </p>
        </div>
        <Link
          href={`/categories/${categoryId}`}
          className='text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center'
        >
          View All
          <svg
            className='ml-1 w-4 h-4'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M9 5l7 7-7 7'
            />
          </svg>
        </Link>
      </div>

      <div className='relative'>
        {/* Navigation Buttons */}
        {canScrollPrev && (
          <button
            onClick={prevSlide}
            className='absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-50 transition-colors'
            aria-label='Previous apps'
          >
            <svg
              className='w-5 h-5 text-gray-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M15 19l-7-7 7-7'
              />
            </svg>
          </button>
        )}

        {canScrollNext && (
          <button
            onClick={nextSlide}
            className='absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 hover:bg-gray-50 transition-colors'
            aria-label='Next apps'
          >
            <svg
              className='w-5 h-5 text-gray-600'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 5l7 7-7 7'
              />
            </svg>
          </button>
        )}

        {/* Apps Carousel */}
        <div
          ref={scrollContainerRef}
          className='flex space-x-4 overflow-x-auto scrollbar-hide pb-2'
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {apps.map(app => (
            <Link
              key={app.id}
              href={`/ai-models/${app.id}`}
              className='flex-shrink-0 w-64 bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors group'
            >
              <div className='flex items-start space-x-3'>
                <img
                  src={getSafeImageUrl(app.images)}
                  alt={app.name}
                  className='w-12 h-12 rounded-lg object-cover'
                />
                <div className='flex-1 min-w-0'>
                  <h4 className='font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors'>
                    {app.name}
                  </h4>
                  <p className='text-sm text-gray-600 truncate'>
                    {app.creator}
                  </p>
                  <div className='flex items-center space-x-2 mt-2'>
                    <div className='flex items-center'>
                      <svg
                        className='w-4 h-4 text-yellow-400 fill-current'
                        viewBox='0 0 20 20'
                      >
                        <path d='M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z' />
                      </svg>
                      <span className='text-sm font-medium text-gray-700 ml-1'>
                        {app.rating}
                      </span>
                    </div>
                    <span className='text-xs text-gray-500'>
                      ({app.rating_count.toLocaleString()})
                    </span>
                  </div>
                  <div className='mt-2'>
                    <span className='inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800'>
                      Free
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Dots Indicator */}
        {apps.length > 3 && (
          <div className='flex justify-center space-x-2 mt-4'>
            {Array.from({ length: Math.ceil(apps.length / 3) }).map(
              (_, index) => (
                <button
                  key={index}
                  onClick={() => scrollToIndex(index)}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === Math.floor(currentIndex / 3)
                      ? 'bg-primary-600'
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
