#!/usr/bin/env node

const { execSync } = require('child_process')

console.log('🔍 Checking Redis connection...')

async function checkRedis() {
  try {
    // Check if we have a REDIS_URL environment variable
    const redisUrl = process.env.REDIS_URL
    
    if (redisUrl) {
      console.log('🔗 Using external Redis from REDIS_URL')
      try {
        const url = new URL(redisUrl)
        console.log(`📍 Connecting to: ${url.hostname}:${url.port}`)
        
        // Try to connect using redis-cli with URL
        const result = execSync(`redis-cli -u "${redisUrl}" ping`, { encoding: 'utf8', timeout: 10000 })
        if (result.trim() === 'PONG') {
          console.log('✅ External Redis is responding')
          
          // Get Redis info
          try {
            const info = execSync(`redis-cli -u "${redisUrl}" info server`, { encoding: 'utf8', timeout: 10000 })
            const versionMatch = info.match(/redis_version:([^\r\n]+)/)
            if (versionMatch) {
              console.log(`📊 Redis version: ${versionMatch[1]}`)
            }
          } catch (infoError) {
            console.log('⚠️  Could not get Redis info, but connection works')
          }
          
          return true
        }
      } catch (error) {
        console.log('❌ External Redis is not responding')
        console.log(`💡 Check your Redis server at the configured URL`)
        console.log(`   URL: ${redisUrl.replace(/:\/\/:[^@]+@/, '://***@')}`) // Hide password
        return false
      }
    } else {
      // Fall back to local Redis checking
      console.log('🏠 No REDIS_URL found, checking local Redis...')
      
      // Check if Redis CLI is available
      try {
        execSync('which redis-cli', { stdio: 'ignore' })
      } catch (error) {
        console.log('⚠️  Redis CLI not found. Installing via Homebrew...')
        try {
          execSync('brew install redis', { stdio: 'inherit' })
        } catch (brewError) {
          console.log('❌ Could not install Redis. Please install manually:')
          console.log('   brew install redis')
          console.log('   or use Docker: docker-compose up -d redis')
          return false
        }
      }

      // Try to ping local Redis
      try {
        const result = execSync('redis-cli ping', { encoding: 'utf8', timeout: 5000 })
        if (result.trim() === 'PONG') {
          console.log('✅ Local Redis is running and responding')
          
          // Get Redis info
          try {
            const info = execSync('redis-cli info server', { encoding: 'utf8', timeout: 5000 })
            const versionMatch = info.match(/redis_version:([^\r\n]+)/)
            if (versionMatch) {
              console.log(`📊 Redis version: ${versionMatch[1]}`)
            }
          } catch (infoError) {
            console.log('⚠️  Could not get Redis info, but connection works')
          }
          
          return true
        }
      } catch (error) {
        console.log('❌ Local Redis is not responding')
        console.log('💡 Try starting Redis:')
        console.log('   Option 1: docker-compose up -d redis')
        console.log('   Option 2: brew services start redis')
        console.log('   Option 3: redis-server')
        return false
      }
    }

  } catch (error) {
    console.error('❌ Error checking Redis:', error.message)
    return false
  }
}

async function checkDockerRedis() {
  try {
    const result = execSync('docker-compose ps redis', { encoding: 'utf8', cwd: process.cwd() })
    if (result.includes('Up')) {
      console.log('✅ Docker Redis container is running')
      return true
    } else {
      console.log('⚠️  Docker Redis container is not running')
      console.log('💡 Start with: docker-compose up -d redis')
      return false
    }
  } catch (error) {
    console.log('⚠️  Could not check Docker Redis status')
    return false
  }
}

async function main() {
  console.log('🔍 Redis Connection Diagnostic\n')
  
  const redisRunning = await checkRedis()
  await checkDockerRedis()
  
  if (redisRunning) {
    console.log('\n🎉 Redis is ready! You can start your application with:')
    console.log('   npm run dev')
    console.log('   or')
    console.log('   npm run dev:redis (auto-starts Redis if needed)')
  } else {
    console.log('\n❌ Redis is not available.')
    
    if (process.env.REDIS_URL) {
      console.log('\n🔗 You have REDIS_URL configured for external Redis.')
      console.log('💡 Make sure your external Redis server is running and accessible.')
      console.log('   Check firewall settings and network connectivity.')
    } else {
      console.log('\n🚀 Quick start options:')
      console.log('   1. Set external Redis: export REDIS_URL="redis://:password@host:port"')
      console.log('   2. Use our auto-start script: npm run dev:redis')
      console.log('   3. Start Redis manually: docker-compose up -d redis')
      console.log('   4. Install and start locally: brew install redis && brew services start redis')
    }
  }
}

if (require.main === module) {
  main().catch(console.error)
}

module.exports = { checkRedis, checkDockerRedis }
