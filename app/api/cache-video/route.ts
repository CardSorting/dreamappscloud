import { NextRequest, NextResponse } from 'next/server'
import { downloadAndCacheVideo, isVideoCached, getCachedVideoPath } from '@/lib/videoCache'

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    // Check if it's a video URL
    const isVideo = url.toLowerCase().includes('.mp4') || 
                   url.toLowerCase().includes('.webm') || 
                   url.toLowerCase().includes('.mov')

    if (!isVideo) {
      return NextResponse.json({ error: 'Not a video URL' }, { status: 400 })
    }

    // If already cached, return the cached path
    if (isVideoCached(url)) {
      return NextResponse.json({ 
        cached: true, 
        path: getCachedVideoPath(url) 
      })
    }

    // Download and cache the video
    const cachedPath = await downloadAndCacheVideo(url)
    
    return NextResponse.json({ 
      cached: false, 
      path: cachedPath 
    })
  } catch (error) {
    console.error('Error caching video:', error)
    return NextResponse.json(
      { error: 'Failed to cache video' }, 
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    // Check if video is cached and return the path
    if (isVideoCached(url)) {
      return NextResponse.json({ 
        cached: true, 
        path: getCachedVideoPath(url) 
      })
    }

    return NextResponse.json({ 
      cached: false, 
      path: null 
    })
  } catch (error) {
    console.error('Error checking video cache:', error)
    return NextResponse.json(
      { error: 'Failed to check video cache' }, 
      { status: 500 }
    )
  }
}
