import Image from 'next/image'
import { ReactElement } from 'react'

// Helper function to check if icon is a URL
export const isIconUrl = (icon: string): boolean => {
  try {
    new URL(icon)
    return true
  } catch {
    return false
  }
}

// Component to render app icon with fallback
export const AppIcon = ({ 
  icon, 
  name, 
  size = 64, 
  className = "w-full h-full object-cover rounded-xl" 
}: { 
  icon: string
  name: string
  size?: number
  className?: string
}): ReactElement => {
  if (isIconUrl(icon)) {
    return (
      <Image
        src={icon}
        alt={`${name} icon`}
        width={size}
        height={size}
        className={className}
        onError={(e) => {
          // Fallback to default icon if image fails to load
          const target = e.target as HTMLImageElement
          target.style.display = 'none'
          const parent = target.parentElement
          if (parent) {
            parent.innerHTML = `<svg class="w-${size/8} h-${size/8} text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"></path></svg>`
          }
        }}
      />
    )
  }
  
  return <span className="text-2xl">{icon}</span>
}
