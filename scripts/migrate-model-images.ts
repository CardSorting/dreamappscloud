import { db } from '../db'
import { aiModels } from '../db/schema'
import { parseModelImages, serializeModelImages } from '../lib/types'
import { eq } from 'drizzle-orm'

/**
 * Migration script to convert existing model images from flat arrays to structured format
 * This script will:
 * 1. Read all existing models
 * 2. Convert their images from flat arrays to structured format
 * 3. Update the database with the new format
 */

async function migrateModelImages() {
  console.log('🔄 Starting model images migration...')
  
  try {
    // Get all models from the database
    const models = await db.select().from(aiModels)
    console.log(`📊 Found ${models.length} models to migrate`)
    
    let migratedCount = 0
    let skippedCount = 0
    
    for (const model of models) {
      try {
        // Parse the current images (could be string or already parsed)
        let currentImages: any
        if (typeof model.images === 'string') {
          currentImages = JSON.parse(model.images)
        } else {
          currentImages = model.images
        }
        
        // Check if it's already in the new format
        if (currentImages && typeof currentImages === 'object' && 
            (currentImages.header || currentImages.carousel || currentImages.gallery)) {
          console.log(`⏭️  Model "${model.name}" already has structured images, skipping`)
          skippedCount++
          continue
        }
        
        // Convert to new structured format
        const structuredImages = parseModelImages(currentImages)
        
        // Serialize for database storage
        const serializedImages = serializeModelImages(structuredImages)
        
        // Update the model in the database
        await db
          .update(aiModels)
          .set({ 
            images: serializedImages,
            updatedAt: new Date()
          })
          .where(eq(aiModels.id, model.id))
        
        console.log(`✅ Migrated model "${model.name}" - ${getTotalImageCount(structuredImages)} images`)
        migratedCount++
        
      } catch (error) {
        console.error(`❌ Error migrating model "${model.name}":`, error)
      }
    }
    
    console.log(`\n🎉 Migration completed!`)
    console.log(`✅ Migrated: ${migratedCount} models`)
    console.log(`⏭️  Skipped: ${skippedCount} models`)
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

// Helper function to count total images
function getTotalImageCount(images: any): number {
  if (Array.isArray(images)) {
    return images.length
  }
  if (images && typeof images === 'object') {
    return (images.header?.length || 0) + 
           (images.carousel?.length || 0) + 
           (images.gallery?.length || 0)
  }
  return 0
}

// Run the migration
migrateModelImages()
  .then(() => {
    console.log('Migration script completed successfully')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Migration script failed:', error)
    process.exit(1)
  })

export { migrateModelImages }
