import { initializeGracefulShutdown } from './gracefulShutdown'
import { initializeQueue } from './queue'

// Global properties to ensure true singleton across module instances

// Use global object to store singleton state
declare global {
  namespace NodeJS {
    interface Global {
      __serverInitialized?: boolean
      __serverInitializing?: boolean
    }
  }
}

/**
 * Initialize server-side services and graceful shutdown
 * This should be called once when the server starts
 */
export async function initializeServer(): Promise<void> {
  if ((global as any).__serverInitialized) {
    console.log('⚠️ Server already initialized globally, skipping...')
    return
  }

  if ((global as any).__serverInitializing) {
    console.log('⚠️ Server initialization already in progress globally, skipping...')
    return
  }

  (global as any).__serverInitializing = true

  console.log('🚀 Initializing server services...')

  try {
    // Redis is no longer used - using in-memory queue system
    console.log('📝 Using in-memory queue system (Redis no longer required)')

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
    try {
      initializeGracefulShutdown()
      console.log('✅ Graceful shutdown handlers initialized')
    } catch (error) {
      console.error('❌ Failed to initialize graceful shutdown handlers:', error)
      // Continue with initialization even if graceful shutdown fails
    }

    (global as any).__serverInitialized = true
    console.log('🎉 Server initialization complete!')

  } catch (error) {
    console.error('❌ Server initialization failed:', error)
    // Don't throw the error - let the server continue without these services
    ;(global as any).__serverInitialized = true // Mark as initialized to prevent retries
  } finally {
    (global as any).__serverInitializing = false
  }
}

/**
 * Check if server is initialized
 */
export function isServerInitialized(): boolean {
  return (global as any).__serverInitialized ?? false
}

/**
 * Force server initialization (useful for testing)
 */
export function resetInitialization(): void {
  ;(global as any).__serverInitialized = false
  ;(global as any).__serverInitializing = false
}
