import { closeRedisConnections } from './redis'
import { shutdownQueue } from './queue'
import { dreamfastBridge } from './dreamfastBridge'
import { db } from '@/db'

interface ShutdownHandler {
  name: string
  handler: () => Promise<void>
  timeout?: number
}

class GracefulShutdownManager {
  private handlers: ShutdownHandler[] = []
  private isShuttingDown = false
  private shutdownTimeout = 30000 // 30 seconds default timeout

  constructor() {
    this.setupSignalHandlers()
  }

  /**
   * Register a shutdown handler
   */
  register(name: string, handler: () => Promise<void>, timeout?: number): void {
    this.handlers.push({ name, handler, timeout })
  }

  /**
   * Setup signal handlers for graceful shutdown
   */
  private setupSignalHandlers(): void {
    const signals = ['SIGTERM', 'SIGINT', 'SIGUSR2']
    
    signals.forEach(signal => {
      process.on(signal, async () => {
        console.log(`\n🛑 Received ${signal}, initiating graceful shutdown...`)
        await this.shutdown(signal)
      })
    })

    // Handle uncaught exceptions
    process.on('uncaughtException', async (error) => {
      console.error('💥 Uncaught Exception:', error)
      await this.shutdown('uncaughtException')
    })

    // Handle unhandled promise rejections
    process.on('unhandledRejection', async (reason, promise) => {
      console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason)
      await this.shutdown('unhandledRejection')
    })

    // Handle beforeExit for cleanup
    process.on('beforeExit', async () => {
      if (!this.isShuttingDown) {
        await this.shutdown('beforeExit')
      }
    })
  }

  /**
   * Execute graceful shutdown
   */
  private async shutdown(signal: string): Promise<void> {
    if (this.isShuttingDown) {
      console.log('⚠️ Shutdown already in progress, ignoring additional signal')
      return
    }

    this.isShuttingDown = true
    console.log(`🔄 Starting graceful shutdown process (signal: ${signal})`)

    const startTime = Date.now()
    const results: Array<{ name: string; success: boolean; error?: string; duration: number }> = []

    // Execute all shutdown handlers
    for (const { name, handler, timeout = 5000 } of this.handlers) {
      const handlerStart = Date.now()
      try {
        console.log(`🔧 Shutting down ${name}...`)
        
        // Create a timeout promise
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error(`Timeout after ${timeout}ms`)), timeout)
        })

        // Race between handler and timeout
        await Promise.race([handler(), timeoutPromise])
        
        const duration = Date.now() - handlerStart
        results.push({ name, success: true, duration })
        console.log(`✅ ${name} shut down successfully (${duration}ms)`)
        
      } catch (error) {
        const duration = Date.now() - handlerStart
        const errorMessage = error instanceof Error ? error.message : 'Unknown error'
        results.push({ name, success: false, error: errorMessage, duration })
        console.error(`❌ ${name} shutdown failed: ${errorMessage} (${duration}ms)`)
      }
    }

    const totalDuration = Date.now() - startTime
    console.log(`\n📊 Shutdown Summary (${totalDuration}ms):`)
    results.forEach(({ name, success, error, duration }) => {
      const status = success ? '✅' : '❌'
      console.log(`  ${status} ${name}: ${duration}ms${error ? ` - ${error}` : ''}`)
    })

    const successful = results.filter(r => r.success).length
    const failed = results.filter(r => !r.success).length
    
    console.log(`\n🎯 Shutdown complete: ${successful} successful, ${failed} failed`)

    // Force exit after timeout if needed
    if (failed > 0) {
      console.log(`⚠️ ${failed} services failed to shutdown gracefully, forcing exit in 5 seconds...`)
      setTimeout(() => {
        console.log('💀 Forcing process exit')
        process.exit(1)
      }, 5000)
    } else {
      console.log('🎉 All services shut down gracefully')
      process.exit(0)
    }
  }

  /**
   * Get shutdown status
   */
  isShuttingDownProcess(): boolean {
    return this.isShuttingDown
  }
}

// Create singleton instance
const shutdownManager = new GracefulShutdownManager()

/**
 * Initialize graceful shutdown handlers for all services
 */
export function initializeGracefulShutdown(): void {
  console.log('🔧 Initializing graceful shutdown handlers...')

  // Register DreamFast cleanup (first, to stop Python processes)
  shutdownManager.register('DreamFast Python Processes', async () => {
    dreamfastBridge.cleanup()
  }, 5000)

  // Register Redis cleanup
  shutdownManager.register('Redis Connections', async () => {
    await closeRedisConnections()
  }, 10000)

  // Register Queue cleanup
  shutdownManager.register('Queue System', async () => {
    await shutdownQueue()
  }, 15000)

  // Register Database cleanup (if needed)
  shutdownManager.register('Database Connections', async () => {
    // Drizzle ORM with SQLite doesn't require explicit cleanup in most cases
    // But we can add it here if needed
    console.log('📊 Database connections will be cleaned up by the connection pool')
  }, 5000)

  console.log('✅ Graceful shutdown handlers registered')
}

/**
 * Manually trigger graceful shutdown
 */
export async function triggerGracefulShutdown(reason: string = 'manual'): Promise<void> {
  console.log(`🛑 Manual graceful shutdown triggered: ${reason}`)
  await shutdownManager['shutdown'](reason)
}

/**
 * Check if shutdown is in progress
 */
export function isShuttingDown(): boolean {
  return shutdownManager.isShuttingDownProcess()
}

export default shutdownManager
