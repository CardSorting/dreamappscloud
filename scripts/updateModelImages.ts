import { db } from '../db/index'
import { aiModels } from '../db/schema'
import { eq } from 'drizzle-orm'
import * as fs from 'fs'
import * as path from 'path'

// Model filename to database ID mapping
const MODEL_MAPPING = {
  'GALDoll.safetensors': 'galdoll-sd15',
  'GALFreak.safetensors': 'galfreak-sd15',
  'galdream.safetensors': 'galdream-sd15',
  'galmix.safetensors': 'galmix-sd15'
}

// Path to generated images
const GENERATED_IMAGES_DIR = '/Users/bozoegg/Desktop/dreamapps2/public/generated'

interface GeneratedImage {
  filename: string
  path: string
  relative_path: string
  prompt: string
  negative_prompt: string
  settings: {
    num_inference_steps: number
    guidance_scale: number
    width: number
    height: number
    scheduler: string
  }
  generation_stats: {
    inference_time: number
    seed: number
    actual_dimensions: {
      width: number
      height: number
    }
  }
}

interface GenerationMetadata {
  [modelFile: string]: GeneratedImage[]
}

async function updateModelImages() {
  console.log('🖼️  Starting model image update...')

  try {
    // Read metadata file
    const metadataPath = path.join(GENERATED_IMAGES_DIR, 'generation_metadata.json')
    
    if (!fs.existsSync(metadataPath)) {
      console.error('❌ Generation metadata file not found:', metadataPath)
      return
    }

    const metadata: GenerationMetadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'))
    console.log('📋 Loaded generation metadata')

    // Update each model
    for (const [modelFile, images] of Object.entries(metadata)) {
      const modelId = MODEL_MAPPING[modelFile as keyof typeof MODEL_MAPPING]
      
      if (!modelId) {
        console.warn(`⚠️  No mapping found for model file: ${modelFile}`)
        continue
      }

      if (images.length === 0) {
        console.warn(`⚠️  No images generated for ${modelFile}`)
        continue
      }

      console.log(`\n🎨 Updating ${modelId} with ${images.length} example images...`)

      // Create image URLs array for database
      const imageUrls = images.map(img => img.relative_path)

      // Create detailed metadata for the model description
      const exampleData = images.map((img, index) => ({
        id: index + 1,
        url: img.relative_path,
        prompt: img.prompt,
        negative_prompt: img.negative_prompt,
        settings: img.settings,
        seed: img.generation_stats.seed,
        inference_time: img.generation_stats.inference_time,
        dimensions: img.generation_stats.actual_dimensions
      }))

      // Update the model's images and add example metadata to the description
      const updatedDescription = `High-quality Stable Diffusion 1.5 model optimized for fast streaming and generation.

Features:
• Optimized streaming pipeline with high-quality output
• Fast loading times with quality preservation  
• Reduced memory usage
• Built-in model with no external dependencies
• Full compatibility with SD1.5 ecosystem

This model is specifically optimized for the DreamFast streaming pipeline, providing excellent image generation quality with minimal loading times and memory usage.

## Example Generations

${exampleData.map(example => `
**Example ${example.id}:**
- **Prompt:** ${example.prompt}
- **Settings:** ${example.settings.num_inference_steps} steps, CFG ${example.settings.guidance_scale}, ${example.settings.width}x${example.settings.height}, ${example.settings.scheduler}
- **Seed:** ${example.seed}
- **Generation Time:** ${example.inference_time.toFixed(2)}s
`).join('')}`

      await db.update(aiModels)
        .set({
          images: JSON.stringify(imageUrls),
          longDescription: updatedDescription,
          updatedAt: new Date()
        })
        .where(eq(aiModels.id, modelId))

      console.log(`✅ Updated ${modelId}:`)
      console.log(`   📸 Images: ${imageUrls.length}`)
      console.log(`   🎯 URLs: ${imageUrls.join(', ')}`)

      // Verify the images exist
      for (const image of images) {
        const fullPath = path.join('/Users/bozoegg/Desktop/dreamapps2/public', image.relative_path.substring(1))
        if (fs.existsSync(fullPath)) {
          console.log(`   ✅ ${image.filename} exists`)
        } else {
          console.log(`   ❌ ${image.filename} missing at ${fullPath}`)
        }
      }
    }

    console.log('\n🎉 Model image update completed!')

    // Verify database updates
    console.log('\n🔍 Verifying database updates...')
    const updatedModels = await db.select().from(aiModels)
    
    for (const model of updatedModels) {
      const imageCount = JSON.parse(model.images).length
      console.log(`📋 ${model.name}: ${imageCount} images`)
    }

  } catch (error) {
    console.error('💥 Error updating model images:', error)
    throw error
  }
}

async function main() {
  try {
    await updateModelImages()
    process.exit(0)
  } catch (error) {
    console.error('💥 Update failed:', error)
    process.exit(1)
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main()
}

export { updateModelImages }
