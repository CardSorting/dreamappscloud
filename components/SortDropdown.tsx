'use client'

import { useRouter, useSearchParams } from 'next/navigation'

interface SortDropdownProps {
  currentSort: string
}

export default function SortDropdown({ currentSort }: SortDropdownProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleSortChange = (sortBy: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sortBy', sortBy)
    // Reset to page 1 when sorting changes
    params.delete('page')
    router.push(`?${params.toString()}`)
  }

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-600">Sort by:</span>
      <select
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      >
        <option value="popularity">Most Popular</option>
        <option value="rating">Highest Rated</option>
        <option value="newest">Newest</option>
        <option value="name">Name A-Z</option>
      </select>
    </div>
  )
}
