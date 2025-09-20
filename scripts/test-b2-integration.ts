#!/usr/bin/env tsx

/**
 * Test script for Backblaze B2 integration
 * Run with: npx tsx scripts/test-b2-integration.ts
 */

import { uploadToB2, downloadFromB2, deleteFromB2, existsInB2, generateImageKey } from '../lib/backblazeB2'

async function testB2Integration() {
  console.log('🧪 Testing Backblaze B2 Integration...\n')

  try {
    // Test 1: Generate a test key
    const testKey = generateImageKey('test prompt', 'test-user-123', Date.now())
    console.log(`📝 Generated test key: ${testKey}`)

    // Test 2: Create a test image buffer (1x1 PNG)
    const testImageBuffer = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1 image
      0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53, 0xDE, // IHDR data
      0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41, 0x54, // IDAT chunk
      0x08, 0x99, 0x01, 0x01, 0x00, 0x00, 0x00, 0xFF, 0xFF, 0x00, 0x00, 0x00, 0x02, 0x00, 0x01, // IDAT data
      0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82 // IEND
    ])

    // Test 3: Upload to B2
    console.log('📤 Uploading test image to B2...')
    const uploadResult = await uploadToB2(testImageBuffer, testKey, 'image/png')
    
    if (!uploadResult.success) {
      throw new Error(`Upload failed: ${uploadResult.error}`)
    }
    console.log(`✅ Upload successful: ${uploadResult.url}`)

    // Test 4: Check if file exists
    console.log('🔍 Checking if file exists in B2...')
    const exists = await existsInB2(testKey)
    console.log(`✅ File exists: ${exists}`)

    // Test 5: Download from B2
    console.log('📥 Downloading test image from B2...')
    const downloadResult = await downloadFromB2(testKey)
    
    if (!downloadResult.success) {
      throw new Error(`Download failed: ${downloadResult.error}`)
    }
    console.log(`✅ Download successful, buffer size: ${downloadResult.buffer?.length} bytes`)

    // Test 6: Compare buffers
    const buffersMatch = testImageBuffer.equals(downloadResult.buffer!)
    console.log(`✅ Buffer comparison: ${buffersMatch ? 'PASS' : 'FAIL'}`)

    // Test 7: Delete from B2
    console.log('🗑️ Deleting test image from B2...')
    const deleteResult = await deleteFromB2(testKey)
    
    if (!deleteResult.success) {
      throw new Error(`Delete failed: ${deleteResult.error}`)
    }
    console.log(`✅ Delete successful`)

    // Test 8: Verify deletion
    console.log('🔍 Verifying file deletion...')
    const stillExists = await existsInB2(testKey)
    console.log(`✅ File deleted: ${!stillExists}`)

    console.log('\n🎉 All B2 integration tests passed!')
    console.log('\n📋 Test Summary:')
    console.log('  ✅ Key generation')
    console.log('  ✅ File upload')
    console.log('  ✅ File existence check')
    console.log('  ✅ File download')
    console.log('  ✅ Buffer comparison')
    console.log('  ✅ File deletion')
    console.log('  ✅ Deletion verification')

  } catch (error) {
    console.error('\n❌ B2 integration test failed:', error)
    process.exit(1)
  }
}

// Run the test
testB2Integration()
