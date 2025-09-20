'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from '@/lib/useSession'
import { 
  User, 
  Download, 
  Trash2, 
  Settings, 
  LogOut, 
  Edit3, 
  HardDrive, 
  Database,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Loader2,
  Package,
  Filter,
  Search,
  SortAsc,
  SortDesc,
  Grid,
  List
} from 'lucide-react'

// SVG Bee Icon Component
const BeeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Bee body */}
    <ellipse cx="12" cy="14" rx="6" ry="8" fill="#F59E0B" stroke="#D97706" strokeWidth="1"/>
    
    {/* Bee stripes */}
    <rect x="9" y="10" width="6" height="2" fill="#92400E" rx="1"/>
    <rect x="9" y="13" width="6" height="2" fill="#92400E" rx="1"/>
    <rect x="9" y="16" width="6" height="2" fill="#92400E" rx="1"/>
    
    {/* Bee head */}
    <circle cx="12" cy="8" r="4" fill="#F59E0B" stroke="#D97706" strokeWidth="1"/>
    
    {/* Bee eyes */}
    <circle cx="10.5" cy="7" r="1" fill="#1F2937"/>
    <circle cx="13.5" cy="7" r="1" fill="#1F2937"/>
    
    {/* Bee antennae */}
    <line x1="9" y1="5" x2="8" y2="3" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="15" y1="5" x2="16" y2="3" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="8" cy="3" r="0.8" fill="#1F2937"/>
    <circle cx="16" cy="3" r="0.8" fill="#1F2937"/>
    
    {/* Bee wings */}
    <ellipse cx="8" cy="10" rx="2" ry="3" fill="#E5E7EB" fillOpacity="0.8" stroke="#9CA3AF" strokeWidth="0.5"/>
    <ellipse cx="16" cy="10" rx="2" ry="3" fill="#E5E7EB" fillOpacity="0.8" stroke="#9CA3AF" strokeWidth="0.5"/>
  </svg>
)

interface UserModel {
  download: any
  model: {
    id: string
    name: string
    description: string
    creator: string
    category: string
    modelType: string
    baseModel: string
    version: string
    size: string
    images: string[]
    tags: string
    rating: number
    downloadCount: number
    isInstalled: boolean
    canRemove: boolean
  }
}

