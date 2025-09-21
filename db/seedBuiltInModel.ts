import { db } from './index'
import { aiModels, categories } from './schema'
import { eq } from 'drizzle-orm'

// AI model categories for the app store
const AI_CATEGORIES = [
  {
    id: 'ai-models',
    name: 'AI Models',
    icon: '🤖',
    appCount: 0,
    featuredApps: []
  },
  {
    id: 'image-generation',
    name: 'Image Generation',
    icon: '🎨',
    appCount: 0,
    featuredApps: []
  }
]

// Built-in model data based on dreamfast
const BUILT_IN_MODEL = {
  id: 'galmix-sd15',
  name: 'GalMix SD1.5',
  creator: 'DreamFast',
  category: 'AI Models',
  modelType: 'Checkpoint',
  baseModel: 'Stable Diffusion 1.5',
  description: 'High-quality Stable Diffusion 1.5 model optimized for fast streaming and generation',
  longDescription: `GalMix SD1.5 is a high-performance Stable Diffusion 1.5 model optimized for fast streaming and generation. 

Features:
• Optimized streaming pipeline with 88.8% loading improvement
• 2.695s loading time with 95% quality preservation  
• 581MB memory usage (31.2% reduction from baseline)
• Built-in model with no external dependencies
• Full compatibility with SD1.5 ecosystem

This model is specifically optimized for the DreamFast streaming pipeline, providing excellent image generation quality with minimal loading times and memory usage.`,
  version: '1.0',
  size: '4.27 GB',
  modelPath: '/Users/bozoegg/Desktop/dreamfast/model/galmix.safetensors',
  trainedWords: JSON.stringify(['masterpiece', 'best quality', 'high resolution']),
  tags: JSON.stringify(['anime', 'illustration', 'high-quality', 'fast-generation', 'stable-diffusion']),
  images: JSON.stringify([
    'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=512&h=512&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=512&h=512&fit=crop&crop=center',
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=512&h=512&fit=crop&crop=center'
  ]),
  rating: 4.8,
  ratingCount: 127,
  downloadCount: 2450,
  favoriteCount: 89,
  commentCount: 23,
  nsfw: false,
  isFeatured: true,
  isEditorChoice: true,
  isTrending: true,
  isNewRelease: false,
  isBuiltIn: true,
  releaseDate: new Date('2024-01-15'),
  lastUpdated: new Date(),
  createdAt: new Date(),
  updatedAt: new Date()
}

async function seedBuiltInModel() {
  console.log('🚀 Starting built-in model seeding...')

  try {
    // First, create AI model categories
    console.log('📦 Creating AI model categories...')
    for (const category of AI_CATEGORIES) {
      const existing = await db.select().from(categories).where(eq(categories.id, category.id)).limit(1)
      if (existing.length === 0) {
        await db.insert(categories).values({
          ...category,
          featuredApps: JSON.stringify(category.featuredApps),
          createdAt: new Date(),
          updatedAt: new Date()
        })
        console.log(`✅ Created category: ${category.name}`)
      } else {
        console.log(`⏭️  Category already exists: ${category.name}`)
      }
    }

    // Insert the built-in model
    console.log('🤖 Creating built-in model...')
    const existingModel = await db.select().from(aiModels)
      .where(eq(aiModels.id, BUILT_IN_MODEL.id))
      .limit(1)

    if (existingModel.length === 0) {
      await db.insert(aiModels).values(BUILT_IN_MODEL)
      console.log(`✅ Created built-in model: ${BUILT_IN_MODEL.name}`)
    } else {
      // Update existing model
      await db.update(aiModels)
        .set({
          ...BUILT_IN_MODEL,
          updatedAt: new Date()
        })
        .where(eq(aiModels.id, BUILT_IN_MODEL.id))
      console.log(`🔄 Updated built-in model: ${BUILT_IN_MODEL.name}`)
    }

    // Update category counts
    console.log('🔄 Updating category counts...')
    for (const category of AI_CATEGORIES) {
      const count = await db.select().from(aiModels)
        .where(eq(aiModels.category, category.name))
      
      const appCount = count.length
      
      // Get featured models (built-in models are automatically featured)
      const featuredModels = await db.select().from(aiModels)
        .where(eq(aiModels.category, category.name))
        .limit(3)
      
      const featuredAppIds = featuredModels.map(model => model.id)

      await db.update(categories)
        .set({
          appCount,
          featuredApps: JSON.stringify(featuredAppIds),
          updatedAt: new Date()
        })
        .where(eq(categories.id, category.id))

      console.log(`  ✅ Updated ${category.name}: ${appCount} apps, ${featuredAppIds.length} featured`)
    }

    console.log('\n🎉 Built-in model seeding completed!')
    console.log(`📊 Final stats:`)
    console.log(`   ✅ Built-in model: ${BUILT_IN_MODEL.name}`)
    console.log(`   📦 Categories created: ${AI_CATEGORIES.length}`)
    console.log(`   🎯 Model path: ${BUILT_IN_MODEL.modelPath}`)

  } catch (error) {
    console.error('💥 Fatal error during seeding:', error)
    throw error
  }
}

async function main() {
  try {
    await seedBuiltInModel()
    process.exit(0)
  } catch (error) {
    console.error('💥 Seeding failed:', error)
    process.exit(1)
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

export { seedBuiltInModel }
