import { DjangoAIModel } from '@/lib/djangoSchema';
import { AppIcon } from '@/lib/iconUtils';
import { ensureArray, getSafeImageUrl } from '@/lib/jsonUtils';
import { Download, Star } from 'lucide-react';
import Link from 'next/link';

interface AppListItemProps {
  app: DjangoAIModel;
}

export default function AppListItem({ app }: AppListItemProps) {
  return (
    <Link
      href={`/ai-models/${app.id}`}
      className='block bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 p-6'
    >
      <div className='flex items-start space-x-4'>
        {/* App Icon */}
        <div className='flex-shrink-0'>
          <div className='w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden'>
            <AppIcon
              icon={getSafeImageUrl(app.images)}
              name={app.name}
              size={64}
            />
          </div>
        </div>

        {/* App Details */}
        <div className='flex-1 min-w-0'>
          <div className='flex items-start justify-between'>
            <div className='flex-1 min-w-0'>
              <h3 className='text-lg font-semibold text-gray-900 truncate'>
                {app.name}
              </h3>
              <p className='text-sm text-gray-600 mt-1'>{app.creator}</p>
              <p
                className='text-sm text-gray-700 mt-2 overflow-hidden'
                style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {app.description}
              </p>
            </div>

            {/* Model Type */}
            <div className='flex-shrink-0 ml-4'>
              <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800'>
                {app.model_type}
              </span>
            </div>
          </div>

          {/* Rating and Stats */}
          <div className='flex items-center space-x-4 mt-3'>
            <div className='flex items-center space-x-1'>
              <Star className='w-4 h-4 text-yellow-400 fill-current' />
              <span className='text-sm font-medium text-gray-900'>
                {app.rating.toFixed(1)}
              </span>
              <span className='text-sm text-gray-500'>
                ({app.rating_count.toLocaleString()})
              </span>
            </div>

            <div className='flex items-center space-x-1 text-sm text-gray-500'>
              <Download className='w-4 h-4' />
              <span>{app.file_size_gb}GB</span>
            </div>

            <div className='text-sm text-gray-500'>
              {app.category?.name ?? 'Uncategorized'}
            </div>
          </div>

          {/* Tags */}
          {app.tags && ensureArray(app.tags).length > 0 && (
            <div className='flex flex-wrap gap-1 mt-3'>
              {ensureArray(app.tags)
                .slice(0, 3)
                .map((tag, index) => (
                  <span
                    key={index}
                    className='inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800'
                  >
                    {tag}
                  </span>
                ))}
              {app.tags.length > 3 && (
                <span className='inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800'>
                  +{app.tags.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
