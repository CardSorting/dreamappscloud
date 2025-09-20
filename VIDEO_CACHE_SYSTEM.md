# Video Cache System

## Overview
This system automatically downloads and caches video files from external sources (like CivitAI) to prevent repeated API calls and improve performance.

## How it works

1. **Video Detection**: The system detects video URLs (`.mp4`, `.webm`, `.mov`) in image arrays
2. **Automatic Caching**: When a video is first accessed, it's downloaded and stored in `public/cached-videos/`
3. **Local Serving**: Subsequent requests serve the cached video from the local filesystem
4. **Smart Fallbacks**: If video caching fails, the system gracefully falls back to the original URL

## Components

### VideoPlayer Component
- Handles video playback with caching
- Shows loading states during download
- Includes custom controls overlay
- Supports all standard video attributes

### Video Cache API
- `/api/cache-video` - Handles video downloading and caching
- Generates unique filenames using MD5 hashes
- Manages cache directory creation

### useVideoCache Hook
- Client-side hook for managing video caching state
- Handles loading states and error handling
- Automatically checks cache before downloading

## File Structure
```
lib/
  videoCache.ts         # Server-side caching utilities
  useVideoCache.ts      # Client-side caching hook
components/
  VideoPlayer.tsx       # Video player component with caching
app/api/cache-video/
  route.ts             # API endpoint for video caching
public/cached-videos/  # Directory for cached video files
```

## Usage

The system is automatically used in these components:
- `AIModelCard` - Model preview videos
- `AppBackgroundSlider` - Background video slides  
- `ScreenshotCarousel` - Video screenshots
- App detail pages - All video content

## Benefits

1. **Performance**: Videos load faster after first view
2. **Reliability**: Reduces dependency on external CDN availability
3. **Bandwidth**: Saves bandwidth for repeated views
4. **User Experience**: Smoother video playback and transitions

## Cache Management

Videos are cached indefinitely by default. You can clean up old cache files using:
```typescript
import { cleanupOldCache } from '@/lib/videoCache'
cleanupOldCache(7 * 24 * 60 * 60 * 1000) // Clean files older than 7 days
```
