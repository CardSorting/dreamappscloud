'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Grid3X3, List, ChevronDown, Loader2 } from 'lucide-react'
import LazyAIModelCard from '@/components/LazyAIModelCard'

interface AIModel {
  id: string
  name: string
  creator: string
  category: string
  rating: number
  ratingCount: number
  downloadCount: number
  favoriteCount: number
  images: string[]
  description: string
  version: string
  size: string
  tags: string[]
  modelType: string
  trainedWords: string[]
  baseModel: string
  modelPath?: string
  isBuiltIn: boolean
  nsfw: boolean
}

const MODEL_TYPES = [
  { value: 'all', label: 'All Types' },
  { value: 'Checkpoint', label: 'Checkpoints' },
  { value: 'LORA', label: 'LoRA' },
]

const SORT_OPTIONS = [
  { value: 'Most Downloaded', label: 'Most Downloaded' },
  { value: 'Highest Rated', label: 'Highest Rated' },
  { value: 'Newest', label: 'Newest' }
]

export default function AIModelsClient() {
  const [models, setModels] = useState<AIModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [sortBy, setSortBy] = useState('Most Downloaded')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [dataSource, setDataSource] = useState<'database' | 'builtin'>('database')

  const fetchModels = useCallback(async (reset = false, _forceRefresh = false) => {
    try {
      if (reset) {
        setLoading(true)
        setPage(1)
      } else {
        setLoadingMore(true)
      }

      const params = new URLSearchParams({
        limit: '20',
        page: reset ? '1' : page.toString(),
        sort: sortBy,
        _t: Date.now().toString() // Cache-busting timestamp
      })

      if (searchQuery) params.set('search', searchQuery)
      if (selectedType !== 'all') params.set('category', selectedType)

      const response = await fetch(`/api/apps?${params}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache'
        }
      })
      if (!response.ok) throw new Error('Failed to fetch models')

      const data = await response.json()
      
      // Set data source to database since we're using /api/apps
      setDataSource('database')
      
      if (data && Array.isArray(data)) {
        // Parse JSON strings to arrays for proper frontend handling
        const convertedModels = data.map(model => {
          try {
            return {
              ...model,
              images: typeof model.images === 'string' ? JSON.parse(model.images) : model.images,
              tags: typeof model.tags === 'string' ? JSON.parse(model.tags) : model.tags,
              trainedWords: typeof model.trainedWords === 'string' ? JSON.parse(model.trainedWords) : model.trainedWords,
            }
          } catch (error) {
            console.error('Error parsing model data:', error, model)
            return {
              ...model,
              images: [],
              tags: [],
              trainedWords: [],
            }
          }
        })

        if (reset) {
          setModels(convertedModels)
        } else {
          // Filter out any models that already exist to prevent duplicates
          setModels(prev => {
            const existingIds = new Set(prev.map(m => m.id))
            const newModels = convertedModels.filter(model => !existingIds.has(model.id))
            return [...prev, ...newModels]
          })
        }

        // Simple pagination: if we got fewer models than requested, no more pages
        setHasMore(convertedModels.length === 20)
        if (!reset) setPage(prev => prev + 1)
      }

      setError(null)
    } catch (err) {
      setError('Failed to load AI models. Please try again.')
      console.error('Error fetching models:', err)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [page, sortBy, searchQuery, selectedType])


  useEffect(() => {
    fetchModels(true)
  }, [selectedType, sortBy, searchQuery, fetchModels])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchModels(true)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading AI models...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchModels(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search AI models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          
          <div className="flex gap-4">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {MODEL_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </form>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <p className="text-gray-600">
              {models.length} models found
            </p>
            {dataSource && (
              <span className={`text-xs px-2 py-1 rounded-full ${
                dataSource === 'database' 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {dataSource === 'database' ? '📀 Built-in Models' : '🤖 Local Models'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Models Grid */}
      {models.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600 mb-4">No models found matching your criteria.</p>
          <button
            onClick={() => {
              setSearchQuery('')
              setSelectedType('all')
              fetchModels(true)
            }}
            className="text-blue-600 hover:text-blue-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
            : 'space-y-4'
          }>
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
            <div className="text-center mt-8">
              <button
                onClick={() => fetchModels(false)}
                disabled={loadingMore}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center mx-auto"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  <>
                    Load More Models
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
