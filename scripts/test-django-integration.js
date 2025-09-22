#!/usr/bin/env node

/**
 * Test script for Django integration
 * 
 * This script tests the integration between the Next.js frontend
 * and the Django backend by making API calls and verifying responses.
 */

const fetch = require('node-fetch')

const CONFIG = {
  frontendUrl: 'http://localhost:3000',
  djangoUrl: 'http://localhost:8000',
  testUser: {
    username: 'admin', // Change this to your Django superuser
    password: 'admin'  // Change this to your Django superuser password
  }
}

async function testDjangoBackend() {
  console.log('🐍 Testing Django Backend...')
  
  try {
    // Test Django health endpoint
    const healthResponse = await fetch(`${CONFIG.djangoUrl}/api/health/`)
    const healthData = await healthResponse.json()
    
    if (healthResponse.ok) {
      console.log('✅ Django backend is healthy')
      console.log(`   Status: ${healthData.status}`)
      console.log(`   Models: ${healthData.models?.total || 0}`)
      console.log(`   Pipelines: ${healthData.pipelines?.ready || 0}`)
    } else {
      console.log('❌ Django backend health check failed')
      console.log(`   Error: ${healthData.error || 'Unknown error'}`)
      return false
    }
    
    // Test Django models endpoint
    const modelsResponse = await fetch(`${CONFIG.djangoUrl}/api/v1/models/`)
    const modelsData = await modelsResponse.json()
    
    if (modelsResponse.ok) {
      console.log(`✅ Django models endpoint working (${modelsData.length} models)`)
    } else {
      console.log('❌ Django models endpoint failed')
      console.log(`   Error: ${modelsData.error || 'Unknown error'}`)
      return false
    }
    
    return true
  } catch (error) {
    console.log('❌ Django backend connection failed')
    console.log(`   Error: ${error.message}`)
    return false
  }
}

async function testFrontendHealth() {
  console.log('🌐 Testing Frontend Health...')
  
  try {
    const healthResponse = await fetch(`${CONFIG.frontendUrl}/api/health`)
    const healthData = await healthResponse.json()
    
    if (healthResponse.ok) {
      console.log('✅ Frontend is healthy')
      console.log(`   Status: ${healthData.status}`)
      console.log(`   Django Backend: ${healthData.services?.django?.healthy ? 'Connected' : 'Disconnected'}`)
      console.log(`   Queue: ${healthData.services?.queue?.healthy ? 'Healthy' : 'Unhealthy'}`)
    } else {
      console.log('❌ Frontend health check failed')
      console.log(`   Error: ${healthData.error || 'Unknown error'}`)
      return false
    }
    
    return true
  } catch (error) {
    console.log('❌ Frontend connection failed')
    console.log(`   Error: ${error.message}`)
    return false
  }
}

async function testDjangoAuthentication() {
  console.log('🔐 Testing Django Authentication...')
  
  try {
    const authResponse = await fetch(`${CONFIG.frontendUrl}/api/auth/django`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(CONFIG.testUser)
    })
    
    const authData = await authResponse.json()
    
    if (authResponse.ok && authData.success) {
      console.log('✅ Django authentication successful')
      console.log(`   User: ${authData.user?.username}`)
      console.log(`   Token: ${authData.token?.substring(0, 20)}...`)
      return authData.token
    } else {
      console.log('❌ Django authentication failed')
      console.log(`   Error: ${authData.error || 'Unknown error'}`)
      return null
    }
  } catch (error) {
    console.log('❌ Django authentication request failed')
    console.log(`   Error: ${error.message}`)
    return null
  }
}

