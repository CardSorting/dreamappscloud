import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

// Backblaze B2 Configuration
const B2_ENDPOINT = process.env.B2_ENDPOINT 
const B2_REGION = process.env.B2_REGION
const B2_BUCKET = process.env.B2_BUCKET
const B2_KEY_ID = process.env.B2_KEY_ID
const B2_APP_KEY = process.env.B2_APP_KEY
const B2_PUBLIC_URL = process.env.B2_PUBLIC_URL

// Validate required environment variables
function validateB2Config() {
  const requiredVars = {
    B2_ENDPOINT,
    B2_REGION,
    B2_BUCKET,
    B2_KEY_ID,
    B2_APP_KEY,
    B2_PUBLIC_URL
  }

  const missingVars = Object.entries(requiredVars)
    .filter(([_, value]) => !value)
    .map(([key]) => key)

  if (missingVars.length > 0) {
    throw new Error(`Missing required B2 environment variables: ${missingVars.join(', ')}`)
  }
}

// Validate configuration on import
validateB2Config()

// Initialize S3 client for Backblaze B2
const b2Client = new S3Client({
  endpoint: B2_ENDPOINT!,
  region: B2_REGION!,
  credentials: {
    accessKeyId: B2_KEY_ID!,
    secretAccessKey: B2_APP_KEY!,
  },
  forcePathStyle: true, // Required for Backblaze B2
})

export interface B2UploadResult {
  success: boolean
  url?: string
  key?: string
  error?: string
}

export interface B2ImageResult {
  success: boolean
  url?: string
  buffer?: Buffer
  error?: string
}

/**
 * Upload a buffer to Backblaze B2
 */
export async function uploadToB2(
  buffer: Buffer,
  key: string,
  contentType: string = 'image/png'
): Promise<B2UploadResult> {
  try {
    const command = new PutObjectCommand({
      Bucket: B2_BUCKET!!,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000', // 1 year cache
    })

    await b2Client.send(command)
    
    // Return the public URL
    const publicUrl = `${B2_PUBLIC_URL!!}/${key}`
    
    console.log(`✅ Successfully uploaded to B2: ${publicUrl}`)
    
    return {
      success: true,
      url: publicUrl,
      key: key
    }
  } catch (error) {
    console.error('❌ Error uploading to B2:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Download a file from Backblaze B2
 */
export async function downloadFromB2(key: string): Promise<B2ImageResult> {
  try {
    const command = new GetObjectCommand({
      Bucket: B2_BUCKET!,
      Key: key,
    })

    const response = await b2Client.send(command)
    
    if (!response.Body) {
      throw new Error('No response body')
    }

    // Convert stream to buffer
    const chunks: Uint8Array[] = []
    const reader = response.Body.transformToWebStream().getReader()
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
    }
    
    const buffer = Buffer.concat(chunks)
    
    console.log(`✅ Successfully downloaded from B2: ${key}`)
    
    return {
      success: true,
      buffer: buffer,
      url: `${B2_PUBLIC_URL!}/${key}`
    }
  } catch (error) {
    console.error('❌ Error downloading from B2:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Delete a file from Backblaze B2
 */
export async function deleteFromB2(key: string): Promise<{ success: boolean; error?: string }> {
  try {
    const command = new DeleteObjectCommand({
      Bucket: B2_BUCKET!,
      Key: key,
    })

    await b2Client.send(command)
    
    console.log(`✅ Successfully deleted from B2: ${key}`)
    
    return { success: true }
  } catch (error) {
    console.error('❌ Error deleting from B2:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Check if a file exists in Backblaze B2
 */
export async function existsInB2(key: string): Promise<boolean> {
  try {
    const command = new HeadObjectCommand({
      Bucket: B2_BUCKET!,
      Key: key,
    })

    await b2Client.send(command)
    return true
  } catch (error) {
    // If the file doesn't exist, we'll get a 404 error
    return false
  }
}

/**
 * Generate a signed URL for private access (if needed)
 */
export async function generateSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
  try {
    const command = new GetObjectCommand({
      Bucket: B2_BUCKET!,
      Key: key,
    })

    const signedUrl = await getSignedUrl(b2Client, command, { expiresIn })
    return signedUrl
  } catch (error) {
    console.error('❌ Error generating signed URL:', error)
    throw error
  }
}

/**
 * Generate a unique key for an image
 */
export function generateImageKey(prompt: string, userId: string, timestamp?: number): string {
  const ts = timestamp || Date.now()
  const sanitizedPrompt = prompt.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50)
  return `generated-images/${userId}/${ts}_${sanitizedPrompt}.png`
}

/**
 * Get the public URL for a given key
 */
export function getPublicUrl(key: string): string {
  return `${B2_PUBLIC_URL!}/${key}`
}

export default {
  uploadToB2,
  downloadFromB2,
  deleteFromB2,
  existsInB2,
  generateSignedUrl,
  generateImageKey,
  getPublicUrl,
  client: b2Client
}
