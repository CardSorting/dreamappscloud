/**
 * Script to pre-cache all images from the database
 * This helps ensure images are available locally and reduces load times
 */

import { db } from '@/db'
import { aiModels } from '@/db/schema'
import { batchDownloadImages } from '@/lib/imageCache'
import { ensureArray } from '@/lib/jsonUtils'

async function preCacheImages() {
  console.log('Starting image pre-caching process...')
  
  try {
    // Get all AI models from database
    const allModels = await db.select().from(aiModels)
    console.log(`Found ${allModels.length} AI models in database`)

    // Collect all unique image URLs
    const imageUrls = new Set<string>()
    
    allModels.forEach(model => {
      const modelImages = ensureArray(model.images)
      modelImages.forEach(imageUrl => {
        if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim()) {
          imageUrls.add(imageUrl.trim())
        }
      })
    })

    const uniqueUrls = Array.from(imageUrls)
    console.log(`Found ${uniqueUrls.length} unique image URLs`)

    if (uniqueUrls.length === 0) {
      console.log('No images to cache')
      return
    }

    // Process images in batches to avoid overwhelming the server
    const batchSize = 10
    const batches = []
    
    for (let i = 0; i < uniqueUrls.length; i += batchSize) {
      batches.push(uniqueUrls.slice(i, i + batchSize))
    }

    console.log(`Processing ${batches.length} batches of ${batchSize} images each`)

    let successCount = 0
    let errorCount = 0

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i]
      if (!batch) continue
      console.log(`Processing batch ${i + 1}/${batches.length} (${batch.length} images)`)
      
      try {
        const results = await batchDownloadImages(batch)
        
        results.forEach(result => {
          if (result.path) {
            successCount++
            console.log(`✓ Cached: ${result.url}`)
          } else {
            errorCount++
            console.log(`✗ Failed: ${result.url} - ${result.error || 'Unknown error'}`)
          }
        })

        // Add a small delay between batches to be respectful
        if (i < batches.length - 1) {
          console.log('Waiting 2 seconds before next batch...')
          await new Promise(resolve => setTimeout(resolve, 2000))
        }
      } catch (error) {
        console.error(`Error processing batch ${i + 1}:`, error)
        errorCount += batch.length
      }
    }

    console.log('\n=== Pre-caching Summary ===')
    console.log(`Total images processed: ${uniqueUrls.length}`)
    console.log(`Successfully cached: ${successCount}`)
    console.log(`Failed to cache: ${errorCount}`)
    console.log('Pre-caching process completed!')

  } catch (error) {
    console.error('Error during pre-caching:', error)
    process.exit(1)
  }
}

// Run the script
if (require.main === module) {
  preCacheImages()
    .then(() => {
      process.exit(0)
    })
    .catch((error) => {
      console.error('Script failed:', error)
      process.exit(1)
    })
}

export { preCacheImages }
