import { db } from '../db/index'
import { aiModels } from '../db/schema'
import { eq, ilike } from 'drizzle-orm'

async function removeTextualInversionModels() {
  console.log('🧹 Starting TextualInversion cleanup...')

  try {
    // Find all models with TextualInversion type
    const textualInversionModels = await db.select()
      .from(aiModels)
      .where(ilike(aiModels.modelType, '%textualinversion%'))

    console.log(`📊 Found ${textualInversionModels.length} TextualInversion models to remove`)

    if (textualInversionModels.length > 0) {
      // Show which models will be removed
      console.log('🗑️  Models to be removed:')
      textualInversionModels.forEach((model, index) => {
        console.log(`   ${index + 1}. ${model.name} (${model.modelType}) - ID: ${model.id}`)
      })

      // Remove all TextualInversion models
      const deletedModels = await db.delete(aiModels)
        .where(ilike(aiModels.modelType, '%textualinversion%'))
        .returning()

      console.log(`✅ Successfully removed ${deletedModels.length} TextualInversion models`)
      
      // Show removed models
      deletedModels.forEach((model, index) => {
        console.log(`   ✅ Removed: ${model.name} (${model.modelType})`)
      })
    } else {
      console.log('✅ No TextualInversion models found in database')
    }

    // Also check for any models with case variations
    const caseVariations = await db.select()
      .from(aiModels)
      .where(ilike(aiModels.modelType, '%textual%'))

    if (caseVariations.length > 0) {
      console.log(`⚠️  Found ${caseVariations.length} models with 'textual' in type (case variations):`)
      caseVariations.forEach((model, index) => {
        console.log(`   ${index + 1}. ${model.name} (${model.modelType}) - ID: ${model.id}`)
      })

      // Remove case variations too
      const deletedVariations = await db.delete(aiModels)
        .where(ilike(aiModels.modelType, '%textual%'))
        .returning()

      console.log(`✅ Successfully removed ${deletedVariations.length} additional textual models`)
    }

    console.log('🎉 TextualInversion cleanup completed!')

  } catch (error) {
    console.error('❌ Error during cleanup:', error)
    throw error
  }
}

async function main() {
  try {
    await removeTextualInversionModels()
    process.exit(0)
  } catch (error) {
    console.error('💥 Cleanup failed:', error)
    process.exit(1)
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main()
}

export { removeTextualInversionModels }
