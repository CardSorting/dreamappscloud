'use client'

import { useState, useEffect } from 'react'
import { Heart, Download, Share2, Eye, Trash2, Filter, Grid, List, Search, Calendar, Palette } from 'lucide-react'
import Image from 'next/image'
import { GeneratedImage } from '@/db/schema'
import { useImageCache } from '@/lib/useImageCache'

interface GalleryImageCardProps {
  image: GeneratedImage
  onLike: (id: string) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
}

function GalleryImageCard({ image, onLike, onDelete, onToggleFavorite }: GalleryImageCardProps) {
  // Since images are now stored locally, we can use them directly
  const imageSrc = image.imagePath
  const isLoading = false
  const [showDetails, setShowDetails] = useState(false)

  const formatDate = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp))
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-square">
        {isLoading ? (
          <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center">
            <Palette className="w-8 h-8 text-gray-400" />
          </div>
        ) : (
          <Image
            src={imageSrc || '/placeholder-icon.png'}
            alt={image.prompt}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}
        
        {/* Overlay with actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex space-x-2">
            <button 
              onClick={() => onToggleFavorite(image.id)}
              className={`p-2 rounded-full transition-colors ${
                image.isFavorite 
                  ? 'bg-red-500 text-white' 
                  : 'bg-white/90 hover:bg-white text-gray-700'
              }`}
            >
              <Heart className={`w-4 h-4 ${image.isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors">
              <Download className="w-4 h-4 text-gray-700" />
            </button>
            <button className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors">
              <Share2 className="w-4 h-4 text-gray-700" />
            </button>
            <button 
              onClick={() => onDelete(image.id)}
              className="p-2 bg-red-500/90 rounded-full hover:bg-red-500 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* View details button */}
        <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
          >
            <Eye className="w-4 h-4 text-gray-700" />
          </button>
        </div>

        {/* Favorite badge */}
        {image.isFavorite && (
          <div className="absolute top-3 left-3">
            <div className="bg-red-500 text-white p-1 rounded-full">
              <Heart className="w-3 h-3 fill-current" />
            </div>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <p className="text-sm text-gray-800 line-clamp-2 mb-3">
          {image.prompt}
        </p>
        
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
            {image.model}
          </span>
          <span className="flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            {formatDate(image.createdAt)}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <button
            onClick={() => onLike(image.id)}
            className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors"
          >
            <Heart className="w-4 h-4" />
            <span className="text-sm">{image.likes}</span>
          </button>
          
          <div className="text-xs text-gray-400">
            {image.width} × {image.height}
          </div>
        </div>

        {/* Expandable details */}
        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-xs">
            {image.negativePrompt && (
              <div>
                <span className="font-medium text-gray-600">Negative:</span>
                <p className="text-gray-500 mt-1">{image.negativePrompt}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 text-gray-500">
              <div><span className="font-medium">Steps:</span> {image.samplingSteps}</div>
              <div><span className="font-medium">CFG:</span> {image.cfgScale}</div>
              <div><span className="font-medium">Sampler:</span> {image.samplingMethod}</div>
              {image.seed && <div><span className="font-medium">Seed:</span> {image.seed}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function GalleryClient() {
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'most_liked' | 'favorites'>('newest')
  const [filterBy, setFilterBy] = useState<'all' | 'favorites' | 'public'>('all')

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/generated-images', {
        credentials: 'include' // Ensure cookies are sent
      })
      
      if (!response.ok) {
        if (response.status === 401) {
          // Session issue, try one more time after a short delay
          await new Promise(resolve => setTimeout(resolve, 500))
          const retryResponse = await fetch('/api/generated-images', {
            credentials: 'include'
          })
          if (!retryResponse.ok) {
            throw new Error('Authentication failed. Please refresh the page.')
          }
          const retryData = await retryResponse.json()
          setImages(retryData.images || [])
          return
        }
        throw new Error(`Failed to fetch images (${response.status})`)
      }
      
      const data = await response.json()
      setImages(data.images || [])
    } catch (err) {
      console.error('Error fetching images:', err)
      setError(err instanceof Error ? err.message : 'Failed to load images')
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (imageId: string) => {
    try {
      const response = await fetch(`/api/generated-images/${imageId}/like`, {
        method: 'POST'
      })
      if (response.ok) {
        setImages(images => 
          images.map(img => 
            img.id === imageId ? { ...img, likes: img.likes + 1 } : img
          )
        )
      }
    } catch (error) {
      console.error('Failed to like image:', error)
    }
  }

  const handleDelete = async (imageId: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return
    
    try {
      const response = await fetch(`/api/generated-images/${imageId}`, {
        method: 'DELETE'
      })
      if (response.ok) {
        setImages(images => images.filter(img => img.id !== imageId))
      }
    } catch (error) {
      console.error('Failed to delete image:', error)
    }
  }

  const handleToggleFavorite = async (imageId: string) => {
    try {
      const response = await fetch(`/api/generated-images/${imageId}/favorite`, {
        method: 'POST'
      })
      if (response.ok) {
        setImages(images => 
          images.map(img => 
            img.id === imageId ? { ...img, isFavorite: !img.isFavorite } : img
          )
        )
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
    }
  }

  // Filter and sort images
  const filteredAndSortedImages = images
    .filter(image => {
      // Search filter
      if (searchQuery && !image.prompt.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      
      // Category filter
      if (filterBy === 'favorites' && !image.isFavorite) return false
      if (filterBy === 'public' && !image.isPublic) return false
      
      return true
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'most_liked':
          return b.likes - a.likes
        case 'favorites':
          return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0)
        default:
          return 0
      }
    })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-lg overflow-hidden">
                  <div className="aspect-square bg-gray-300"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="flex justify-between">
                      <div className="h-6 bg-gray-300 rounded w-16"></div>
                      <div className="h-4 bg-gray-300 rounded w-20"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Gallery</h1>
            <p className="text-gray-600">Your AI-generated artwork collection</p>
          </div>
          
          {/* Error State */}
          <div className="flex items-center justify-center py-16">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Unable to load gallery</h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <div className="space-y-3">
                <button 
                  onClick={fetchImages}
                  className="inline-flex items-center px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  Try Again
                </button>
                <div className="text-center">
                  <a
                    href="/"
                    className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                  >
                    Go back to generator
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Gallery</h1>
          <p className="text-gray-600">Your AI-generated artwork collection</p>
        </div>

        {/* Controls - Only show if there are images */}
        {images.length > 0 && (
          <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search prompts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-4">
              {/* Filter */}
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="all">All Images</option>
                <option value="favorites">Favorites</option>
                <option value="public">Public</option>
              </select>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="most_liked">Most Liked</option>
                <option value="favorites">Favorites First</option>
              </select>

              {/* View Mode */}
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats - Only show if there are images */}
        {images.length > 0 && (
          <div className="mb-6 flex items-center justify-between text-sm text-gray-600">
            <div>
              Showing {filteredAndSortedImages.length} of {images.length} images
            </div>
            <div className="flex items-center gap-4">
              <span>Total Likes: {images.reduce((sum, img) => sum + img.likes, 0)}</span>
              <span>Favorites: {images.filter(img => img.isFavorite).length}</span>
            </div>
          </div>
        )}

        {/* Gallery Grid */}
        {images.length === 0 ? (
          // No images at all - first time user
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <Palette className="w-20 h-20 text-gray-300 mx-auto mb-6" />
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Welcome to Your Gallery</h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Your AI-generated artwork will appear here. Start creating beautiful images with our text-to-image generator!
              </p>
              <div className="space-y-3">
                <a
                  href="/"
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all font-medium shadow-lg"
                >
                  <Palette className="w-5 h-5 mr-2" />
                  Create Your First Artwork
                </a>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>✨ Generate unlimited AI art • 🎨 Multiple styles • 💾 Automatic saving</p>
                  <p className="text-xs">💡 Tip: Try prompts like "a majestic dragon" or "cyberpunk cityscape"</p>
                </div>
              </div>
            </div>
          </div>
        ) : filteredAndSortedImages.length === 0 ? (
          // Has images but filtered results are empty
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">No images match your search</h3>
              <p className="text-gray-600 mb-6">
                {searchQuery 
                  ? `No images found for "${searchQuery}". Try different keywords or clear your search.`
                  : filterBy === 'favorites' 
                    ? "You haven't favorited any images yet. Click the heart icon on images to add them to favorites."
                    : "No images match the current filter. Try changing your filter settings."
                }
              </p>
              <div className="space-y-3">
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors mr-3"
                  >
                    Clear Search
                  </button>
                )}
                <button
                  onClick={() => {
                    setSearchQuery('')
                    setFilterBy('all')
                    setSortBy('newest')
                  }}
                  className="inline-flex items-center px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {filteredAndSortedImages.map((image) => (
              <GalleryImageCard
                key={image.id}
                image={image}
                onLike={handleLike}
                onDelete={handleDelete}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
