'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import CachedImage from './CachedImage'
import VideoPlayer from './VideoPlayer'

const isVideoUrl = (url?: string) => {
  if (!url || !url.trim()) {
    return false
  }

  const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv']
  const lowercaseUrl = url.toLowerCase()
  
  return videoExtensions.some(ext => lowercaseUrl.includes(ext)) || 
         (url.includes('civitai.com') && url.includes('.mp4'))
}

interface AppBackgroundSliderProps {
  screenshots: string[]
  appName: string
}

export default function AppBackgroundSlider({ screenshots, appName }: AppBackgroundSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (screenshots.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % screenshots.length)
    }, 4000) // Change every 4 seconds

    return () => clearInterval(interval)
  }, [screenshots.length])

  if (screenshots.length === 0) return null

  return (
    <div className="relative w-full h-96 lg:h-[500px] overflow-hidden rounded-2xl">
      {/* Background Screenshots */}
      <div className="absolute inset-0">
        {screenshots.map((screenshot, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {isVideoUrl(screenshot) ? (
              <VideoPlayer
                src={screenshot}
                alt={`${appName} screenshot ${index + 1}`}
                className="w-full h-full object-cover"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <CachedImage
                src={screenshot}
                alt={`${appName} screenshot ${index + 1}`}
                fill
                className="object-cover"
                priority={index === 0}
              />
            )}
          </div>
        ))}
      </div>

      {/* Gradient Overlay for Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

      {/* Screenshot Indicators */}
      {screenshots.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
          {screenshots.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'bg-white scale-125'
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {screenshots.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/20">
          <div 
            className="h-full bg-white transition-all duration-100 ease-linear"
            style={{
              width: `${((currentIndex + 1) / screenshots.length) * 100}%`
            }}
          />
        </div>
      )}
    </div>
  )
}
