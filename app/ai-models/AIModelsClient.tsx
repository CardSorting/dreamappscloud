'use client';

import LazyAIModelCard from '@/components/LazyAIModelCard';
import { ChevronDown, Grid3X3, List, Loader2, Search } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface AIModel {
  id: string;
  name: string;
  slug: string;
  creator: string;
  category: string;
  rating: number;
  ratingCount: number;
  favoriteCount: number;
  images: string[];
  description: string;
  longDescription?: string;
  version: string;
  tags: string[];
  modelType: string;
  trainedWords: string[];
  baseModel: string;
  modelPath?: string;
  nsfw: boolean;
  isFeatured: boolean;
  isEditorChoice: boolean;
  isTrending: boolean;
  isNewRelease: boolean;
  releaseDate: Date;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
  // Django-specific fields
  djangoModel?: {
    architecture: {
      id: number;
      name: string;
      display_name: string;
      description: string;
    };
    recommendedResolutions: Array<{
      width: number;
      height: number;
      label: string;
    }>;
    recommendedCfg: {
      min: number;
      max: number;
      default: number;
    };
    recommendedSteps: {
      min: number;
      max: number;
      default: number;
    };
    recommendedSamplers: string[];
    predictionType?: string;
    defaultPrompts?: string[];
    loadingTimeSeconds?: number;
    memoryUsageMb?: number;
  };
}

const MODEL_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'Checkpoint', label: 'Checkpoints' },
  { value: 'LORA', label: 'LoRA' },
];

const ARCHITECTURE_TYPES = [
  { value: 'all', label: 'All Architectures' },
  { value: 'sd15', label: 'Stable Diffusion 1.5' },
  { value: 'sdxl', label: 'Stable Diffusion XL' },
  { value: 'vpred', label: 'V-prediction' },
];

const SORT_OPTIONS = [
  { value: 'Most Popular', label: 'Most Popular' },
  { value: 'Highest Rated', label: 'Highest Rated' },
  { value: 'Newest', label: 'Newest' },
  { value: 'Name', label: 'Name (A-Z)' },
];

