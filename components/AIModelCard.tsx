'use client';

import CachedImage from '@/components/CachedImage';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';
import { Eye, Tag } from 'lucide-react';
import Link from 'next/link';
import VideoPlayer from './VideoPlayer';

interface AIModelCardProps {
  model: {
    id: string;
    slug: string;
    name: string;
    creator: string;
    category: string;
    rating: number;
    ratingCount: number;
    favoriteCount: number;
    images: string[];
    description: string;
    version: string;
    tags: string[];
    modelType: string;
    trainedWords: string[];
    baseModel: string;
    nsfw: boolean;
  };
  variant?: 'default' | 'compact' | 'featured';
}

export default function AIModelCard({
  model,
  variant = 'default',
}: AIModelCardProps) {
  const isCompact = variant === 'compact';
  const isFeatured = variant === 'featured';

  // Use model data directly
  const { modelType, trainedWords } = model;

  const getModelTypeColor = (type?: string) => {
    const colors: Record<string, string> = {
      Checkpoint: 'bg-purple-100 text-purple-800 border-purple-200',
      LORA: 'bg-blue-100 text-blue-800 border-blue-200',
    };
    return colors[type ?? ''] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const isVideoUrl = (url?: string) => {
    if (!url?.trim()) {
      return false;
    }

    // Check if URL ends with video extensions
    const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
    const lowercaseUrl = url.toLowerCase();

    return videoExtensions.some(ext => lowercaseUrl.includes(ext));
  };

  if (isCompact) {
    return (
      <Link href={`/ai-models/${model.slug}`} className='block group'>
        <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow'>
          <div className='flex items-center space-x-3'>
            <div className='relative w-12 h-12 flex-shrink-0'>
              {isVideoUrl(getSafeImageUrl(model.images)) ? (
                <VideoPlayer
                  src={getSafeImageUrl(model.images) || ''}
                  alt={model.name}
                  className='w-full h-full rounded-lg object-cover'
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              ) : (
                <CachedImage
                  src={getSafeImageUrl(model.images)}
                  alt={model.name}
                  fill
                  className='rounded-lg object-cover'
                  sizes='48px'
                  fallback='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzllYTNhOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIE1vZGVsPC90ZXh0Pjwvc3ZnPg=='
                />
              )}
            </div>
            <div className='flex-1 min-w-0'>
              <h3 className='font-semibold text-gray-900 truncate group-hover:text-blue-600'>
                {model.name}
              </h3>
              <p className='text-sm text-gray-600 truncate'>{model.creator}</p>
              <div className='flex items-center space-x-2 mt-1'>
                {modelType && (
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getModelTypeColor(modelType)}`}
                  >
                    {modelType}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/ai-models/${model.slug}`} className='block group h-full'>
      <div
        className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200 h-full flex flex-col ${isFeatured ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
      >
        {/* Model Image/Video */}
        <div className='relative aspect-[4/3]'>
          {isVideoUrl(getSafeImageUrl(model.images)) ? (
            <VideoPlayer
              src={getSafeImageUrl(model.images) || ''}
              alt={model.name}
              className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-200'
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <CachedImage
              src={getSafeImageUrl(model.images)}
              alt={model.name}
              fill
              className='object-cover group-hover:scale-105 transition-transform duration-200'
              sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
              fallback='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzllYTNhOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIE1vZGVsPC90ZXh0Pjwvc3ZnPg=='
            />
          )}

          {/* Model Type Badge */}
          {modelType && (
            <div className='absolute top-2 left-2'>
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full border backdrop-blur-sm ${getModelTypeColor(modelType)}`}
              >
                {modelType}
              </span>
            </div>
          )}

          {isFeatured && (
            <div className='absolute top-2 right-2'>
              <span className='bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 text-xs font-bold rounded-full'>
                FEATURED
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className='p-3 flex flex-col flex-1'>
          {/* Header */}
          <div className='flex items-start justify-between mb-1'>
            <div className='flex-1 min-w-0'>
              <h3 className='font-semibold text-gray-900 truncate group-hover:text-blue-600 mb-1'>
                {model.name}
              </h3>
              <p className='text-sm text-gray-600 truncate'>{model.creator}</p>
            </div>
          </div>

          {/* Flexible content area */}
          <div className='flex-1 flex flex-col'>
            {/* Tags */}
            {model.tags && ensureArray(model.tags).length > 0 && (
              <div className='mb-3'>
                <div className='flex flex-wrap gap-1'>
                  {ensureArray(model.tags)
                    .slice(0, 3)
                    .map((tag, index) => (
                      <span
                        key={index}
                        className='px-2 py-0.5 bg-gray-50 text-gray-600 text-xs rounded border border-gray-200 flex items-center'
                      >
                        <Tag className='w-2.5 h-2.5 mr-1' />
                        {tag}
                      </span>
                    ))}
                  {model.tags.length > 3 && (
                    <span className='px-2 py-0.5 bg-gray-50 text-gray-500 text-xs rounded border border-gray-200'>
                      +{model.tags.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Trained Words */}
            {trainedWords && ensureArray(trainedWords).length > 0 && (
              <div className='mb-3'>
                <div className='text-xs text-gray-500 mb-1 font-medium'>
                  Trigger Words:
                </div>
                <div className='flex flex-wrap gap-1'>
                  {ensureArray(trainedWords)
                    .slice(0, 4)
                    .map((word, index) => (
                      <span
                        key={index}
                        className='px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded border border-blue-200 font-medium'
                        title={`Trigger word: ${word}`}
                      >
                        {word}
                      </span>
                    ))}
                  {trainedWords.length > 4 && (
                    <span className='px-2 py-0.5 bg-blue-50 text-blue-500 text-xs rounded border border-blue-200'>
                      +{trainedWords.length - 4}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* View Details Button */}
            <div className='mt-auto'>
              <button className='w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center'>
                <Eye className='w-4 h-4 mr-2' />
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
