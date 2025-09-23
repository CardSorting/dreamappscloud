import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  Star,
  Share2,
  Heart,
  ArrowLeft,
  Code,
  ExternalLink,
  Server,
  Database,
  Zap,
  Cpu,
  HardDrive,
} from 'lucide-react';
import VideoPlayer from '@/components/VideoPlayer';
import CachedImage from '@/components/CachedImage';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';

const isVideoUrl = (url?: string) => {
  if (!url ?? !url.trim()) {
    return false;
  }

  const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
  const lowercaseUrl = url.toLowerCase();

  return videoExtensions.some(ext => lowercaseUrl.includes(ext));
};

// Fetch model data from Django backend
async function getModel(id: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/v1/models/`,
      {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch models');
    }

    const data = await response.json();
    const model = data.models?.find((m: any) => m.id === id);

    if (!model) {
      return null;
    }

    return model;
  } catch (error) {
    console.error('Error fetching model:', error);
    return null;
  }
}

interface ModelDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ModelDetailPage({
  params,
}: ModelDetailPageProps) {
  try {
    const { id } = await params;
    const model = await getModel(id);

    if (!model) {
      notFound();
    }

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

    const formatFileSize = (sizeGB: number) => {
      if (sizeGB >= 1) {
        return `${sizeGB.toFixed(1)} GB`;
      } else {
        return `${(sizeGB * 1024).toFixed(0)} MB`;
      }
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
                  href='/ai-models'
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  AI Models
                </Link>
                <span className='text-gray-400'>/</span>
                <span className='text-gray-900 font-semibold truncate max-w-xs'>
                  {model.name}
                </span>
              </nav>

              {/* Back Button (Mobile) */}
              <Link
                href='/ai-models'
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
            {/* Model Header */}
            <div className='relative rounded-2xl shadow-xl overflow-hidden mb-8 bg-gradient-to-br from-purple-600 to-blue-600'>
              <div className='absolute inset-0 bg-black/20'></div>

              {/* Model Info */}
              <div className='relative p-6 lg:p-8'>
                <div className='flex items-start space-x-6'>
                  {/* Model Icon */}
                  <div className='relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-3xl overflow-hidden flex-shrink-0 shadow-2xl ring-4 ring-white/20 backdrop-blur-sm bg-white/10'>
                    <div className='w-full h-full flex items-center justify-center'>
                      <Server className='w-12 h-12 text-white/80' />
                    </div>
                  </div>

                  {/* Model Details */}
                  <div className='flex-1 min-w-0 text-white'>
                    <h1 className='text-3xl sm:text-4xl lg:text-5xl font-bold mb-2 truncate drop-shadow-lg'>
                      {model.name}
                    </h1>
                    <p className='text-white/90 mb-4 text-lg sm:text-xl font-medium drop-shadow-md'>
                      {model.creator}
                    </p>

                    <div className='flex items-center space-x-4 mb-6'>
                      <div className='flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full'>
                        <Star className='w-5 h-5 fill-yellow-400 text-yellow-400' />
                        <span className='font-bold text-white text-lg'>
                          {formatRating(model.rating)}
                        </span>
                      </div>
                      <span className='text-white/70'>•</span>
                      <span className='text-white/80 text-sm'>
                        ({formatReviewCount(model.ratingCount)} reviews)
                      </span>
                      <span className='text-white/70'>•</span>
                      <span className='text-white/80 text-sm'>
                        {model.category}
                      </span>
                    </div>

                    <div className='flex items-center space-x-4'>
                      <Link
                        href={`/?model=${model.id}`}
                        className='px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-lg inline-block'
                      >
                        Use This Model
                      </Link>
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

            {/* Model Information */}
            <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
              <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center'>
                <div className='w-1 h-6 bg-indigo-500 rounded-full mr-3'></div>
                Model Information
              </h2>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                <div className='flex items-center space-x-3'>
                  <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                    <Server className='w-5 h-5 text-blue-600' />
                  </div>
                  <div>
                    <p className='text-sm text-gray-500'>Architecture</p>
                    <p className='font-semibold text-gray-900'>
                      {model.djangoModel?.architecture.display_name ??
                        model.baseModel}
                    </p>
                  </div>
                </div>
                <div className='flex items-center space-x-3'>
                  <div className='w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center'>
                    <HardDrive className='w-5 h-5 text-green-600' />
                  </div>
                  <div>
                    <p className='text-sm text-gray-500'>File Size</p>
                    <p className='font-semibold text-gray-900'>
                      {formatFileSize(
                        model.djangoModel?.memoryUsageMb
                          ? model.djangoModel.memoryUsageMb / 1024
                          : 2.1
                      )}
                    </p>
                  </div>
                </div>
                <div className='flex items-center space-x-3'>
                  <div className='w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center'>
                    <Zap className='w-5 h-5 text-purple-600' />
                  </div>
                  <div>
                    <p className='text-sm text-gray-500'>Loading Time</p>
                    <p className='font-semibold text-gray-900'>
                      {model.djangoModel?.loadingTimeSeconds
                        ? `${model.djangoModel.loadingTimeSeconds}s`
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recommended Settings */}
            {model.djangoModel && (
              <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
                <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center'>
                  <div className='w-1 h-6 bg-green-500 rounded-full mr-3'></div>
                  Recommended Settings
                </h2>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div>
                    <h3 className='font-semibold text-gray-900 mb-3'>
                      Resolutions
                    </h3>
                    <div className='flex flex-wrap gap-2'>
                      {model.djangoModel.recommendedResolutions.map(
                        (
                          res: { width: number; height: number; label: string },
                          index: number
                        ) => (
                          <span
                            key={index}
                            className='px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm'
                          >
                            {res.width}×{res.height}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                  <div>
                    <h3 className='font-semibold text-gray-900 mb-3'>
                      CFG Scale
                    </h3>
                    <p className='text-gray-600'>
                      {model.djangoModel.recommendedCfg.min} -{' '}
                      {model.djangoModel.recommendedCfg.max}
                      <span className='text-gray-400'>
                        {' '}
                        (default: {model.djangoModel.recommendedCfg.default})
                      </span>
                    </p>
                  </div>
                  <div>
                    <h3 className='font-semibold text-gray-900 mb-3'>Steps</h3>
                    <p className='text-gray-600'>
                      {model.djangoModel.recommendedSteps.min} -{' '}
                      {model.djangoModel.recommendedSteps.max}
                      <span className='text-gray-400'>
                        {' '}
                        (default: {model.djangoModel.recommendedSteps.default})
                      </span>
                    </p>
                  </div>
                  <div>
                    <h3 className='font-semibold text-gray-900 mb-3'>
                      Samplers
                    </h3>
                    <div className='flex flex-wrap gap-2'>
                      {model.djangoModel.recommendedSamplers.map(
                        (sampler: string, index: number) => (
                          <span
                            key={index}
                            className='px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm'
                          >
                            {sampler}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Model Tags & Category */}
            <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
              <h2 className='text-xl font-bold text-gray-900 mb-4 flex items-center'>
                <div className='w-1 h-6 bg-indigo-500 rounded-full mr-3'></div>
                Category & Tags
              </h2>
              <div className='flex flex-wrap gap-3'>
                {/* Main Category */}
                <Link
                  href={`/ai-models?category=${model.category}`}
                  className='inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full text-sm font-semibold transition-all duration-200 hover:scale-105 hover:shadow-lg'
                >
                  <span className='mr-2'>🤖</span>
                  {model.category}
                </Link>

                {/* Model Type */}
                <span className='inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full text-sm font-semibold'>
                  <span className='mr-2'>⚡</span>
                  {model.modelType}
                </span>

                {/* Model Tags */}
                {ensureArray(model.tags).map((tag, index) => (
                  <Link
                    key={index}
                    href={`/ai-models?search=${encodeURIComponent(tag)}`}
                    className='inline-flex items-center px-4 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 text-indigo-700 hover:text-indigo-800 rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 hover:shadow-md border border-indigo-200 hover:border-indigo-300'
                  >
                    <span className='mr-2'>🏷️</span>
                    {tag.charAt(0).toUpperCase() + tag.slice(1)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Trained Words - Enhanced */}
            {model.trainedWords && model.trainedWords.length > 0 && (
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
                  {ensureArray(model.trainedWords)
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

            {/* Default Prompts */}
            {model.djangoModel?.defaultPrompts &&
              model.djangoModel.defaultPrompts.length > 0 && (
                <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6'>
                  <div className='flex items-start space-x-4 mb-6'>
                    <div className='w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0'>
                      <span className='text-white text-xl'>🎨</span>
                    </div>
                    <div className='flex-1'>
                      <h2 className='text-2xl font-bold text-gray-900 mb-2'>
                        Default Prompts
                      </h2>
                      <p className='text-gray-600 text-sm'>
                        Suggested prompts for this model
                      </p>
                    </div>
                  </div>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    {model.djangoModel.defaultPrompts
                      .slice(0, 4)
                      .map((prompt: string, index: number) => (
                        <div
                          key={index}
                          className='group p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:border-purple-300 transition-all duration-200 hover:shadow-md'
                        >
                          <div className='flex items-start space-x-3'>
                            <div className='w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5'>
                              <span className='text-white text-xs font-bold'>
                                {index + 1}
                              </span>
                            </div>
                            <span className='text-gray-800 font-medium text-sm leading-relaxed'>
                              {prompt}
                            </span>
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
  } catch (error) {
    notFound();
  }
}
