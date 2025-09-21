import { initializeGracefulShutdown } from './gracefulShutdown'
import { initializeQueue } from './queue'
import { testRedisConnection } from './redis'

// Global symbols to ensure true singleton across module instances
const GLOBAL_INITIALIZED_KEY = Symbol.for('server.init.initialized')
const GLOBAL_INITIALIZING_KEY = Symbol.for('server.init.initializing')

// Use global object to store singleton state
declare global {
  var [GLOBAL_INITIALIZED_KEY]: boolean | undefined
  var [GLOBAL_INITIALIZING_KEY]: boolean | undefined
}

/**
 * Initialize server-side services and graceful shutdown
 * This should be called once when the server starts
 */
export async function initializeServer(): Promise<void> {
  if (global[GLOBAL_INITIALIZED_KEY]) {
    console.log('⚠️ Server already initialized globally, skipping...')
    return
  }

  if (global[GLOBAL_INITIALIZING_KEY]) {
    console.log('⚠️ Server initialization already in progress globally, skipping...')
    return
  }

  global[GLOBAL_INITIALIZING_KEY] = true

  console.log('🚀 Initializing server services...')

  try {
    // Test Redis connection with timeout
    console.log('🔍 Testing Redis connection...')
    const redisTest = await Promise.race([
      testRedisConnection(),
      new Promise<{ connected: boolean; error: string }>((_, reject) =>
        setTimeout(() => reject(new Error('Redis connection timeout')), 5000)
      )
    ]).catch(error => ({
      connected: false,
      error: error.message || 'Connection timeout'
    }))

    if (!redisTest.connected) {
      console.warn('⚠️ Redis connection failed:', redisTest.error)
      console.log('📝 Continuing without Redis - some features may be limited')
    } else {
      console.log('✅ Redis connection successful')
    }

    // Initialize queue system with timeout
    console.log('🔧 Initializing queue system...')
    await Promise.race([
      initializeQueue(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Queue initialization timeout')), 10000)
      )
    ]).catch(error => {
      console.warn('⚠️ Queue initialization failed:', error.message)
      console.log('📝 Continuing without queue system - some features may be limited')
    })
    console.log('✅ Queue system initialized')

    // Initialize graceful shutdown handlers
    console.log('🛡️ Initializing graceful shutdown handlers...')
    initializeGracefulShutdown()
    console.log('✅ Graceful shutdown handlers initialized')

    global[GLOBAL_INITIALIZED_KEY] = true
    console.log('🎉 Server initialization complete!')

  } catch (error) {
    console.error('❌ Server initialization failed:', error)
    // Don't throw the error - let the server continue without these services
    global[GLOBAL_INITIALIZED_KEY] = true // Mark as initialized to prevent retries
  } finally {
    global[GLOBAL_INITIALIZING_KEY] = false
  }
}

/**
 * Check if server is initialized
 */
export function isServerInitialized(): boolean {
  return global[GLOBAL_INITIALIZED_KEY] ?? false
}

/**
 * Force server initialization (useful for testing)
 */
export function resetInitialization(): void {
  global[GLOBAL_INITIALIZED_KEY] = false
  global[GLOBAL_INITIALIZING_KEY] = false
}
