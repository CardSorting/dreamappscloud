export default function LoadingSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="card p-4">
        <div className="flex items-start space-x-3">
          {/* App Icon Skeleton */}
          <div className="w-16 h-16 bg-gray-300 rounded-xl"></div>
          
          {/* App Info Skeleton */}
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2"></div>
            <div className="h-3 bg-gray-300 rounded w-1/4"></div>
            <div className="h-3 bg-gray-300 rounded w-full"></div>
            <div className="h-3 bg-gray-300 rounded w-2/3"></div>
          </div>
          
          {/* Button Skeleton */}
          <div className="w-16 h-8 bg-gray-300 rounded"></div>
        </div>
      </div>
    </div>
  )
}

export function CategorySkeleton() {
  return (
    <div className="animate-pulse">
      <div className="card p-6 text-center">
        <div className="w-12 h-12 bg-gray-300 rounded-full mx-auto mb-3"></div>
        <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mb-1"></div>
        <div className="h-3 bg-gray-300 rounded w-1/2 mx-auto"></div>
      </div>
    </div>
  )
}

export function HeroSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-gradient-to-br from-gray-200 to-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="h-12 bg-gray-300 rounded w-3/4"></div>
                <div className="h-8 bg-gray-300 rounded w-1/2"></div>
                <div className="h-6 bg-gray-300 rounded w-full"></div>
                <div className="h-6 bg-gray-300 rounded w-2/3"></div>
              </div>
              <div className="flex space-x-4">
                <div className="h-12 bg-gray-300 rounded w-32"></div>
                <div className="h-12 bg-gray-300 rounded w-24"></div>
              </div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8">
              <div className="w-24 h-24 bg-gray-300 rounded-2xl mx-auto mb-4"></div>
              <div className="h-6 bg-gray-300 rounded w-1/2 mx-auto mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-1/3 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3 mb-4"></div>
              <div className="h-10 bg-gray-300 rounded w-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AIModelCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
        {/* Image skeleton */}
        <div className="relative aspect-[4/3] bg-gray-300">
          <div className="absolute top-2 left-2 w-16 h-6 bg-gray-400 rounded-full"></div>
          <div className="absolute bottom-2 right-2 w-12 h-5 bg-gray-400 rounded"></div>
        </div>

        {/* Content skeleton */}
        <div className="p-3 flex flex-col flex-1">
          {/* Header */}
          <div className="flex items-start justify-between mb-1">
            <div className="flex-1 min-w-0">
              <div className="h-5 bg-gray-300 rounded w-3/4 mb-1"></div>
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
            </div>
            <div className="flex items-center ml-2">
              <div className="w-4 h-4 bg-gray-300 rounded"></div>
              <div className="w-6 h-4 bg-gray-300 rounded ml-1"></div>
            </div>
          </div>

          {/* Flexible content area */}
          <div className="flex-1 flex flex-col">
            {/* Description */}
            <div className="space-y-2 mb-2">
              <div className="h-4 bg-gray-300 rounded w-full"></div>
              <div className="h-4 bg-gray-300 rounded w-2/3"></div>
            </div>

            {/* Trigger Words skeleton */}
            <div className="mb-2">
              <div className="h-3 bg-gray-300 rounded w-20 mb-1"></div>
              <div className="flex flex-wrap gap-1">
                <div className="w-12 h-6 bg-gray-300 rounded"></div>
                <div className="w-16 h-6 bg-gray-300 rounded"></div>
                <div className="w-10 h-6 bg-gray-300 rounded"></div>
              </div>
            </div>

            {/* Tags skeleton */}
            <div className="mb-2">
              <div className="flex flex-wrap gap-1">
                <div className="w-14 h-6 bg-gray-300 rounded"></div>
                <div className="w-12 h-6 bg-gray-300 rounded"></div>
                <div className="w-18 h-6 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-sm mt-auto pt-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-3 bg-gray-300 rounded"></div>
              <div className="w-6 h-3 bg-gray-300 rounded"></div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-3 bg-gray-300 rounded"></div>
              <div className="w-8 h-3 bg-gray-300 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AIModelsPageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Filters skeleton */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search bar skeleton */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <div className="h-12 bg-gray-300 rounded-lg"></div>
            </div>
          </div>

          {/* Filter controls skeleton */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-10 w-32 bg-gray-300 rounded-lg"></div>
            <div className="h-10 w-32 bg-gray-300 rounded-lg"></div>
            <div className="h-10 w-10 bg-gray-300 rounded-lg"></div>
            <div className="h-10 w-10 bg-gray-300 rounded-lg"></div>
          </div>
        </div>
      </div>

      {/* Models grid skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <AIModelCardSkeleton key={i} />
        ))}
      </div>

      {/* Load more button skeleton */}
      <div className="text-center mt-8">
        <div className="h-12 w-48 bg-gray-300 rounded-lg mx-auto"></div>
      </div>
    </div>
  )
}