async function testModelsEndpoint(token) {
  console.log('📦 Testing Models Endpoint...')
  
  if (!token) {
    console.log('⚠️ Skipping models test (no authentication token)')
    return true
  }
  
  try {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
    
    // Test Django models endpoint
    const response = await fetch(`${CONFIG.frontendUrl}/api/models`, {
      headers
    })
    
    const data = await response.json()
    
    if (response.ok) {
      console.log(`✅ Django models endpoint working (${data.count} models)`)
      console.log(`   Backend: ${data.backend}`)
      console.log(`   Source: ${data.source}`)
      console.log(`   User: ${data.user}`)
    } else {
      console.log('❌ Django models endpoint failed')
      console.log(`   Error: ${data.error || 'Unknown error'}`)
    }
    
    return response.ok
  } catch (error) {
    console.log('❌ Models endpoint test failed')
    console.log(`   Error: ${error.message}`)
    return false
  }
}

async function testImageGeneration(token) {
  console.log('🎨 Testing Image Generation...')
  
  if (!token) {
    console.log('⚠️ Skipping image generation test (no authentication token)')
    return true
  }
  
  try {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
    
    const generationResponse = await fetch(`${CONFIG.frontendUrl}/api/generate-image`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: 'a simple test image',
        width: 512,
        height: 512,
        samplingSteps: 10 // Fewer steps for testing
      })
    })
    
    const generationData = await generationResponse.json()
    
    if (generationResponse.ok || generationResponse.status === 202) {
      console.log('✅ Django image generation request successful')
      console.log(`   Task ID: ${generationData.taskId}`)
      console.log(`   Status: ${generationData.status}`)
      console.log(`   Backend: ${generationData.backend}`)
      console.log(`   User: ${generationData.user}`)
      console.log(`   Message: ${generationData.message}`)
    } else {
      console.log('❌ Django image generation request failed')
      console.log(`   Error: ${generationData.error || 'Unknown error'}`)
    }
    
    return generationResponse.ok || generationResponse.status === 202
  } catch (error) {
    console.log('❌ Image generation test failed')
    console.log(`   Error: ${error.message}`)
    return false
  }
}

async function runTests() {
  console.log('🚀 Starting Django Integration Tests...\n')
  
  const results = {
    djangoBackend: false,
    frontendHealth: false,
    authentication: false,
    modelsEndpoint: false,
    imageGeneration: false
  }
  
  // Test Django backend
  results.djangoBackend = await testDjangoBackend()
  console.log('')
  
  // Test frontend health
  results.frontendHealth = await testFrontendHealth()
  console.log('')
  
  // Test authentication
  const token = await testDjangoAuthentication()
  results.authentication = !!token
  console.log('')
  
  // Test models endpoint
  results.modelsEndpoint = await testModelsEndpoint(token)
  console.log('')
  
  // Test image generation
  results.imageGeneration = await testImageGeneration(token)
  console.log('')
  
  // Summary
  console.log('📊 Django Integration Test Results:')
  console.log('====================================')
  console.log(`Django Backend: ${results.djangoBackend ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Frontend Health: ${results.frontendHealth ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Authentication: ${results.authentication ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Models Endpoint: ${results.modelsEndpoint ? '✅ PASS' : '❌ FAIL'}`)
  console.log(`Image Generation: ${results.imageGeneration ? '✅ PASS' : '❌ FAIL'}`)
  
  const allPassed = Object.values(results).every(result => result)
  console.log('')
  console.log(`Overall Result: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`)
  
  if (!allPassed) {
    console.log('')
    console.log('🔧 Troubleshooting Tips:')
    console.log('1. Make sure Django backend is running on port 8000')
    console.log('2. Make sure Next.js frontend is running on port 3000')
    console.log('3. Check your Django superuser credentials')
    console.log('4. Verify DJANGO_API_URL environment variable is set correctly')
    console.log('5. Check Django logs for detailed error messages')
    console.log('6. Ensure Django Celery workers are running for image generation')
  } else {
    console.log('')
    console.log('🎉 Django integration is working correctly!')
    console.log('   The frontend is now fully integrated with Django backend.')
  }
  
  process.exit(allPassed ? 0 : 1)
}

// Run tests
runTests().catch(error => {
  console.error('❌ Test runner failed:', error)
  process.exit(1)
})
