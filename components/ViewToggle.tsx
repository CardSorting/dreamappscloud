'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Grid, List } from 'lucide-react'

export default function ViewToggle() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [currentView, setCurrentView] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    const view = searchParams.get('view') as 'grid' | 'list' || 'grid'
    setCurrentView(view)
  }, [searchParams])

  const handleViewChange = (view: 'grid' | 'list') => {
    setCurrentView(view)
    
    // Update URL parameters
    const params = new URLSearchParams(searchParams.toString())
    if (view === 'grid') {
      params.delete('view')
    } else {
      params.set('view', view)
    }
    
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center space-x-2">
      <button 
        onClick={() => handleViewChange('grid')}
        className={`p-2 rounded-lg transition-colors ${
          currentView === 'grid' 
            ? 'bg-primary-100 text-primary-600' 
            : 'text-gray-400 hover:text-gray-600'
        }`}
        title="Grid view"
      >
        <Grid className="w-5 h-5" />
      </button>
      <button 
        onClick={() => handleViewChange('list')}
        className={`p-2 rounded-lg transition-colors ${
          currentView === 'list' 
            ? 'bg-primary-100 text-primary-600' 
            : 'text-gray-400 hover:text-gray-600'
        }`}
        title="List view"
      >
        <List className="w-5 h-5" />
      </button>
    </div>
  )
}
