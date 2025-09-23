'use client';

import { djangoApiClient } from '@/lib/djangoApiClient';
import {
  DjangoGenerationHistory,
  DjangoProcessingTask,
} from '@/lib/djangoSchema';
import {
  AlertCircle,
  Download,
  Eye,
  Grid,
  Heart,
  List,
  Palette,
  Search,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

interface GalleryImageCardProps {
  history: DjangoGenerationHistory;
  task: DjangoProcessingTask;
  onLike: (id: number) => void;
  onDownload: (id: number) => void;
  onShare: (id: number) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  actionLoading?: boolean;
}

function GalleryImageCard({
  history,
  task,
  onLike,
  onDownload,
  onShare,
  onDelete,
  onToggleFavorite,
  actionLoading = false,
}: GalleryImageCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Construct image URL from task data using Django API client
  const imageUrl =
    task.output_image_url || djangoApiClient.getImageUrl(task.id);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div className='group relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200'>
      {/* Image Container */}
      <div className='aspect-square relative overflow-hidden'>
        {!imageError ? (
          <Image
            src={imageUrl}
            alt={`Generated image: ${task.prompt}`}
            fill
            className='object-cover group-hover:scale-105 transition-transform duration-300'
            onError={handleImageError}
            sizes='(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'
          />
        ) : (
          <div className='w-full h-full bg-gray-100 flex items-center justify-center'>
            <div className='text-center text-gray-500'>
              <Palette className='w-12 h-12 mx-auto mb-2 opacity-50' />
              <p className='text-sm'>Image not available</p>
            </div>
          </div>
        )}

        {/* Overlay Actions */}
        <div className='absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100'>
          <div className='flex space-x-2'>
            <button
              onClick={() => onLike(history.id)}
              disabled={actionLoading}
              className='p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
              title='Like'
            >
              <Heart
                className={`w-5 h-5 ${history.is_favorite ? 'text-red-500 fill-current' : 'text-gray-600'}`}
              />
            </button>
            <button
              onClick={() => onDownload(history.id)}
              disabled={actionLoading}
              className='p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
              title='Download'
            >
              <Download className='w-5 h-5 text-gray-600' />
            </button>
            <button
              onClick={() => onShare(history.id)}
              disabled={actionLoading}
              className='p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
              title='Share'
            >
              <Share2 className='w-5 h-5 text-gray-600' />
            </button>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className='p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all duration-200'
              title='View Details'
            >
              <Eye className='w-5 h-5 text-gray-600' />
            </button>
          </div>
        </div>

        {/* Status Badge */}
        <div className='absolute top-2 left-2'>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              task.status === 'completed'
                ? 'bg-green-100 text-green-800'
                : task.status === 'processing'
                  ? 'bg-blue-100 text-blue-800'
                  : task.status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
            }`}
          >
            {task.status}
          </span>
        </div>

        {/* Favorite Badge */}
        {history.is_favorite && (
          <div className='absolute top-2 right-2'>
            <Heart className='w-5 h-5 text-red-500 fill-current' />
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className='p-3'>
        <div className='flex items-start justify-between mb-2'>
          <div className='flex-1 min-w-0'>
            <p
              className='text-sm font-medium text-gray-900 truncate'
              title={task.prompt}
            >
              {task.prompt}
            </p>
            <p className='text-xs text-gray-500 mt-1'>
              {formatDate(history.created_at)}
            </p>
          </div>
          {history.rating && (
            <div className='flex items-center ml-2'>
              <Star className='w-4 h-4 text-yellow-400 fill-current' />
              <span className='text-xs text-gray-600 ml-1'>
                {history.rating}
              </span>
            </div>
          )}
        </div>

        {/* Tags */}
        {history.tags && history.tags.length > 0 && (
          <div className='flex flex-wrap gap-1 mb-2'>
            {history.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className='px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full'
              >
                {tag}
              </span>
            ))}
            {history.tags.length > 3 && (
              <span className='px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full'>
                +{history.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className='flex items-center justify-between'>
          <div className='flex space-x-2'>
            <button
              onClick={() => onToggleFavorite(history.id)}
              disabled={actionLoading}
              className={`p-1 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                history.is_favorite
                  ? 'text-red-500 hover:text-red-600'
                  : 'text-gray-400 hover:text-red-500'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${history.is_favorite ? 'fill-current' : ''}`}
              />
            </button>
            <button
              onClick={() => onDownload(history.id)}
              disabled={actionLoading}
              className='p-1 text-gray-400 hover:text-gray-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
            >
              <Download className='w-4 h-4' />
            </button>
            <button
              onClick={() => onShare(history.id)}
              disabled={actionLoading}
              className='p-1 text-gray-400 hover:text-gray-600 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
            >
              <Share2 className='w-4 h-4' />
            </button>
          </div>
          <button
            onClick={() => onDelete(history.id)}
            disabled={actionLoading}
            className='p-1 text-gray-400 hover:text-red-500 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            <Trash2 className='w-4 h-4' />
          </button>
        </div>
      </div>

      {/* Details Panel */}
      {showDetails && (
        <div className='absolute inset-0 bg-white bg-opacity-95 p-4 overflow-y-auto'>
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <h3 className='font-medium text-gray-900'>Generation Details</h3>
              <button
                onClick={() => setShowDetails(false)}
                className='p-1 text-gray-400 hover:text-gray-600'
              >
                <Eye className='w-4 h-4' />
              </button>
            </div>

            <div className='space-y-2 text-sm'>
              <div>
                <span className='font-medium text-gray-700'>Prompt:</span>
                <p className='text-gray-600 mt-1'>{task.prompt}</p>
              </div>

              {task.negative_prompt && (
                <div>
                  <span className='font-medium text-gray-700'>
                    Negative Prompt:
                  </span>
                  <p className='text-gray-600 mt-1'>{task.negative_prompt}</p>
                </div>
              )}

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <span className='font-medium text-gray-700'>Dimensions:</span>
                  <p className='text-gray-600'>
                    {task.width} × {task.height}
                  </p>
                </div>
                <div>
                  <span className='font-medium text-gray-700'>Steps:</span>
                  <p className='text-gray-600'>{task.num_inference_steps}</p>
                </div>
                <div>
                  <span className='font-medium text-gray-700'>
                    Guidance Scale:
                  </span>
                  <p className='text-gray-600'>{task.guidance_scale}</p>
                </div>
                <div>
                  <span className='font-medium text-gray-700'>Scheduler:</span>
                  <p className='text-gray-600'>{task.scheduler}</p>
                </div>
              </div>

              {task.seed && (
                <div>
                  <span className='font-medium text-gray-700'>Seed:</span>
                  <p className='text-gray-600 font-mono'>{task.seed}</p>
                </div>
              )}

              {history.notes && (
                <div>
                  <span className='font-medium text-gray-700'>Notes:</span>
                  <p className='text-gray-600 mt-1'>{history.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GalleryClient() {
  const [images, setImages] = useState<
    Array<{ history: DjangoGenerationHistory; task: DjangoProcessingTask }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<'all' | 'favorites' | 'public'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating'>(
    'newest'
  );
  const [actionLoading, setActionLoading] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  // Load images from Django API
  useEffect(() => {
    loadImages();
  }, [filter]);

  const loadImages = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get generation history from Django
      const historyResponse = await djangoApiClient.getGenerationHistory(
        filter === 'favorites' ? true : undefined,
        filter === 'public' ? true : undefined
      );

      if (!historyResponse.success) {
        throw new Error(historyResponse.error || 'Failed to load images');
      }

      if (!historyResponse.data || historyResponse.data.length === 0) {
        setImages([]);
        return;
      }

      // Fetch task details for each history entry
      const imagesWithTasks = await Promise.all(
        historyResponse.data.map(async history => {
          try {
            const taskResponse = await djangoApiClient.getTask(history.task);
            if (taskResponse.success && taskResponse.data) {
              return {
                history,
                task: taskResponse.data,
              };
            } else {
              console.warn(
                `Failed to load task ${history.task}:`,
                taskResponse.error
              );
              return null;
            }
          } catch (err) {
            console.warn(`Error loading task ${history.task}:`, err);
            return null;
          }
        })
      );

      // Filter out null results and set images
      const validImages = imagesWithTasks.filter(
        (
          item
        ): item is {
          history: DjangoGenerationHistory;
          task: DjangoProcessingTask;
        } => item !== null
      );
      setImages(validImages);
    } catch (err) {
      console.error('Error loading images:', err);
      setError(err instanceof Error ? err.message : 'Failed to load images');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLike = async (id: number) => {
    if (actionLoading.has(id)) return;

    try {
      setActionLoading(prev => new Set(prev).add(id));

      // Find the current history entry
      const currentImage = images.find(img => img.history.id === id);
      if (!currentImage) {
        throw new Error('Image not found');
      }

      // Toggle favorite status
      const newFavoriteStatus = !currentImage.history.is_favorite;

      const response = await djangoApiClient.updateGenerationHistory(id, {
        is_favorite: newFavoriteStatus,
      });

      if (response.success) {
        // Update local state
        setImages(prev =>
          prev.map(img =>
            img.history.id === id
              ? {
                  ...img,
                  history: { ...img.history, is_favorite: newFavoriteStatus },
                }
              : img
          )
        );
        showToast(
          newFavoriteStatus ? 'Added to favorites' : 'Removed from favorites',
          'success'
        );
      } else {
        throw new Error(response.error || 'Failed to update favorite status');
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      showToast(
        err instanceof Error ? err.message : 'Failed to update favorite status',
        'error'
      );
    } finally {
      setActionLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleDownload = async (id: number) => {
    if (actionLoading.has(id)) return;

    try {
      setActionLoading(prev => new Set(prev).add(id));

      // Find the task ID from the image
      const currentImage = images.find(img => img.history.id === id);
      if (!currentImage) {
        throw new Error('Image not found');
      }

      const response = await djangoApiClient.downloadImage(
        currentImage.task.id
      );

      if (response.success && response.data) {
        // Create download link
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = `generated-image-${currentImage.task.task_id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        showToast('Image downloaded successfully', 'success');
      } else {
        throw new Error(response.error || 'Download failed');
      }
    } catch (err) {
      console.error('Error downloading image:', err);
      showToast(
        err instanceof Error ? err.message : 'Download failed',
        'error'
      );
    } finally {
      setActionLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleShare = async (id: number) => {
    if (actionLoading.has(id)) return;

    try {
      setActionLoading(prev => new Set(prev).add(id));

      // Find the current history entry
      const currentImage = images.find(img => img.history.id === id);
      if (!currentImage) {
        throw new Error('Image not found');
      }

      // If not public, make it public first
      if (!currentImage.history.is_public) {
        const response = await djangoApiClient.updateGenerationHistory(id, {
          is_public: true,
        });

        if (response.success) {
          // Update local state
          setImages(prev =>
            prev.map(img =>
              img.history.id === id
                ? {
                    ...img,
                    history: {
                      ...img.history,
                      is_public: true,
                      share_token:
                        response.data?.share_token || img.history.share_token,
                    },
                  }
                : img
            )
          );
        } else {
          throw new Error(response.error || 'Failed to make image public');
        }
      }

      // Create share URL
      const shareUrl = `${window.location.origin}/shared/${currentImage.history.share_token || id}`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      showToast('Share URL copied to clipboard', 'success');
    } catch (err) {
      console.error('Error sharing image:', err);
      showToast(
        err instanceof Error ? err.message : 'Failed to share image',
        'error'
      );
    } finally {
      setActionLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (actionLoading.has(id)) return;

    try {
      setActionLoading(prev => new Set(prev).add(id));

      const response = await djangoApiClient.deleteGenerationHistory(id);

      if (response.success) {
        // Remove from local state
        setImages(prev => prev.filter(img => img.history.id !== id));
        showToast('Image deleted successfully', 'success');
      } else {
        throw new Error(response.error || 'Failed to delete image');
      }
    } catch (err) {
      console.error('Error deleting image:', err);
      showToast(
        err instanceof Error ? err.message : 'Failed to delete image',
        'error'
      );
    } finally {
      setActionLoading(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const handleToggleFavorite = async (id: number) => {
    await handleLike(id);
  };

  // Filter and sort images
  const filteredImages = images
    .filter(({ history, task }) => {
      if (searchTerm) {
        return (
          task.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
          history.tags.some(tag =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          )
        );
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return (
            new Date(b.history.created_at).getTime() -
            new Date(a.history.created_at).getTime()
          );
        case 'oldest':
          return (
            new Date(a.history.created_at).getTime() -
            new Date(b.history.created_at).getTime()
          );
        case 'rating':
          return (b.history.rating || 0) - (a.history.rating || 0);
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='animate-pulse'>
            <div className='h-8 bg-gray-200 rounded w-1/4 mb-6'></div>
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className='bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden'
                >
                  <div className='aspect-square bg-gray-200'></div>
                  <div className='p-3'>
                    <div className='h-4 bg-gray-200 rounded w-3/4 mb-2'></div>
                    <div className='h-3 bg-gray-200 rounded w-1/2'></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen bg-gray-50 flex items-center justify-center'>
        <div className='text-center max-w-md mx-auto px-4'>
          <div className='text-red-500 mb-4'>
            <AlertCircle className='w-16 h-16 mx-auto' />
          </div>
          <h2 className='text-xl font-semibold text-gray-900 mb-2'>
            Failed to load gallery
          </h2>
          <p className='text-gray-600 mb-4'>{error}</p>
          <div className='space-y-2'>
            <button
              onClick={loadImages}
              className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
            >
              Try Again
            </button>
            <button
              onClick={() => setError(null)}
              className='w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors'
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Toast Notification */}
      {toast && (
        <div className='fixed top-4 right-4 z-50'>
          <div
            className={`px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2 ${
              toast.type === 'success'
                ? 'bg-green-100 text-green-800 border border-green-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
              }`}
            ></div>
            <span className='text-sm font-medium'>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className='ml-2 text-gray-400 hover:text-gray-600'
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Header */}
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-gray-900 mb-2'>My Gallery</h1>
          <p className='text-gray-600'>Your generated images and creations</p>
        </div>

        {/* Controls */}
        <div className='mb-6 space-y-4'>
          {/* Search and Filters */}
          <div className='flex flex-col sm:flex-row gap-4'>
            <div className='flex-1'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
                <input
                  type='text'
                  placeholder='Search images, prompts, or tags...'
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
                />
              </div>
            </div>

            <div className='flex gap-2'>
              <select
                value={filter}
                onChange={e => setFilter(e.target.value as any)}
                className='px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              >
                <option value='all'>All Images</option>
                <option value='favorites'>Favorites</option>
                <option value='public'>Public</option>
              </select>

              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className='px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent'
              >
                <option value='newest'>Newest First</option>
                <option value='oldest'>Oldest First</option>
                <option value='rating'>Highest Rated</option>
              </select>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className='flex items-center justify-between'>
            <div className='flex items-center space-x-2'>
              <span className='text-sm text-gray-600'>
                {filteredImages.length} image
                {filteredImages.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className='flex items-center space-x-1 bg-gray-100 rounded-lg p-1'>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Grid className='w-4 h-4' />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <List className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>

        {/* Images Grid */}
        {filteredImages.length === 0 ? (
          <div className='text-center py-12'>
            <Palette className='w-16 h-16 text-gray-300 mx-auto mb-4' />
            <h3 className='text-lg font-medium text-gray-900 mb-2'>
              No images found
            </h3>
            <p className='text-gray-600 mb-4'>
              {searchTerm
                ? 'Try adjusting your search terms'
                : 'Start generating images to see them here'}
            </p>
            {!searchTerm && (
              <button className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'>
                Generate Image
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              viewMode === 'grid'
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                : 'grid-cols-1'
            }`}
          >
            {filteredImages.map(({ history, task }) => (
              <GalleryImageCard
                key={history.id}
                history={history}
                task={task}
                onLike={handleLike}
                onDownload={handleDownload}
                onShare={handleShare}
                onDelete={handleDelete}
                onToggleFavorite={handleToggleFavorite}
                actionLoading={actionLoading.has(history.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