export default function AIModelsClient() {
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedArchitecture, setSelectedArchitecture] = useState('all');
  const [sortBy, setSortBy] = useState('Most Popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTimeRef = useRef<number>(0);

  const fetchModels = useCallback(
    async (reset = false, _forceRefresh = false) => {
      try {
        // Prevent rapid successive calls (minimum 1 second between requests)
        const now = Date.now();
        const timeSinceLastFetch = now - lastFetchTimeRef.current;
        if (timeSinceLastFetch < 1000 && !_forceRefresh) {
          // Debouncing API request to prevent rate limiting
          return;
        }

        if (reset) {
          setLoading(true);
          setPage(1);
        } else {
          setLoadingMore(true);
        }

        lastFetchTimeRef.current = now;

        const params = new URLSearchParams({
          limit: '20',
          offset: reset ? '0' : ((page - 1) * 20).toString(),
          _t: Date.now().toString(), // Cache-busting timestamp
        });

        if (searchQuery) {
          params.set('search', searchQuery);
        }
        if (selectedType !== 'all') {
          params.set('category', selectedType);
        }
        if (selectedArchitecture !== 'all') {
          params.set('architecture', selectedArchitecture);
        }

        // Fetching AI models through Next.js API route
        const response = await fetch(`/api/models?${params}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Authentication required. Please sign in.');
          }
          if (response.status === 429) {
            throw new Error(
              'Too many requests. Please wait a moment and try again.'
            );
          }
          throw new Error(`Failed to fetch models: ${response.status}`);
        }

        const data = await response.json();

        setTotalCount(data.count ?? 0);

        if (data.models && Array.isArray(data.models)) {
          const convertedModels = data.models.map(
            (model: Record<string, unknown>) => ({
              ...model,
              // Improve creator display
              creator:
                model.creator === 'Unknown' || !model.creator
                  ? 'DreamFast Community'
                  : model.creator,
              // Ensure dates are properly parsed
              releaseDate: new Date(model.releaseDate as string),
              lastUpdated: new Date(model.lastUpdated as string),
              createdAt: new Date(model.createdAt as string),
              updatedAt: new Date(model.updatedAt as string),
            })
          );

          if (reset) {
            setModels(convertedModels);
          } else {
            // Filter out any models that already exist to prevent duplicates
            setModels(prev => {
              const existingIds = new Set(prev.map(m => m.id));
              const newModels = convertedModels.filter(
                (model: Record<string, unknown>) =>
                  !existingIds.has(model.id as string)
              );
              return [...prev, ...newModels];
            });
          }

          // Simple pagination: if we got fewer models than requested, no more pages
          setHasMore(convertedModels.length === 20);
          if (!reset) {
            setPage(prev => prev + 1);
          }
        }

        setError(null);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to load AI models. Please try again.'
        );
        console.error('Error fetching models:', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [page, searchQuery, selectedType, selectedArchitecture]
  );

  // Debounced effect for search and filters
  useEffect(() => {
    // Clear any existing timeout
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    // Set a new timeout for debounced search
    debounceTimeoutRef.current = setTimeout(
      () => {
        fetchModels(true);
      },
      searchQuery ? 500 : 100
    ); // Longer delay for search, shorter for filters

    // Cleanup function
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [selectedType, selectedArchitecture, sortBy, searchQuery, fetchModels]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Clear debounce timeout and fetch immediately
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    fetchModels(true);
  };

  if (loading) {
    return (
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='flex items-center justify-center py-12'>
          <Loader2 className='w-8 h-8 animate-spin text-blue-600' />
          <span className='ml-2 text-gray-600'>Loading AI models...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='text-center py-12'>
          <p className='text-red-600 mb-4'>{error}</p>
          <button
            onClick={() => fetchModels(true)}
            className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors'
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
      {/* Search and Filters */}
      <div className='bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8'>
        <form
          onSubmit={handleSearch}
          className='flex flex-col lg:flex-row gap-4 mb-4'
        >
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5' />
              <input
                type='text'
                placeholder='Search AI models...'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
              />
            </div>
          </div>

          <div className='flex gap-4'>
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              {MODEL_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={selectedArchitecture}
              onChange={e => setSelectedArchitecture(e.target.value)}
              className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              {ARCHITECTURE_TYPES.map(arch => (
                <option key={arch.value} value={arch.value}>
                  {arch.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className='px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
            >
              {SORT_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <p className='text-gray-600'>
              {totalCount > 0
                ? `${totalCount} models found`
                : `${models.length} models found`}
            </p>
          </div>

          <div className='flex items-center gap-2'>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid3X3 className='w-5 h-5' />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className='w-5 h-5' />
            </button>
          </div>
        </div>
      </div>

      {/* Models Grid */}
      {models.length === 0 ? (
        <div className='text-center py-12'>
          <p className='text-gray-600 mb-4'>
            No models found matching your criteria.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedType('all');
              setSelectedArchitecture('all');
              fetchModels(true);
            }}
            className='text-blue-600 hover:text-blue-700'
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                : 'space-y-4'
            }
          >
            {models.map((model, index) => (
              <LazyAIModelCard
                key={`${model.id}-${index}`}
                model={model}
                variant={viewMode === 'list' ? 'compact' : 'default'}
              />
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className='text-center mt-8'>
              <button
                onClick={() => fetchModels(false)}
                disabled={loadingMore}
                className='bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center mx-auto'
              >
                {loadingMore ? (
                  <>
                    <Loader2 className='w-4 h-4 animate-spin mr-2' />
                    Loading...
                  </>
                ) : (
                  <>
                    Load More Models
                    <ChevronDown className='w-4 h-4 ml-2' />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
