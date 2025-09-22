// Queue system exports
export { QueueManager } from './QueueManager'
export { InMemoryQueueManager } from './InMemoryQueueManager'
export { Worker } from './Worker'
export { WorkerPool } from './WorkerPool'
export { PriorityQueue } from './PriorityQueue'

export * from './types'

// Singleton queue manager instance
import { InMemoryQueueManager } from './InMemoryQueueManager'
import { JobPriority } from './types'

let queueManagerInstance: InMemoryQueueManager | null = null
let isStarting = false

/**
 * Get or create the singleton in-memory queue manager instance
 */
export function getQueueManager(): InMemoryQueueManager {
  if (!queueManagerInstance) {
    queueManagerInstance = new InMemoryQueueManager({
      maxQueueSize: 500,
      defaultPriority: JobPriority.NORMAL,
      maxRetries: 5, // Increased from 3 to 5 for better reliability
      retryDelay: 10000, // Increased from 5s to 10s
      jobTimeout: 600000, // Increased from 5 minutes to 10 minutes
      cleanupInterval: 300000, // 5 minutes
      persistJobs: false // Always false for in-memory queue
    })

    // Auto-start the queue manager with better error handling - only once
    if (!isStarting) {
      isStarting = true
      queueManagerInstance.start().catch(error => {
        console.error('Failed to start in-memory queue manager:', error)
        isStarting = false
      }).then(() => {
        isStarting = false
      })
    }

    // Note: Graceful shutdown is now handled by the centralized shutdown manager
    // See lib/gracefulShutdown.ts for signal handling
  }

  return queueManagerInstance
}

/**
 * Initialize the queue system
 */
export async function initializeQueue(): Promise<InMemoryQueueManager> {
  const manager = getQueueManager()
  
  // Set up event listeners for logging
  manager.on('job.added', (event) => {
    console.log(`📝 Job ${event.jobId} added to queue`)
  })

  manager.on('job.started', (event) => {
    console.log(`🚀 Job ${event.jobId} started by worker ${event.workerId}`)
  })

  manager.on('job.completed', (event) => {
    console.log(`✅ Job ${event.jobId} completed by worker ${event.workerId}`)
  })

  manager.on('job.failed', (event) => {
    console.log(`❌ Job ${event.jobId} failed: ${event.data?.error}`)
  })

  manager.on('job.cancelled', (event) => {
    console.log(`🚫 Job ${event.jobId} cancelled: ${event.data?.reason}`)
  })

  manager.on('worker.started', (event) => {
    console.log(`👷 Worker ${event.workerId} started`)
  })

  manager.on('worker.stopped', (event) => {
    console.log(`🛑 Worker ${event.workerId} stopped`)
  })

  manager.on('queue.full', () => {
    console.warn('⚠️ Queue is full!')
  })

  manager.on('queue.empty', () => {
    // Queue is empty - this is normal and doesn't need logging
    // console.log('📭 Queue is empty')
  })

  return manager
}

/**
 * Shutdown the queue system
 */
export async function shutdownQueue(): Promise<void> {
  if (queueManagerInstance) {
    await queueManagerInstance.stop()
    queueManagerInstance = null
  }
}
