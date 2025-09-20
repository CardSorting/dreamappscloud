import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { uploadToB2, downloadFromB2, deleteFromB2, existsInB2, generateImageKey, getPublicUrl } from './backblazeB2'

// Directory for generated images (fallback for local storage)
const GENERATED_IMAGES_DIR = path.join(process.cwd(), 'public', 'generated-images')

// Ensure generated images directory exists
if (!fs.existsSync(GENERATED_IMAGES_DIR)) {
  fs.mkdirSync(GENERATED_IMAGES_DIR, { recursive: true })
}

// Use Backblaze B2 for storage by default
const USE_B2_STORAGE = process.env.USE_B2_STORAGE !== 'false'

// Generate a unique filename for a generated image
function generateImageFilename(prompt: string, userId: string): string {
  const timestamp = Date.now()
  const hash = crypto.createHash('md5').update(`${userId}-${prompt}-${timestamp}`).digest('hex').substring(0, 8)
  return `generated_${timestamp}_${hash}.png`
}

// Save image from URL to storage (B2 or local)
export async function saveGeneratedImage(imageUrl: string, prompt: string, userId: string): Promise<{ imagePath: string; filename: string }> {
  try {
    // Download the image
    console.log(`Downloading image from: ${imageUrl}`)
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DreamApps/1.0)',
        'Accept': 'image/*,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(30000) // 30 seconds timeout
    })

    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.status} ${response.statusText}`)
    }

    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.startsWith('image/')) {
      throw new Error(`Response is not an image: ${contentType}`)
    }

    const buffer = Buffer.from(await response.arrayBuffer())
    
    if (USE_B2_STORAGE) {
      // Upload to Backblaze B2
      const key = generateImageKey(prompt, userId)
      const uploadResult = await uploadToB2(buffer, key, contentType)
      
      if (!uploadResult.success) {
        throw new Error(`Failed to upload to B2: ${uploadResult.error}`)
      }
      
      console.log(`Image uploaded to B2 successfully: ${key}`)
      
      return {
        imagePath: uploadResult.url!,
        filename: key
      }
    } else {
      // Fallback to local storage
      const filename = generateImageFilename(prompt, userId)
      const filepath = path.join(GENERATED_IMAGES_DIR, filename)
      const publicPath = `/generated-images/${filename}`

      fs.writeFileSync(filepath, buffer)
      
      console.log(`Image saved locally successfully: ${filename}`)
      
      return {
        imagePath: publicPath,
        filename: filename
      }
    }
  } catch (error) {
    console.error(`Error saving generated image:`, error)
    throw error
  }
}

// Save image from base64 data to storage (B2 or local)
export async function saveGeneratedImageFromBase64(base64Data: string, prompt: string, userId: string): Promise<{ imagePath: string; filename: string }> {
  try {
    // Remove data URL prefix if present
    const base64Image = base64Data.replace(/^data:image\/[a-z]+;base64,/, '')
    const buffer = Buffer.from(base64Image, 'base64')
    
    if (USE_B2_STORAGE) {
      // Upload to Backblaze B2
      const key = generateImageKey(prompt, userId)
      const uploadResult = await uploadToB2(buffer, key, 'image/png')
      
      if (!uploadResult.success) {
        throw new Error(`Failed to upload to B2: ${uploadResult.error}`)
      }
      
      console.log(`Image uploaded to B2 from base64 successfully: ${key}`)
      
      return {
        imagePath: uploadResult.url!,
        filename: key
      }
    } else {
      // Fallback to local storage
      const filename = generateImageFilename(prompt, userId)
      const filepath = path.join(GENERATED_IMAGES_DIR, filename)
      const publicPath = `/generated-images/${filename}`

      fs.writeFileSync(filepath, buffer)
      
      console.log(`Image saved locally from base64 successfully: ${filename}`)
      
      return {
        imagePath: publicPath,
        filename: filename
      }
    }
  } catch (error) {
    console.error(`Error saving generated image from base64:`, error)
    throw error
  }
}

// Delete a generated image file from storage (B2 or local)
export async function deleteGeneratedImage(filename: string): Promise<boolean> {
  try {
    if (USE_B2_STORAGE) {
      // Delete from Backblaze B2
      const result = await deleteFromB2(filename)
      if (result.success) {
        console.log(`Image deleted from B2 successfully: ${filename}`)
        return true
      } else {
        console.error(`Failed to delete from B2: ${result.error}`)
        return false
      }
    } else {
      // Fallback to local deletion
      const filepath = path.join(GENERATED_IMAGES_DIR, filename)
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath)
        console.log(`Image deleted locally successfully: ${filename}`)
        return true
      }
      return false
    }
  } catch (error) {
    console.error(`Error deleting generated image:`, error)
    return false
  }
}

// Check if image file exists in storage (B2 or local)
export async function imageFileExists(filename: string): Promise<boolean> {
  if (USE_B2_STORAGE) {
    return await existsInB2(filename)
  } else {
    const filepath = path.join(GENERATED_IMAGES_DIR, filename)
    return fs.existsSync(filepath)
  }
}

// Get full file path for a generated image (local only)
export function getImageFilePath(filename: string): string {
  return path.join(GENERATED_IMAGES_DIR, filename)
}

// Get image URL for a generated image (B2 or local)
export function getImageUrl(filename: string): string {
  if (USE_B2_STORAGE) {
    return getPublicUrl(filename)
  } else {
    return `/generated-images/${filename}`
  }
}

// Clean up old generated image files (local only - B2 cleanup would need separate implementation)
export function cleanupOldGeneratedImages(maxAgeMs: number = 30 * 24 * 60 * 60 * 1000): void {
  if (!USE_B2_STORAGE) {
    try {
      const files = fs.readdirSync(GENERATED_IMAGES_DIR)
      const now = Date.now()

      files.forEach(file => {
        const filepath = path.join(GENERATED_IMAGES_DIR, file)
        const stats = fs.statSync(filepath)
        
        if (now - stats.mtime.getTime() > maxAgeMs) {
          fs.unlinkSync(filepath)
          console.log(`Cleaned up old generated image: ${file}`)
        }
      })
    } catch (error) {
      console.error('Error cleaning up old generated images:', error)
    }
  } else {
    console.log('B2 storage cleanup not implemented - use B2 console for cleanup')
  }
}

// Get image stats (local only - B2 stats would need separate implementation)
export function getImageStats(): { totalImages: number; totalSize: number } {
  if (!USE_B2_STORAGE) {
    try {
      const files = fs.readdirSync(GENERATED_IMAGES_DIR)
      let totalSize = 0
      
      files.forEach(file => {
        const filepath = path.join(GENERATED_IMAGES_DIR, file)
        const stats = fs.statSync(filepath)
        totalSize += stats.size
      })

      return {
        totalImages: files.length,
        totalSize
      }
    } catch (error) {
      console.error('Error getting image stats:', error)
      return { totalImages: 0, totalSize: 0 }
    }
  } else {
    console.log('B2 storage stats not implemented - use B2 console for stats')
    return { 
      totalImages: 0, 
      totalSize: 0
    }
  }
}
