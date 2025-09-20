#!/usr/bin/env node

const { spawn, execSync } = require('child_process')
const path = require('path')

const PROJECT_ROOT = path.resolve(__dirname, '..')

console.log('🚀 Starting DreamAppsCloud with Redis support...')

async function checkRedisConnection() {
  try {
    // Try to connect to Redis
    execSync('redis-cli ping', { stdio: 'ignore', timeout: 5000 })
    console.log('✅ Redis is already running')
    return true
  } catch (error) {
    console.log('❌ Redis is not running')
    return false
  }
}

async function startRedis() {
  console.log('🔧 Starting Redis using Docker Compose...')
  try {
    execSync('docker-compose up -d redis', { 
      cwd: PROJECT_ROOT, 
      stdio: 'inherit',
      timeout: 30000 
    })
    
    // Wait for Redis to be ready
    let retries = 10
    while (retries > 0) {
      try {
        execSync('redis-cli ping', { stdio: 'ignore', timeout: 2000 })
        console.log('✅ Redis is ready!')
        return true
      } catch (error) {
        console.log(`⏳ Waiting for Redis... (${retries} retries left)`)
        await new Promise(resolve => setTimeout(resolve, 2000))
        retries--
      }
    }
    
    console.error('❌ Redis failed to start after 20 seconds')
    return false
  } catch (error) {
    console.error('❌ Failed to start Redis:', error.message)
    return false
  }
}

async function startNextJS(isDevelopment = true) {
  const command = isDevelopment ? 'npm' : 'npm'
  const args = isDevelopment ? ['run', 'dev'] : ['run', 'start']
  
  console.log(`🌟 Starting Next.js in ${isDevelopment ? 'development' : 'production'} mode...`)
  
  const nextProcess = spawn(command, args, {
    cwd: PROJECT_ROOT,
    stdio: 'inherit',
    env: {
      ...process.env,
      // Ensure Redis connection variables are available
      REDIS_HOST: process.env.REDIS_HOST || 'localhost',
      REDIS_PORT: process.env.REDIS_PORT || '6379',
    }
  })

  nextProcess.on('close', (code) => {
    console.log(`Next.js process exited with code ${code}`)
    process.exit(code)
  })

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down gracefully...')
    nextProcess.kill('SIGINT')
  })

  process.on('SIGTERM', () => {
    console.log('\n🛑 Shutting down gracefully...')
    nextProcess.kill('SIGTERM')
  })
}

async function main() {
  const isDevelopment = process.argv.includes('--dev')
  
  try {
    // Check if Redis is running
    const redisRunning = await checkRedisConnection()
    
    if (!redisRunning) {
      const redisStarted = await startRedis()
      if (!redisStarted) {
        console.error('❌ Cannot start application without Redis')
        process.exit(1)
      }
    }
    
    // Start Next.js
    await startNextJS(isDevelopment)
    
  } catch (error) {
    console.error('❌ Failed to start application:', error)
    process.exit(1)
  }
}

// Handle command line arguments
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Startup failed:', error)
    process.exit(1)
  })
}

module.exports = { main, checkRedisConnection, startRedis }
