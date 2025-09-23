import AppBackgroundSlider from '@/components/AppBackgroundSlider';
import CachedImage from '@/components/CachedImage';
import ScreenshotCarousel from '@/components/ScreenshotCarousel';
import VideoPlayer from '@/components/VideoPlayer';
import { getApp } from '@/lib/api';
import type { DjangoAIModel } from '@/lib/djangoSchema';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';
import { ArrowLeft, Heart, Share2, Star } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

const isVideoUrl = (url?: string) => {
  if (!url?.trim()) {
    return false;
  }

  const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
  const lowercaseUrl = url.toLowerCase();

  return videoExtensions.some(ext => lowercaseUrl.includes(ext));
};

interface AppDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AppDetailPage({ params }: AppDetailPageProps) {
  try {
    const { id } = await params;
    const appData = await getApp(id);

    if (!appData) {
      notFound();
    }

    const { app, reviews: _appReviews, relatedApps } = appData;

    const formatRating = (rating: number) => {
      return rating.toFixed(1);
    };

    const formatReviewCount = (count: number) => {
      if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M`;
      } else if (count >= 1000) {
        return `${(count / 1000).toFixed(1)}K`;
      }
      return count.toString();
    };

    return (
      <div className='min-h-screen bg-gradient-to-br from-gray-50 to-white'>
        {/* Breadcrumb Navigation */}
        <div className='bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10'>
          <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              {/* Breadcrumb */}
              <nav className='flex items-center space-x-2 text-sm'>
                <Link
                  href='/'
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  Home
                </Link>
                <span className='text-gray-400'>/</span>
                <Link
                  href={`/categories/${app.category?.name?.toLowerCase().replace(/\s+/g, '-') ?? 'uncategorized'}`}
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  {app.category?.name ?? 'Uncategorized'}
                </Link>
                <span className='text-gray-400'>/</span>
                <span className='text-gray-900 font-semibold truncate max-w-xs'>
                  {app.name}
                </span>
              </nav>

              {/* Back Button (Mobile) */}
              <Link
                href='/'
                className='lg:hidden inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-all duration-200 text-sm font-medium group'
              >
                <ArrowLeft className='w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200' />
                <span>Back</span>
              </Link>
            </div>
          </div>
        </div>

        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='space-y-6'>
            {/* App Header with Background Slider */}
            <div className='relative rounded-2xl shadow-xl overflow-hidden mb-8'>
              {/* Background Screenshot Slider */}
              <AppBackgroundSlider
                screenshots={ensureArray(app.images)}
                appName={app.name}
              />

              {/* App Info Overlay */}
              <div className='absolute inset-0 flex items-end'>
                <div className='w-full p-6 lg:p-8'>
                  <div className='flex items-end space-x-6'>
                    {/* App Icon */}
                    <div className='relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-3xl overflow-hidden flex-shrink-0 shadow-2xl ring-4 ring-white/20 backdrop-blur-sm'>
                      {isVideoUrl(getSafeImageUrl(app.images)) ? (
                        <VideoPlayer
                          src={getSafeImageUrl(app.images) || ''}
                          alt={app.name}
                          className='w-full h-full'
                          autoPlay
                          loop
                          muted
                          playsInline
                        />
                      ) : (
                        <CachedImage
                          src={getSafeImageUrl(
                            app.images,
                            'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzllYTNhOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIE1vZGVsPC90ZXh0Pjwvc3ZnPg=='
                          )}
                          alt={app.name}
                          fill
                          className='object-cover'
                        />
                      )}
                    </div>

                    {/* App Details */}
                    <div className='flex-1 min-w-0 text-white'>
                      <h1 className='text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 truncate drop-shadow-lg'>
                        {app.name}
                      </h1>
                      <p className='text-white/90 mb-4 text-lg sm:text-xl font-medium drop-shadow-md'>
                        {app.creator}
                      </p>

                      <div className='flex items-center space-x-4 mb-6'>
                        <div className='flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full'>
                          <Star className='w-5 h-5 fill-yellow-400 text-yellow-400' />
                          <span className='font-bold text-white text-lg'>
                            {formatRating(app.rating)}
                          </span>
                        </div>
                        <span className='text-white/70'>•</span>
                        <span className='text-white/80 text-sm'>
                          ({formatReviewCount(app.rating_count)} reviews)
                        </span>
                        <span className='text-white/70'>•</span>
                        <span className='text-white/80 text-sm'>
                          {app.category?.name ?? 'Uncategorized'}
                        </span>
                      </div>

                      <div className='flex items-center space-x-4'>
                        <button
                          onClick={() =>
                            (window.location.href = `/?model=${app.id}`)
                          }
                          className='px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg'
                        >
                          Use This Model
                        </button>
                        <button className='p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-all duration-200 group backdrop-blur-sm'>
                          <Share2 className='w-5 h-5 group-hover:scale-110 transition-transform duration-200' />
                        </button>
                        <button className='p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-all duration-200 group backdrop-blur-sm'>
                          <Heart className='w-5 h-5 group-hover:scale-110 transition-transform duration-200' />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Screenshot Carousel */}
            <ScreenshotCarousel
              screenshots={ensureArray(app.images)}
              appName={app.name}
            />

            {/* App Tags & Category */}
            <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
              <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center'>
                <div className='w-1 h-6 bg-indigo-500 rounded-full mr-3'></div>
                Category & Tags
              </h2>
              <div className='flex flex-wrap gap-3'>
                {/* Main Category */}
                <Link
                  href={`/categories/${app.category?.name?.toLowerCase().replace(/\s+/g, '-') ?? 'uncategorized'}`}
                  className='inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg'
                >
                  <span className='mr-2'>📱</span>
                  {app.category?.name ?? 'Uncategorized'}
                </Link>

                {/* App Tags */}
                {ensureArray(app.tags).map((tag, index) => (
                  <Link
                    key={index}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className='inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 text-indigo-700 hover:text-indigo-800 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 hover:shadow-md border border-indigo-200 hover:border-indigo-300'
                  >
                    <span className='mr-2'>🏷️</span>
                    {tag.charAt(0).toUpperCase() + tag.slice(1)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Trained Words - Enhanced */}
            {app.trained_words && app.trained_words.length > 0 && (
              <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6'>
                <div className='flex items-start space-x-4 mb-6'>
                  <div className='w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center flex-shrink-0'>
                    <span className='text-white text-xl'>⚡</span>
                  </div>
                  <div className='flex-1'>
                    <h2 className='text-2xl font-bold text-gray-900 mb-2'>
                      Trigger Words
                    </h2>
                    <p className='text-gray-600 text-sm'>
                      Keywords to use in your prompts
                    </p>
                  </div>
                </div>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {ensureArray(app.trained_words)
                    .slice(0, 6)
                    .map((feature: string, index: number) => (
                      <div
                        key={index}
                        className='group p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100 hover:border-green-200 transition-all duration-200 hover:shadow-md'
                      >
                        <div className='flex items-start space-x-3'>
                          <div className='w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5'>
                            <span className='text-white text-xs font-bold'>
                              {index + 1}
                            </span>
                          </div>
                          <span className='text-gray-800 font-medium text-sm leading-relaxed'>
                            {feature}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Related Apps - Enhanced */}
            {relatedApps.length > 0 && (
              <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
                <h2 className='text-xl font-bold text-gray-900 mb-6 flex items-center'>
                  <div className='w-1 h-6 bg-indigo-500 rounded-full mr-3'></div>
                  More from {app.category?.name ?? 'Uncategorized'}
                </h2>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {relatedApps.slice(0, 6).map((relatedApp: DjangoAIModel) => (
                    <div
                      key={relatedApp.id}
                      className='group flex items-center space-x-4 p-4 rounded-xl hover:bg-gray-50 transition-all duration-200 border border-gray-100 hover:border-gray-200 hover:shadow-sm'
                    >
                      <div className='relative w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm group-hover:shadow-md transition-shadow duration-200'>
                        {isVideoUrl(getSafeImageUrl(relatedApp.images)) ? (
                          <VideoPlayer
                            src={getSafeImageUrl(relatedApp.images) || ''}
                            alt={relatedApp.name}
                            className='w-full h-full'
                            autoPlay
                            loop
                            muted
                            playsInline
                          />
                        ) : (
                          <CachedImage
                            src={getSafeImageUrl(
                              relatedApp.images,
                              'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzllYTNhOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIE1vZGVsPC90ZXh0Pjwvc3ZnPg=='
                            )}
                            alt={relatedApp.name}
                            fill
                            className='object-cover'
                          />
                        )}
                      </div>
                      <div className='flex-1 min-w-0'>
                        <h4 className='font-semibold text-gray-900 text-sm truncate group-hover:text-blue-600 transition-colors'>
                          {relatedApp.name}
                        </h4>
                        <p className='text-xs text-gray-500 truncate mt-1'>
                          {relatedApp.creator}
                        </p>
                        <div className='flex items-center space-x-1 mt-2'>
                          <Star className='w-3 h-3 fill-yellow-400 text-yellow-400' />
                          <span className='text-xs text-gray-600 font-medium'>
                            {relatedApp.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } catch (_error) {
    notFound();
  }
}
