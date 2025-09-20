#!/usr/bin/env tsx

/**
 * TypeScript script to remove Controlnet, Hypernetwork, AestheticGradient, and Poses models from the database
 * Run with: npx tsx scripts/cleanup-additional-model-types.ts
 */

import { db } from '../db'
import { aiModels } from '../db/schema'
import { inArray } from 'drizzle-orm'

const MODEL_TYPES_TO_REMOVE = ['Controlnet', 'Hypernetwork', 'AestheticGradient', 'Poses']

async function removeAdditionalModelTypes() {
  console.log('🗑️  Starting removal of additional model types...')
  console.log(`📋 Model types to remove: ${MODEL_TYPES_TO_REMOVE.join(', ')}`)
  
  try {
    // Find all models of these types
    console.log('🔍 Searching for models to remove...')
    const modelsToRemove = await db
      .select()
      .from(aiModels)
      .where(inArray(aiModels.modelType, MODEL_TYPES_TO_REMOVE))

    console.log(`📊 Found ${modelsToRemove.length} models to remove`)

    if (modelsToRemove.length === 0) {
      console.log('✅ No additional model types found. Database is already clean.')
      return
    }

    // Group by model type for better reporting
    const modelsByType = modelsToRemove.reduce((acc, model) => {
      const modelType = model.modelType || 'Unknown'
      if (!acc[modelType]) acc[modelType] = []
      acc[modelType].push(model)
      return acc
    }, {} as Record<string, typeof modelsToRemove>)

    // Log the models that will be removed by type
    console.log('🔍 Models to be removed by type:')
    Object.entries(modelsByType).forEach(([type, models]) => {
      console.log(`\n   ${type} (${models.length} models):`)
      models.slice(0, 5).forEach(model => {
        console.log(`     - ${model.name} (ID: ${model.id}, Creator: ${model.creator})`)
      })
      if (models.length > 5) {
        console.log(`     ... and ${models.length - 5} more`)
      }
    })

    // Confirm before deletion
    console.log('\n⚠️  This will permanently delete these models from the database.')
    console.log('📝 Proceeding with deletion...')

    // Remove all models of these types
    const result = await db
      .delete(aiModels)
      .where(inArray(aiModels.modelType, MODEL_TYPES_TO_REMOVE))

    console.log(`✅ Successfully removed ${modelsToRemove.length} models from the database`)
    
    // Show detailed removal summary
    console.log('\n📊 Removal Summary:')
    Object.entries(modelsByType).forEach(([type, models]) => {
      console.log(`   - ${type}: ${models.length} models removed`)
    })
    
    // Show remaining model types
    console.log('\n📈 Remaining model types in database:')
    const remainingModels = await db.select().from(aiModels)
    
    const typeCounts = remainingModels.reduce((acc, model) => {
      acc[model.modelType] = (acc[model.modelType] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    Object.entries(typeCounts).forEach(([type, count]) => {
      console.log(`   - ${type}: ${count} models`)
    })
    
    console.log(`\n📊 Total remaining models: ${remainingModels.length}`)
    
  } catch (error) {
    console.error('❌ Error removing additional model types:', error)
    throw error
  }
}

// Run the script
async function main() {
  try {
    await removeAdditionalModelTypes()
    console.log('\n🎉 Cleanup completed successfully!')
    console.log('✅ Platform now only supports: Checkpoint and LORA models')
    process.exit(0)
  } catch (error) {
    console.error('\n❌ Cleanup failed:', error)
    process.exit(1)
  }
}

main()
