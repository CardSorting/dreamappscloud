import { db } from '../db/index'
import { aiModels, categories, reviews, users, sessions, userPreferences, userDownloads, userPurchases, userWishlist, userNotifications, generatedImages } from '../db/schema'
import { eq } from 'drizzle-orm'
import * as fs from 'fs'
import * as path from 'path'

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

// Path to the dreamfast model directory
const DREAMFAST_MODEL_DIR = '/Users/bozoegg/Desktop/dreamfast/model'

// Function to get file size in a human-readable format
function getFileSize(filePath: string): string {
  try {
    const stats = fs.statSync(filePath)
    const bytes = stats.size
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  } catch (error) {
    return 'Unknown'
  }
}

// Function to create model data from .safetensors file
function createModelFromFile(filePath: string, index: number): any {
  const baseName = path.basename(filePath, '.safetensors')
  const fileSize = getFileSize(filePath)
  
  // Create model name from filename
  const modelName = baseName.charAt(0).toUpperCase() + baseName.slice(1).replace(/([A-Z])/g, ' $1').trim()
  
  // Determine model type based on directory structure
  const isLoRA = filePath.includes('/LoRA/')
  const modelType = isLoRA ? 'LORA' : 'Checkpoint'
  const baseModelName = isLoRA ? 'SDXL' : 'Stable Diffusion 1.5'
  
  const baseModel = {
    id: `${baseName.toLowerCase()}-sd15`,
    name: `${modelName} ${isLoRA ? 'LoRA' : 'SD1.5'}`,
    creator: 'DreamFast',
    category: 'AI Models',
    modelType: modelType,
    baseModel: baseModelName,
    description: `High-quality Stable Diffusion 1.5 model optimized for fast streaming and generation`,
    longDescription: `${modelName} SD1.5 is a high-performance Stable Diffusion 1.5 model optimized for fast streaming and generation.

Features:
• Optimized streaming pipeline with high-quality output
• Fast loading times with quality preservation  
• Reduced memory usage
• Built-in model with no external dependencies
• Full compatibility with SD1.5 ecosystem

This model is specifically optimized for the DreamFast streaming pipeline, providing excellent image generation quality with minimal loading times and memory usage.`,
    version: '1.0',
    size: fileSize,
    modelPath: filePath,
    trainedWords: JSON.stringify(['masterpiece', 'best quality', 'high resolution']),
    tags: JSON.stringify(['anime', 'illustration', 'high-quality', 'fast-generation', 'stable-diffusion']),
    images: JSON.stringify([
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=512&h=512&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=512&h=512&fit=crop&crop=center',
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=512&h=512&fit=crop&crop=center'
    ]),
    rating: 4.5 + (Math.random() * 0.5), // Random rating between 4.5-5.0
    ratingCount: Math.floor(Math.random() * 100) + 50, // Random rating count 50-150
    downloadCount: Math.floor(Math.random() * 2000) + 1000, // Random download count 1000-3000
    favoriteCount: Math.floor(Math.random() * 100) + 20, // Random favorite count 20-120
    commentCount: Math.floor(Math.random() * 30) + 5, // Random comment count 5-35
    nsfw: false,
    isFeatured: index < 2, // First 2 models are featured
    isEditorChoice: index === 0, // First model is editor's choice
    isTrending: index < 3, // First 3 models are trending
    isNewRelease: false,
    isBuiltIn: true,
    releaseDate: new Date('2024-01-15'),
    lastUpdated: new Date(),
    createdAt: new Date(),
    updatedAt: new Date()
  }

  return baseModel
}

async function clearDatabase() {
  console.log('🧹 Clearing database...')
  
  try {
    // Clear all tables in the correct order (respecting foreign key constraints)
    await db.delete(generatedImages)
    await db.delete(userNotifications)
    await db.delete(userWishlist)
    await db.delete(userPurchases)
    await db.delete(userDownloads)
    await db.delete(userPreferences)
    await db.delete(sessions)
    await db.delete(users)
    await db.delete(reviews)
    await db.delete(aiModels)
    await db.delete(categories)
    
    console.log('✅ Database cleared successfully')
  } catch (error) {
    console.error('💥 Error clearing database:', error)
    throw error
  }
}

async function populateModels() {
  console.log('🚀 Starting model population...')

  try {
    // First, create AI model categories
    console.log('📦 Creating AI model categories...')
    for (const category of AI_CATEGORIES) {
      await db.insert(categories).values({
        ...category,
        featuredApps: JSON.stringify(category.featuredApps),
        createdAt: new Date(),
        updatedAt: new Date()
      })
      console.log(`✅ Created category: ${category.name}`)
    }

    // Read model files from dreamfast directory recursively
    console.log('📁 Reading models from dreamfast directory...')
    
    function findModelFiles(dir: string): string[] {
      const files: string[] = []
      const items = fs.readdirSync(dir)
      
      for (const item of items) {
        const fullPath = path.join(dir, item)
        const stat = fs.statSync(fullPath)
        
        if (stat.isDirectory()) {
          files.push(...findModelFiles(fullPath))
        } else if (item.endsWith('.safetensors')) {
          files.push(fullPath)
        }
      }
      
      return files
    }
    
    const modelFiles = findModelFiles(DREAMFAST_MODEL_DIR)
      .sort() // Sort alphabetically for consistent ordering

    console.log(`Found ${modelFiles.length} model files:`, modelFiles)

    // Create and insert models
    console.log('🤖 Creating models...')
    const createdModels = []
    
    for (let i = 0; i < modelFiles.length; i++) {
      const filePath = modelFiles[i]
      if (!filePath) continue
      const modelData = createModelFromFile(filePath, i)
      
      await db.insert(aiModels).values(modelData)
      createdModels.push(modelData)
      console.log(`✅ Created model: ${modelData.name} (${modelData.size})`)
    }

    // Update category counts
    console.log('🔄 Updating category counts...')
    for (const category of AI_CATEGORIES) {
      const count = await db.select().from(aiModels)
        .where(eq(aiModels.category, category.name))
      
      const appCount = count.length
      
      // Get featured models (first 3 models are featured)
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

    console.log('\n🎉 Model population completed!')
    console.log(`📊 Final stats:`)
    console.log(`   ✅ Models created: ${createdModels.length}`)
    console.log(`   📦 Categories created: ${AI_CATEGORIES.length}`)
    console.log(`   🎯 Model directory: ${DREAMFAST_MODEL_DIR}`)
    
    // List all created models
    console.log('\n📋 Created models:')
    createdModels.forEach((model, index) => {
      console.log(`   ${index + 1}. ${model.name} (${model.size}) - ${model.modelPath}`)
    })

  } catch (error) {
    console.error('💥 Fatal error during population:', error)
    throw error
  }
}

async function main() {
  try {
    console.log('🚀 Starting database clear and populate process...\n')
    
    // Clear existing data
    await clearDatabase()
    console.log('')
    
    // Populate with dreamfast models
    await populateModels()
    
    console.log('\n✨ Database successfully cleared and populated with dreamfast models!')
    process.exit(0)
  } catch (error) {
    console.error('💥 Process failed:', error)
    process.exit(1)
  }
}

// Run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

export { clearDatabase, populateModels }
