import { db } from '../db/index'
import { aiModels } from '../db/schema'
import { eq } from 'drizzle-orm'
import * as fs from 'fs'
import * as path from 'path'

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

async function updateGalmixModel() {
  console.log('🎨 Updating Galmix model with real generated images...')

  try {
    // Read metadata file
    const metadataPath = '/Users/bozoegg/Desktop/dreamapps2/public/generated/galmix_metadata.json'
    
    if (!fs.existsSync(metadataPath)) {
      console.error('❌ Metadata file not found:', metadataPath)
      return
    }

    const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'))
    const images: GeneratedImage[] = metadata['galmix.safetensors']

    if (!images || images.length === 0) {
      console.error('❌ No images found in metadata')
      return
    }

    console.log(`📸 Found ${images.length} generated images`)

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
    const updatedDescription = `Galmix SD1.5 is a high-performance Stable Diffusion 1.5 model optimized for fast streaming and generation.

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
- **Prompt:** "${example.prompt}"
- **Settings:** ${example.settings.num_inference_steps} steps, CFG ${example.settings.guidance_scale}, ${example.settings.width}x${example.settings.height}, ${example.settings.scheduler}
- **Seed:** ${example.seed}
- **Generation Time:** ${example.inference_time.toFixed(2)}s
`).join('')}`

    // Update the Galmix model in database
    const result = await db.update(aiModels)
      .set({
        images: JSON.stringify(imageUrls),
        longDescription: updatedDescription,
        updatedAt: new Date()
      })
      .where(eq(aiModels.id, 'galmix-sd15'))

    console.log('✅ Updated Galmix SD1.5 model:')
    console.log(`   📸 Images: ${imageUrls.length}`)
    console.log(`   🎯 URLs: ${imageUrls.join(', ')}`)

    // Verify the images exist
    for (const image of images) {
      const fullPath = path.join('/Users/bozoegg/Desktop/dreamapps2/public', image.relative_path.substring(1))
      if (fs.existsSync(fullPath)) {
        console.log(`   ✅ ${image.filename} exists (${Math.round(fs.statSync(fullPath).size / 1024)}KB)`)
      } else {
        console.log(`   ❌ ${image.filename} missing at ${fullPath}`)
      }
    }

    // Verify database update
    console.log('\n🔍 Verifying database update...')
    const updatedModel = await db.select().from(aiModels).where(eq(aiModels.id, 'galmix-sd15')).limit(1)
    
    if (updatedModel.length > 0) {
      const model = updatedModel[0]
      if (model) {
        const imageCount = JSON.parse(model.images).length
        console.log(`📋 ${model.name}: ${imageCount} images updated successfully`)
        console.log(`📝 Description updated with generation details`)
      }
    }

    console.log('\n🎉 Galmix model update completed successfully!')

  } catch (error) {
    console.error('💥 Error updating Galmix model:', error)
    throw error
  }
}

async function main() {
  try {
    await updateGalmixModel()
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

export { updateGalmixModel }
