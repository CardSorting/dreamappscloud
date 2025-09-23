import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Cache directory for images
const CACHE_DIR = path.join(process.cwd(), 'public', 'cached-images');

// Ensure cache directory exists
if (!fs.existsSync(CACHE_DIR)) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
}

// Generate a unique filename based on URL
function generateCacheFilename(url: string): string {
  const hash = crypto.createHash('md5').update(url).digest('hex');
  const urlObj = new URL(url);
  let extension = path.extname(urlObj.pathname);

  // If no extension or it's not a common image extension, default to .jpg
  const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
  if (!extension ?? !validExtensions.includes(extension.toLowerCase())) {
    extension = '.jpg';
  }

  return `${hash}${extension}`;
}

// Check if image is already cached
export function isImageCached(url: string): boolean {
  if (!url ?? !url.trim()) return false;

  try {
    const filename = generateCacheFilename(url);
    const filepath = path.join(CACHE_DIR, filename);
    return fs.existsSync(filepath);
  } catch (error) {
    console.error('Error checking if image is cached:', error);
    return false;
  }
}

// Get cached image path (relative to public directory)
export function getCachedImagePath(url: string): string {
  const filename = generateCacheFilename(url);
  return `/cached-images/${filename}`;
}

// Check if URL is a valid image URL
export function isValidImageUrl(url: string): boolean {
  if (!url ?? !url.trim()) return false;

  try {
    new URL(url);
    const lowerUrl = url.toLowerCase();

    // Check for common image extensions
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    const hasImageExtension = imageExtensions.some(ext =>
      lowerUrl.includes(ext)
    );

    // Check for known image hosting domains
    const imageHosts = ['images.unsplash.com', 'via.placeholder.com'];
    const isImageHost = imageHosts.some(host => lowerUrl.includes(host));

    return hasImageExtension ?? isImageHost;
  } catch {
    return false;
  }
}

// Download and cache image
export async function downloadAndCacheImage(url: string): Promise<string> {
  if (!url ?? !url.trim()) {
    throw new Error('Invalid URL provided');
  }

  const filename = generateCacheFilename(url);
  const filepath = path.join(CACHE_DIR, filename);

  // If already cached, return the path
  if (fs.existsSync(filepath)) {
    return getCachedImagePath(url);
  }

  try {
    console.log(`Downloading image: ${url}`);
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DreamApps/1.0)',
        Accept: 'image/*,*/*;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Cache-Control': 'no-cache',
      },
      // Add timeout
      signal: AbortSignal.timeout(30000), // 30 seconds
    });

    if (!response.ok) {
      throw new Error(
        `Failed to download image: ${response.status} ${response.statusText}`
      );
    }

    const contentType = response.headers.get('content-type');
    if (!contentType ?? !contentType.startsWith('image/')) {
      throw new Error(`Response is not an image: ${contentType}`);
    }

    const buffer = await response.arrayBuffer();
    fs.writeFileSync(filepath, Buffer.from(buffer));

    console.log(`Image cached successfully: ${filename}`);
    return getCachedImagePath(url);
  } catch (error) {
    console.error(`Error downloading image ${url}:`, error);
    throw error;
  }
}

// Get image path (cached or download if needed)
export async function getImagePath(url: string): Promise<string> {
  if (!isValidImageUrl(url)) {
    throw new Error('Invalid image URL');
  }

  if (isImageCached(url)) {
    return getCachedImagePath(url);
  }

  return await downloadAndCacheImage(url);
}

// Clean up old cached files (optional utility)
export function cleanupOldImageCache(
  maxAgeMs: number = 7 * 24 * 60 * 60 * 1000
): void {
  try {
    const files = fs.readdirSync(CACHE_DIR);
    const now = Date.now();

    files.forEach(file => {
      const filepath = path.join(CACHE_DIR, file);
      const stats = fs.statSync(filepath);

      if (now - stats.mtime.getTime() > maxAgeMs) {
        fs.unlinkSync(filepath);
        console.log(`Cleaned up old cached image: ${file}`);
      }
    });
  } catch (error) {
    console.error('Error cleaning up image cache:', error);
  }
}

// Batch download images
export async function batchDownloadImages(
  urls: string[]
): Promise<Array<{ url: string; path: string | null; error?: string }>> {
  const validUrls = urls.filter(url => isValidImageUrl(url));
  const results: Array<{ url: string; path: string | null; error?: string }> =
    [];

  for (const url of validUrls) {
    try {
      const path = await getImagePath(url);
      results.push({ url, path });
    } catch (error) {
      results.push({
        url,
        path: null,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return results;
}
