'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Download, Star, Users, DollarSign, Eye } from 'lucide-react'

interface AppStoreStatsProps {
  appId: string
}

export default function AppStoreStats({ appId }: AppStoreStatsProps) {
  const [stats, setStats] = useState({
    downloads: 0,
    revenue: 0,
    rating: 0,
    reviews: 0,
    views: 0,
    rank: 0
  })

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call to fetch app statistics
    const fetchStats = async () => {
      setIsLoading(true)
      
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock data based on app ID
      const mockStats = {
        downloads: Math.floor(Math.random() * 10000000) + 1000000,
        revenue: Math.floor(Math.random() * 5000000) + 100000,
        rating: Math.random() * 2 + 3, // 3-5 stars
        reviews: Math.floor(Math.random() * 100000) + 10000,
        views: Math.floor(Math.random() * 50000000) + 10000000,
        rank: Math.floor(Math.random() * 100) + 1
      }
      
      setStats(mockStats)
      setIsLoading(false)
    }

    fetchStats()
  }, [appId])

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`
    }
    return num.toString()
  }

  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num)
  }

  if (isLoading) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">App Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
              <div className="h-6 bg-gray-300 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-4">App Statistics</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Download className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{formatNumber(stats.downloads)}</div>
          <div className="text-sm text-gray-600">Downloads</div>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(stats.revenue)}</div>
          <div className="text-sm text-gray-600">Revenue</div>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Star className="w-6 h-6 text-yellow-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.rating.toFixed(1)}</div>
          <div className="text-sm text-gray-600">Rating</div>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Users className="w-6 h-6 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{formatNumber(stats.reviews)}</div>
          <div className="text-sm text-gray-600">Reviews</div>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <Eye className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{formatNumber(stats.views)}</div>
          <div className="text-sm text-gray-600">Page Views</div>
        </div>

        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
            <TrendingUp className="w-6 h-6 text-red-600" />
          </div>
          <div className="text-2xl font-bold text-gray-900">#{stats.rank}</div>
          <div className="text-sm text-gray-600">Store Rank</div>
        </div>
      </div>
    </div>
  )
}
