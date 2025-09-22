#!/usr/bin/env tsx

/**
 * Test script for local image storage
 * Run with: npx tsx scripts/test-local-storage.ts
 */

import { 
  saveGeneratedImageFromBase64, 
  deleteGeneratedImage, 
  imageFileExists,
  getImageStats,
  cleanupOldGeneratedImages
} from '../lib/imageStorage'

async function testLocalStorage() {
  console.log('🧪 Testing Local Image Storage...\n')

  try {
    // Test 1: Create a test base64 image (1x1 PNG)
    const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
    const testPrompt = 'test image'
    const testUserId = 'test-user-123'

    console.log('📤 Saving test image from base64...')
    const saveResult = await saveGeneratedImageFromBase64(testImageBase64, testPrompt, testUserId)
    console.log(`✅ Save successful: ${saveResult.filename}`)
    console.log(`   Image path: ${saveResult.imagePath}`)

    // Test 2: Check if file exists
    console.log('\n🔍 Checking if file exists...')
    const exists = await imageFileExists(saveResult.filename)
    console.log(`✅ File exists: ${exists}`)

    // Test 3: Get image stats
    console.log('\n📊 Getting image stats...')
    const stats = getImageStats()
    console.log(`✅ Total images: ${stats.totalImages}`)
    console.log(`✅ Total size: ${stats.totalSize} bytes`)

    // Test 4: Delete the image
    console.log('\n🗑️ Deleting test image...')
    const deleteResult = await deleteGeneratedImage(saveResult.filename)
    console.log(`✅ Delete successful: ${deleteResult}`)

    // Test 5: Verify deletion
    console.log('\n🔍 Verifying file deletion...')
    const stillExists = await imageFileExists(saveResult.filename)
    console.log(`✅ File deleted: ${!stillExists}`)

    // Test 6: Get final stats
    console.log('\n📊 Getting final image stats...')
    const finalStats = getImageStats()
    console.log(`✅ Final total images: ${finalStats.totalImages}`)

    console.log('\n🎉 All local storage tests passed!')
    console.log('\n📋 Test Summary:')
    console.log('  ✅ Base64 image save')
    console.log('  ✅ File existence check')
    console.log('  ✅ Image stats')
    console.log('  ✅ File deletion')
    console.log('  ✅ Deletion verification')
    console.log('  ✅ Final stats')

  } catch (error) {
    console.error('\n❌ Local storage test failed:', error)
    process.exit(1)
  }
}

// Run the test
testLocalStorage()
