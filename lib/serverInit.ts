import { initializeGracefulShutdown } from './gracefulShutdown'
import { initializeQueue } from './queue'
import { testRedisConnection } from './redis'

let isInitialized = false

/**
 * Initialize server-side services and graceful shutdown
 * This should be called once when the server starts
 */
export async function initializeServer(): Promise<void> {
  if (isInitialized) {
    console.log('⚠️ Server already initialized, skipping...')
    return
  }

  console.log('🚀 Initializing server services...')

  try {
    // Test Redis connection first
    console.log('🔍 Testing Redis connection...')
    const redisTest = await testRedisConnection()
    if (!redisTest.connected) {
      console.warn('⚠️ Redis connection failed:', redisTest.error)
      console.log('📝 Continuing without Redis - some features may be limited')
    } else {
      console.log('✅ Redis connection successful')
    }

    // Initialize queue system
    console.log('🔧 Initializing queue system...')
    await initializeQueue()
    console.log('✅ Queue system initialized')

    // Initialize graceful shutdown handlers
    console.log('🛡️ Initializing graceful shutdown handlers...')
    initializeGracefulShutdown()
    console.log('✅ Graceful shutdown handlers initialized')

    isInitialized = true
    console.log('🎉 Server initialization complete!')

  } catch (error) {
    console.error('❌ Server initialization failed:', error)
    throw error
  }
}

/**
 * Check if server is initialized
 */
export function isServerInitialized(): boolean {
  return isInitialized
}

/**
 * Force server initialization (useful for testing)
 */
export function resetInitialization(): void {
  isInitialized = false
}
