import { NextRequest, NextResponse } from 'next/server'
import { downloadAndCacheImage, isImageCached, getCachedImagePath, isValidImageUrl, batchDownloadImages } from '@/lib/imageCache'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { url, urls } = body

    // Handle batch processing
    if (urls && Array.isArray(urls)) {
      const results = await batchDownloadImages(urls)
      return NextResponse.json({ results })
    }

    // Handle single image
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    if (!isValidImageUrl(url)) {
      return NextResponse.json({ error: 'Not a valid image URL' }, { status: 400 })
    }

    // If already cached, return the cached path
    if (isImageCached(url)) {
      return NextResponse.json({ 
        cached: true, 
        path: getCachedImagePath(url) 
      })
    }

    // Download and cache the image
    const cachedPath = await downloadAndCacheImage(url)
    
    return NextResponse.json({ 
      cached: false, 
      path: cachedPath 
    })
  } catch (error) {
    console.error('Error caching image:', error)
    return NextResponse.json(
      { 
        error: 'Failed to cache image',
        details: error instanceof Error ? error.message : 'Unknown error'
      }, 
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
    if (!isValidImageUrl(url)) {
      return NextResponse.json({ error: 'Not a valid image URL' }, { status: 400 })
    }

    // Check if image is cached and return the path
    if (isImageCached(url)) {
      return NextResponse.json({ 
        cached: true, 
        path: getCachedImagePath(url) 
      })
    }

    return NextResponse.json({ 
      cached: false, 
      path: null 
    })
  } catch (error) {
    console.error('Error checking image cache:', error)
    return NextResponse.json(
      { error: 'Failed to check image cache' }, 
      { status: 500 }
    )
  }
}
