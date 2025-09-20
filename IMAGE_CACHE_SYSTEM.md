# Image Cache System

This application now uses a local image caching system to avoid issues with external image URLs and improve performance.

## How it works

1. **Automatic Caching**: When images are requested, they are automatically downloaded and cached locally in `public/cached-images/`
2. **Smart Fallbacks**: If an image fails to load, a placeholder is shown
3. **Optimized Storage**: Images are stored with MD5 hash filenames to avoid duplicates
4. **Batch Processing**: Multiple images can be cached in a single API call

## Components

### Core Files
- `lib/imageCache.ts` - Core caching logic (server-side)
- `lib/useImageCache.ts` - React hook for client-side image caching
- `app/api/cache-image/route.ts` - API endpoint for caching images
- `components/CachedImage.tsx` - React components for displaying cached images

### Usage

#### Basic Usage
```tsx
import CachedImage from '@/components/CachedImage'

<CachedImage 
  src="https://example.com/image.jpg"
  alt="Description"
  width={200}
  height={200}
  fallback="/placeholder-icon.png"
/>
```

#### Simple Usage (for non-Next.js Image)
```tsx
import { SimpleCachedImage } from '@/components/CachedImage'

<SimpleCachedImage 
  src="https://example.com/image.jpg"
  alt="Description"
  className="w-16 h-16 object-cover"
/>
```

#### Using the Hook Directly
```tsx
import { useImageCache } from '@/lib/useImageCache'

function MyComponent() {
  const { imageSrc, isLoading, error } = useImageCache(originalUrl)
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error loading image</div>
  
  return <img src={imageSrc} alt="Cached image" />
}
```

## API Endpoints

### Cache Single Image
```
POST /api/cache-image
Content-Type: application/json

{
  "url": "https://example.com/image.jpg"
}
```

### Cache Multiple Images
```
POST /api/cache-image
Content-Type: application/json

{
  "urls": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ]
}
```

### Check Cache Status
```
GET /api/cache-image?url=https://example.com/image.jpg
```

## Scripts

### Pre-cache Images
To pre-cache all images from the database:

```bash
npx tsx scripts/pre-cache-images.ts
```

This script will:
1. Fetch all apps from the database
2. Extract all unique image URLs
3. Download and cache them locally
4. Provide a summary of success/failure rates

## Configuration

### Next.js Config
The `next.config.js` has been updated to:
- Remove remote image patterns (no longer needed)
- Enable SVG support for fallback images
- Increase cache TTL for local images

### Directory Structure
```
public/
  cached-images/     # Auto-created directory for cached images
    abc123.jpg       # Images stored with MD5 hash names
    def456.png
    ...
```

## Benefits

1. **Reliability**: No more broken images due to external URL issues
2. **Performance**: Images load faster from local storage
3. **Offline Support**: Cached images work even when external sources are down
4. **Bandwidth**: Reduces repeated downloads of the same images
5. **Security**: No need to whitelist external domains in Next.js config

## Migration

All existing components have been updated to use the new caching system:
- `AppCard.tsx`
- `SimpleAppCard.tsx`
- `AIModelCard.tsx`
- `HeroSection.tsx`
- `app/featured/page.tsx`

The migration is seamless - images will be cached automatically as users browse the application.

## Maintenance

### Cleanup Old Cache
To clean up old cached files (older than 7 days):

```typescript
import { cleanupOldImageCache } from '@/lib/imageCache'

// Clean up files older than 7 days
cleanupOldImageCache(7 * 24 * 60 * 60 * 1000)
```

### Monitor Cache Size
Check the `public/cached-images/` directory size periodically and clean up if needed.
