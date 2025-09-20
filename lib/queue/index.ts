// Queue system exports
export { QueueManager } from './QueueManager'
export { Worker } from './Worker'
export { WorkerPool } from './WorkerPool'
export { PriorityQueue } from './PriorityQueue'

export * from './types'

// Singleton queue manager instance
import { BullMQQueueManager } from './BullMQQueueManager'
import { JobPriority } from './types'

let queueManagerInstance: BullMQQueueManager | null = null

/**
 * Get or create the singleton BullMQ queue manager instance
 */
export function getQueueManager(): BullMQQueueManager {
  if (!queueManagerInstance) {
    queueManagerInstance = new BullMQQueueManager({
      maxQueueSize: 500,
      defaultPriority: JobPriority.NORMAL,
      maxRetries: 3,
      retryDelay: 5000,
      jobTimeout: 300000, // 5 minutes
      cleanupInterval: 300000, // 5 minutes
      persistJobs: true // Always true for Redis-based queue
    })

    // Auto-start the queue manager
    queueManagerInstance.start().catch(error => {
      console.error('Failed to start BullMQ queue manager:', error)
    })

    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('Received SIGINT, shutting down BullMQ queue manager...')
      if (queueManagerInstance) {
        await queueManagerInstance.stop()
        process.exit(0)
      }
    })

    process.on('SIGTERM', async () => {
      console.log('Received SIGTERM, shutting down BullMQ queue manager...')
      if (queueManagerInstance) {
        await queueManagerInstance.stop()
        process.exit(0)
      }
    })
  }

  return queueManagerInstance
}

/**
 * Initialize the queue system
 */
export async function initializeQueue(): Promise<BullMQQueueManager> {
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
    console.log('📭 Queue is empty')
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