export default function UserProfile() {
  const { session, status } = useSession()
  const [activeTab, setActiveTab] = useState<'models' | 'settings'>('models')
  const [userModels, setUserModels] = useState<UserModel[]>([])
  const [loading, setLoading] = useState(true)
  const [removingModel, setRemovingModel] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [userData, setUserData] = useState<any>(null)
  const [preferences, setPreferences] = useState({
    notifications: false,
    emailUpdates: false
  })

  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'system' | 'downloaded' | 'installed' | 'not-installed'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'size' | 'rating' | 'date'>('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch user models
        const modelsResponse = await fetch('/api/user/models')
        if (!modelsResponse.ok) {
          throw new Error('Failed to fetch models')
        }
        const modelsData = await modelsResponse.json()
        setUserModels(modelsData.models || [])
        
        // Fetch user data
        const userResponse = await fetch('/api/user')
        if (userResponse.ok) {
          const userData = await userResponse.json()
          setUserData(userData.user)
          setPreferences({
            notifications: userData.user?.preferences?.notifications || false,
            emailUpdates: userData.user?.preferences?.emailUpdates || false
          })
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
        setError('Failed to load model data. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    
    if (session) {
      fetchData()
    }
  }, [session])

  const handleRemoveModel = async (modelId: string) => {
    if (!confirm('Are you sure you want to remove this model? This action cannot be undone.')) {
      return
    }

    try {
      setRemovingModel(modelId)
      setError(null)

      const response = await fetch('/api/user/models', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ modelId })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to remove model')
      }

      // Remove the model from the local state
      setUserModels(prev => prev.filter(item => item.model.id !== modelId))
      
      // Show success message briefly
      const successMessage = document.createElement('div')
      successMessage.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50'
      successMessage.textContent = 'Model removed successfully'
      document.body.appendChild(successMessage)
      setTimeout(() => document.body.removeChild(successMessage), 3000)

    } catch (error: any) {
      console.error('Error removing model:', error)
      setError(error.message || 'Failed to remove model')
    } finally {
      setRemovingModel(null)
    }
  }

  const handlePreferenceChange = async (key: 'notifications' | 'emailUpdates', value: boolean) => {
    // Update local state immediately
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }))

    try {
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          [key]: value
        })
      })

      if (!response.ok) {
        // Revert on error
        setPreferences(prev => ({
          ...prev,
          [key]: !value
        }))
        console.error('Failed to update preferences')
      }
    } catch (error) {
      // Revert on error
      setPreferences(prev => ({
        ...prev,
        [key]: !value
      }))
      console.error('Failed to update preferences:', error)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in</h2>
          <p className="text-gray-600 mb-6">You need to be signed in to manage your models.</p>
          <Link href="/auth/signin" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    )
  }

  // Filter and sort models
  const getFilteredAndSortedModels = () => {
    let filtered = userModels

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.model.creator.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.model.tags.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply category filter
    switch (selectedFilter) {
      case 'system':
        filtered = filtered.filter(item => !item.model.canRemove)
        break
      case 'downloaded':
        filtered = filtered.filter(item => item.model.canRemove)
        break
      case 'installed':
        filtered = filtered.filter(item => item.model.isInstalled)
        break
      case 'not-installed':
        filtered = filtered.filter(item => !item.model.isInstalled)
        break
      default:
        // 'all' - no additional filtering
        break
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortBy) {
        case 'name':
          aValue = a.model.name.toLowerCase()
          bValue = b.model.name.toLowerCase()
          break
        case 'size':
          aValue = parseSizeToGB(a.model.size)
          bValue = parseSizeToGB(b.model.size)
          break
        case 'rating':
          aValue = a.model.rating
          bValue = b.model.rating
          break
        case 'date':
          aValue = a.download?.createdAt || '1970-01-01'
          bValue = b.download?.createdAt || '1970-01-01'
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1
      return 0
    })

    return filtered
  }

  const parseSizeToGB = (size: string): number => {
    if (size === 'Built-in') return 0
    const sizeMatch = size.match(/(\d+\.?\d*)\s*(GB|MB)/i)
    if (sizeMatch) {
      const value = parseFloat(sizeMatch[1]!)
      const unit = sizeMatch[2]!.toUpperCase()
      return unit === 'GB' ? value : value / 1024
    }
    return 0
  }

  const filteredModels = getFilteredAndSortedModels()
  const systemModels = filteredModels.filter(item => !item.model.canRemove)
  const downloadedModels = filteredModels.filter(item => item.model.canRemove)
  
  const totalStorage = userModels.reduce((acc, item) => {
    if (item.model.size && item.model.size !== 'Built-in') {
      // Parse size string (e.g., "2.3 GB" -> 2.3)
      const sizeMatch = item.model.size.match(/(\d+\.?\d*)\s*(GB|MB)/i)
      if (sizeMatch) {
        const size = parseFloat(sizeMatch[1]!)
        const unit = sizeMatch[2]!.toUpperCase()
        return acc + (unit === 'GB' ? size : size / 1024)
      }
    }
    return acc
  }, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              {/* User Info */}
              <div className="text-center mb-6">
                <div className="relative w-20 h-20 mx-auto mb-4">
                  {session.user?.avatar ? (
                    <Image
                      src={session.user.avatar}
                      alt={session.user.name || 'User'}
                      fill
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <BeeIcon className="w-10 h-10 text-white" />
                    </div>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900">{session.user?.name || 'dreamer'}</h2>
                <p className="text-gray-600">Local User</p>
                <p className="text-sm text-gray-500 mt-1">
                  Model Manager
                </p>
              </div>

              {/* Storage Stats */}
              <div className="grid grid-cols-1 gap-4 mb-6">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{userModels.length}</div>
                  <div className="text-sm text-blue-700">Total Models</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{totalStorage.toFixed(1)} GB</div>
                  <div className="text-sm text-green-700">Storage Used</div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('models')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    activeTab === 'models' ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Package className="w-5 h-5" />
                  <span>My Models</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    activeTab === 'settings' ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </button>
              </nav>

              {/* Session Info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="opacity-50">
                  <div className="w-full flex items-center space-x-3 px-3 py-2 text-gray-400 rounded-lg">
                    <LogOut className="w-5 h-5" />
                    <span>Local Session</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <p className="text-red-700">{error}</p>
              </div>
            )}

            {activeTab === 'models' && (
              <div className="space-y-6">
                {/* Header */}
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">AI Model Management</h3>
                    <Link 
                      href="/ai-models" 
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Browse Models</span>
                    </Link>
                  </div>
                  <p className="text-gray-600">
                    Manage your AI models for text-to-image generation. Remove models you no longer need to free up storage space.
                  </p>
                </div>

                {/* Filters and Search */}
                <div className="card p-6">
                  <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        placeholder="Search models..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3 items-center">
                      {/* Filter Dropdown */}
                      <div className="flex items-center space-x-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        <select
                          value={selectedFilter}
                          onChange={(e) => setSelectedFilter(e.target.value as any)}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                          <option value="all">All Models ({userModels.length})</option>
                          <option value="system">System Models ({userModels.filter(m => !m.model.canRemove).length})</option>
                          <option value="downloaded">Downloaded ({userModels.filter(m => m.model.canRemove).length})</option>
                          <option value="installed">Installed ({userModels.filter(m => m.model.isInstalled).length})</option>
                          <option value="not-installed">Not Installed ({userModels.filter(m => !m.model.isInstalled).length})</option>
                        </select>
                      </div>

                      {/* Sort Controls */}
                      <div className="flex items-center space-x-2">
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                          <option value="name">Sort by Name</option>
                          <option value="size">Sort by Size</option>
                          <option value="rating">Sort by Rating</option>
                          <option value="date">Sort by Date</option>
                        </select>
                        <button
                          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
                        >
                          {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* View Mode Toggle */}
                      <div className="flex items-center border border-gray-300 rounded-lg">
                        <button
                          onClick={() => setViewMode('grid')}
                          className={`p-2 rounded-l-lg transition-colors ${
                            viewMode === 'grid' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:bg-gray-50'
                          }`}
                          title="Grid View"
                        >
                          <Grid className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setViewMode('list')}
                          className={`p-2 rounded-r-lg transition-colors ${
                            viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'text-gray-500 hover:bg-gray-50'
                          }`}
                          title="List View"
                        >
                          <List className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Results Summary */}
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
                    <span>
                      Showing {filteredModels.length} of {userModels.length} models
                      {searchTerm && ` for "${searchTerm}"`}
                    </span>
                    {(searchTerm || selectedFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setSearchTerm('')
                          setSelectedFilter('all')
                        }}
                        className="text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="card p-8">
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
                      <p className="text-gray-600">Loading your models...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Models Display */}
                    {filteredModels.length === 0 ? (
                      <div className="card p-8">
                        <div className="text-center">
                          <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                          <h5 className="text-lg font-medium text-gray-900 mb-2">
                            {searchTerm || selectedFilter !== 'all' ? 'No models found' : 'No models available'}
                          </h5>
                          <p className="text-gray-600 mb-4">
                            {searchTerm || selectedFilter !== 'all' 
                              ? 'Try adjusting your search or filter criteria.'
                              : 'You haven\'t downloaded any AI models yet.'
                            }
                          </p>
                          {!searchTerm && selectedFilter === 'all' && (
                            <Link href="/ai-models" className="btn-primary">
                              Browse Available Models
                            </Link>
                          )}
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* System Models Section */}
                        {systemModels.length > 0 && (selectedFilter === 'all' || selectedFilter === 'system' || selectedFilter === 'installed') && (
                          <div className="card p-6">
                            <div className="flex items-center space-x-3 mb-4">
                              <HardDrive className="w-6 h-6 text-blue-600" />
                              <h4 className="text-lg font-bold text-gray-900">System Models</h4>
                              <span className="text-sm text-gray-500">Built-in • Cannot be removed</span>
                            </div>
                            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
                              {systemModels.map((item) => (
                                <div key={item.model.id} className={`border border-gray-200 rounded-lg p-4 bg-blue-50 ${
                                  viewMode === 'list' ? 'flex items-center justify-between' : ''
                                }`}>
                                  <div className={`${viewMode === 'list' ? 'flex items-center space-x-4 flex-1' : 'flex items-start justify-between'}`}>
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <h5 className="font-semibold text-gray-900">{item.model.name}</h5>
                                        <CheckCircle className="w-4 h-4 text-blue-600" />
                                      </div>
                                      <p className="text-sm text-gray-600 mb-2">{item.model.description}</p>
                                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                                        <span>v{item.model.version}</span>
                                        <span>{item.model.size}</span>
                                        <span>{item.model.modelType}</span>
                                        <span>⭐ {item.model.rating}</span>
                                      </div>
                                    </div>
                                    <div className="text-xs text-blue-600 font-medium bg-blue-100 px-2 py-1 rounded ml-4">
                                      System
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Downloaded Models Section */}
                        {downloadedModels.length > 0 && (selectedFilter === 'all' || selectedFilter === 'downloaded' || selectedFilter === 'installed' || selectedFilter === 'not-installed') && (
                          <div className="card p-6">
                            <div className="flex items-center space-x-3 mb-4">
                              <Database className="w-6 h-6 text-green-600" />
                              <h4 className="text-lg font-bold text-gray-900">Downloaded Models</h4>
                              <span className="text-sm text-gray-500">{downloadedModels.length} models</span>
                            </div>
                            
                            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
                              {downloadedModels.map((item) => (
                                <div key={item.model.id} className={`border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors ${
                                  viewMode === 'list' ? 'flex items-center justify-between' : ''
                                }`}>
                                  <div className={`${viewMode === 'list' ? 'flex items-center space-x-4 flex-1' : 'flex items-start justify-between mb-3'}`}>
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2 mb-2">
                                        <h5 className="font-semibold text-gray-900">{item.model.name}</h5>
                                        {item.model.isInstalled ? (
                                          <CheckCircle className="w-4 h-4 text-green-600" />
                                        ) : (
                                          <XCircle className="w-4 h-4 text-red-600" />
                                        )}
                                      </div>
                                      <p className="text-sm text-gray-600 mb-2">{item.model.description}</p>
                                      <p className="text-xs text-gray-500 mb-2">by {item.model.creator}</p>
                                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                                        <span>v{item.model.version}</span>
                                        <span>{item.model.size}</span>
                                        <span>{item.model.modelType}</span>
                                        <span>⭐ {item.model.rating}</span>
                                      </div>
                                    </div>
                                    {viewMode === 'grid' && (
                                      <div className="flex items-center space-x-2">
                                        <span className={`text-xs px-2 py-1 rounded ${
                                          item.model.isInstalled 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-red-100 text-red-700'
                                        }`}>
                                          {item.model.isInstalled ? 'Installed' : 'Not Installed'}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div className={`flex items-center ${viewMode === 'list' ? 'space-x-4' : 'justify-between'}`}>
                                    {viewMode === 'list' && (
                                      <span className={`text-xs px-2 py-1 rounded ${
                                        item.model.isInstalled 
                                          ? 'bg-green-100 text-green-700' 
                                          : 'bg-red-100 text-red-700'
                                      }`}>
                                        {item.model.isInstalled ? 'Installed' : 'Not Installed'}
                                      </span>
                                    )}
                                    
                                    <button
                                      onClick={() => handleRemoveModel(item.model.id)}
                                      disabled={removingModel === item.model.id}
                                      className="flex items-center space-x-2 text-sm text-red-600 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {removingModel === item.model.id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        <Trash2 className="w-4 h-4" />
                                      )}
                                      <span>Remove</span>
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Show message when filters result in empty sections */}
                        {selectedFilter !== 'all' && systemModels.length === 0 && downloadedModels.length === 0 && (
                          <div className="card p-8">
                            <div className="text-center">
                              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                              <h5 className="text-lg font-medium text-gray-900 mb-2">No models match your filter</h5>
                              <p className="text-gray-600 mb-4">
                                Try selecting a different filter or search term.
                              </p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Profile Information</h3>
                    <button className="btn-secondary flex items-center space-x-2">
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                      <input
                        type="text"
                        value={session.user?.name || ''}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        readOnly
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">User ID</label>
                      <input
                        type="text"
                        value={session.user?.id || ''}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                        readOnly
                      />
                    </div>
                  </div>
                </div>

                <div className="card p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Preferences</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">Push Notifications</div>
                        <div className="text-sm text-gray-600">Receive notifications about model updates and new releases</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={preferences.notifications} 
                          onChange={(e) => handlePreferenceChange('notifications', e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                      </label>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">Email Updates</div>
                        <div className="text-sm text-gray-600">Receive email notifications about your account</div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={preferences.emailUpdates} 
                          onChange={(e) => handlePreferenceChange('emailUpdates', e.target.checked)}
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}