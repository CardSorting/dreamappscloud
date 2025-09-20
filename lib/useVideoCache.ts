'use client'

import { useState, useEffect } from 'react'

interface VideoCacheResult {
  videoSrc: string | null
  isLoading: boolean
  error: string | null
}

export function useVideoCache(originalUrl: string | undefined): VideoCacheResult {
  const [videoSrc, setVideoSrc] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!originalUrl) {
      setVideoSrc(null)
      setIsLoading(false)
      setError(null)
      return
    }

    // Check if it's a video URL
    const isVideo = originalUrl.toLowerCase().includes('.mp4') || 
                   originalUrl.toLowerCase().includes('.webm') || 
                   originalUrl.toLowerCase().includes('.mov')

    if (!isVideo) {
      setVideoSrc(originalUrl)
      setIsLoading(false)
      setError(null)
      return
    }

    const cacheVideo = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // First check if video is already cached
        const checkResponse = await fetch(`/api/cache-video?url=${encodeURIComponent(originalUrl)}`)
        const checkData = await checkResponse.json()

        if (checkData.cached && checkData.path) {
          setVideoSrc(checkData.path)
          setIsLoading(false)
          return
        }

        // If not cached, download it
        const downloadResponse = await fetch('/api/cache-video', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ url: originalUrl }),
        })

        const downloadData = await downloadResponse.json()

        if (downloadData.path) {
          setVideoSrc(downloadData.path)
        } else {
          throw new Error('Failed to get cached video path')
        }
      } catch (err) {
        console.error('Error caching video:', err)
        setError(err instanceof Error ? err.message : 'Unknown error')
        // Fallback to original URL
        setVideoSrc(originalUrl)
      } finally {
        setIsLoading(false)
      }
    }

    cacheVideo()
  }, [originalUrl])

  return { videoSrc, isLoading, error }
}
