import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

// Cache directory for videos
const CACHE_DIR = path.join(process.cwd(), 'public', 'cached-videos')

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true })
}

// Generate a unique filename based on URL
function generateCacheFilename(url: string): string {
  const hash = crypto.createHash('md5').update(url).digest('hex')
  const extension = path.extname(new URL(url).pathname) || '.mp4'
  return `${hash}${extension}`
}

// Check if video is already cached
export function isVideoCached(url: string): boolean {
  const filename = generateCacheFilename(url)
  const filepath = path.join(CACHE_DIR, filename)
  return fs.existsSync(filepath)
}

// Get cached video path (relative to public directory)
export function getCachedVideoPath(url: string): string {
  const filename = generateCacheFilename(url)
  return `/cached-videos/${filename}`
}

// Download and cache video
export async function downloadAndCacheVideo(url: string): Promise<string> {
  const filename = generateCacheFilename(url)
  const filepath = path.join(CACHE_DIR, filename)

  // If already cached, return the path
  if (fs.existsSync(filepath)) {
    return getCachedVideoPath(url)
  }

  try {
    console.log(`Downloading video: ${url}`)
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DreamApps/1.0)'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to download video: ${response.status} ${response.statusText}`)
    }

    const buffer = await response.arrayBuffer()
    fs.writeFileSync(filepath, Buffer.from(buffer))
    
    console.log(`Video cached successfully: ${filename}`)
    return getCachedVideoPath(url)
  } catch (error) {
    console.error(`Error downloading video ${url}:`, error)
    throw error
  }
}

// Get video path (cached or download if needed)
export async function getVideoPath(url: string): Promise<string> {
  if (isVideoCached(url)) {
    return getCachedVideoPath(url)
  }
  
  return await downloadAndCacheVideo(url)
}

// Clean up old cached files (optional utility)
export function cleanupOldCache(maxAgeMs: number = 7 * 24 * 60 * 60 * 1000): void {
  try {
    const files = fs.readdirSync(CACHE_DIR)
    const now = Date.now()

    files.forEach(file => {
      const filepath = path.join(CACHE_DIR, file)
      const stats = fs.statSync(filepath)
      
      if (now - stats.mtime.getTime() > maxAgeMs) {
        fs.unlinkSync(filepath)
        console.log(`Cleaned up old cached video: ${file}`)
      }
    })
  } catch (error) {
    console.error('Error cleaning up cache:', error)
  }
}
