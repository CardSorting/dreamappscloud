import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Directory for generated images - now using output directory
const OUTPUT_IMAGES_DIR = path.join(
  process.cwd(),
  'public',
  'output',
  'images'
);

// Ensure output images directory exists
if (!fs.existsSync(OUTPUT_IMAGES_DIR)) {
  fs.mkdirSync(OUTPUT_IMAGES_DIR, { recursive: true });
}

// Generate a unique filename for a generated image
function generateImageFilename(prompt: string, userId: string): string {
  const timestamp = Date.now();
  const hash = crypto
    .createHash('md5')
    .update(`${userId}-${prompt}-${timestamp}`)
    .digest('hex')
    .substring(0, 8);
  return `generated_${timestamp}_${hash}.png`;
}

// Generate a unique key for an image (for consistency with previous API)
export function generateImageKey(
  prompt: string,
  userId: string,
  timestamp?: number
): string {
  const ts = timestamp ?? Date.now();
  const sanitizedPrompt = prompt.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
  return `generated-images/${userId}/${ts}_${sanitizedPrompt}.png`;
}

// Save image from URL to local storage
export async function saveGeneratedImage(
  imageUrl: string,
  prompt: string,
  userId: string
): Promise<{ imagePath: string; filename: string }> {
  try {
    // Download the image
    console.log(`Downloading image from: ${imageUrl}`);
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; DreamApps/1.0)',
        Accept: 'image/*,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(30000), // 30 seconds timeout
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

    const buffer = Buffer.from(await response.arrayBuffer());

    // Save to local output directory
    const filename = generateImageFilename(prompt, userId);
    const filepath = path.join(OUTPUT_IMAGES_DIR, filename);
    const publicPath = `/output/images/${filename}`;

    fs.writeFileSync(filepath, buffer);

    console.log(`Image saved locally successfully: ${filename}`);

    return {
      imagePath: publicPath,
      filename: filename,
    };
  } catch (error) {
    console.error(`Error saving generated image:`, error);
    throw error;
  }
}

// Save image from base64 data to local storage
export async function saveGeneratedImageFromBase64(
  base64Data: string,
  prompt: string,
  userId: string
): Promise<{ imagePath: string; filename: string }> {
  try {
    // Remove data URL prefix if present
    const base64Image = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
    const buffer = Buffer.from(base64Image, 'base64');

    // Save to local output directory
    const filename = generateImageFilename(prompt, userId);
    const filepath = path.join(OUTPUT_IMAGES_DIR, filename);
    const publicPath = `/output/images/${filename}`;

    fs.writeFileSync(filepath, buffer);

    console.log(`Image saved locally from base64 successfully: ${filename}`);

    return {
      imagePath: publicPath,
      filename: filename,
    };
  } catch (error) {
    console.error(`Error saving generated image from base64:`, error);
    throw error;
  }
}

// Delete a generated image file from local storage
export async function deleteGeneratedImage(filename: string): Promise<boolean> {
  try {
    const filepath = path.join(OUTPUT_IMAGES_DIR, filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      console.log(`Image deleted locally successfully: ${filename}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error deleting generated image:`, error);
    return false;
  }
}

// Check if image file exists in local storage
export async function imageFileExists(filename: string): Promise<boolean> {
  const filepath = path.join(OUTPUT_IMAGES_DIR, filename);
  return fs.existsSync(filepath);
}

// Get full file path for a generated image
export function getImageFilePath(filename: string): string {
  return path.join(OUTPUT_IMAGES_DIR, filename);
}

// Get image URL for a generated image
export function getImageUrl(filename: string): string {
  return `/output/images/${filename}`;
}

// Get public URL for a given key (for compatibility)
export function getPublicUrl(key: string): string {
  // Extract filename from key if it contains path structure
  const filename = key.includes('/') ? path.basename(key) : key;
  return `/output/images/${filename}`;
}

// Clean up old generated image files
export function cleanupOldGeneratedImages(
  maxAgeMs: number = 30 * 24 * 60 * 60 * 1000
): void {
  try {
    const files = fs.readdirSync(OUTPUT_IMAGES_DIR);
    const now = Date.now();

    files.forEach(file => {
      const filepath = path.join(OUTPUT_IMAGES_DIR, file);
      const stats = fs.statSync(filepath);

      if (now - stats.mtime.getTime() > maxAgeMs) {
        fs.unlinkSync(filepath);
        console.log(`Cleaned up old generated image: ${file}`);
      }
    });
  } catch (error) {
    console.error('Error cleaning up old generated images:', error);
  }
}

// Directory for model images
const MODEL_IMAGES_DIR = path.join(process.cwd(), 'public', 'model-images');

// Ensure model images directory exists
if (!fs.existsSync(MODEL_IMAGES_DIR)) {
  fs.mkdirSync(MODEL_IMAGES_DIR, { recursive: true });
}

// Generate a unique filename for a model image
function generateModelImageFilename(
  originalName: string,
  userId: string
): string {
  const timestamp = Date.now();
  const hash = crypto
    .createHash('md5')
    .update(`${userId}-${originalName}-${timestamp}`)
    .digest('hex')
    .substring(0, 8);
  const extension = path.extname(originalName) || '.jpg';
  return `model_${timestamp}_${hash}${extension}`;
}

// Save uploaded model image to local storage
export async function saveModelImage(
  buffer: Buffer,
  originalName: string,
  userId: string
): Promise<{ imagePath: string; filename: string }> {
  try {
    const filename = generateModelImageFilename(originalName, userId);
    const filepath = path.join(MODEL_IMAGES_DIR, filename);
    const publicPath = `/model-images/${filename}`;

    fs.writeFileSync(filepath, buffer);

    console.log(`Model image saved successfully: ${filename}`);

    return {
      imagePath: publicPath,
      filename: filename,
    };
  } catch (error) {
    console.error(`Error saving model image:`, error);
    throw error;
  }
}

// Delete a model image file from local storage
export async function deleteModelImage(filename: string): Promise<boolean> {
  try {
    const filepath = path.join(MODEL_IMAGES_DIR, filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
      console.log(`Model image deleted successfully: ${filename}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error deleting model image:`, error);
    return false;
  }
}

// Get image stats
export function getImageStats(): { totalImages: number; totalSize: number } {
  try {
    const files = fs.readdirSync(OUTPUT_IMAGES_DIR);
    let totalSize = 0;

    files.forEach(file => {
      const filepath = path.join(OUTPUT_IMAGES_DIR, file);
      const stats = fs.statSync(filepath);
      totalSize += stats.size;
    });

    return {
      totalImages: files.length,
      totalSize,
    };
  } catch (error) {
    console.error('Error getting image stats:', error);
    return { totalImages: 0, totalSize: 0 };
  }
}

// Get model image stats
export function getModelImageStats(): {
  totalImages: number;
  totalSize: number;
} {
  try {
    if (!fs.existsSync(MODEL_IMAGES_DIR)) {
      return { totalImages: 0, totalSize: 0 };
    }

    const files = fs.readdirSync(MODEL_IMAGES_DIR);
    let totalSize = 0;

    files.forEach(file => {
      const filepath = path.join(MODEL_IMAGES_DIR, file);
      const stats = fs.statSync(filepath);
      totalSize += stats.size;
    });

    return {
      totalImages: files.length,
      totalSize,
    };
  } catch (error) {
    console.error('Error getting model image stats:', error);
    return { totalImages: 0, totalSize: 0 };
  }
}
