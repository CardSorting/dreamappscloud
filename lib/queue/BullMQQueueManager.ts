import { EventEmitter } from 'events'
import { Queue, Worker, Job, QueueEvents } from 'bullmq'
import { getRedisClient, redisConfig } from '@/lib/redis'
import { 
  GenerationJob, 
  JobStatus, 
  JobPriority, 
  QueueStats, 
  QueueConfig, 
  JobEvent, 
  GenerationParams, 
  JobMetadata,
  BullMQJobData,
  BullMQJobOptions,
  BullMQGenerationJob
} from './types'

export class BullMQQueueManager extends EventEmitter {
  private queue: Queue<BullMQJobData>
  private worker: Worker<BullMQJobData>
  private queueEvents: QueueEvents
  private config: QueueConfig
  private isRunning: boolean = false
  private redisConnection: any

  // Statistics tracking
  private stats = {
    totalJobsProcessed: 0,
    totalSuccessfulJobs: 0,
    totalFailedJobs: 0,
    totalCancelledJobs: 0,
    averageWaitTime: 0,
    averageProcessingTime: 0,
    peakQueueSize: 0,
    startTime: new Date()
  }

  constructor(config: Partial<QueueConfig> = {}) {
    super()

    // Default configuration
    this.config = {
      maxQueueSize: config.maxQueueSize || 1000,
      defaultPriority: config.defaultPriority || JobPriority.NORMAL,
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 5000,
      jobTimeout: config.jobTimeout || 300000, // 5 minutes
      cleanupInterval: config.cleanupInterval || 60000, // 1 minute
      persistJobs: true // Always true for Redis-based queue
    }

    // Get Redis connection
    this.redisConnection = getRedisClient()

    // Initialize BullMQ queue with proper Redis configuration
    this.queue = new Queue<BullMQJobData>('image-generation', {
      connection: redisConfig,
      defaultJobOptions: {
        removeOnComplete: 100, // Keep last 100 completed jobs
        removeOnFail: 50, // Keep last 50 failed jobs
        attempts: this.config.maxRetries,
        backoff: {
          type: 'exponential',
          delay: this.config.retryDelay,
        },
      },
    })

    // Initialize worker
    this.worker = new Worker<BullMQJobData>(
      'image-generation',
      async (job: BullMQGenerationJob) => {
        return await this.processJob(job)
      },
      {
        connection: redisConfig,
        concurrency: 2, // Reduced from 3 to 2 to prevent resource contention
        maxStalledCount: 3, // Allow more retries for stalled jobs
        stalledInterval: 60000, // Increased from 30s to 60s
        // Add job processing timeout
        drainDelay: 5000,
        // Remove duplicate maxStalledCount
      }
    )

    // Initialize queue events
    this.queueEvents = new QueueEvents('image-generation', {
      connection: redisConfig,
    })

    this.setupEventListeners()
  }

  /**
   * Start the queue manager
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('📋 BullMQ Queue Manager already running')
      return
    }

    this.isRunning = true
    console.log('🚀 Starting BullMQ Queue Manager...')

    try {
      // Wait for Redis connection with retries
      await this.waitForRedisConnection()
      console.log('✅ Redis connection established')

      // Start processing
      await this.worker.waitUntilReady()
      console.log('✅ BullMQ Worker is ready')

      console.log('✅ BullMQ Queue Manager started successfully')
    } catch (error) {
      console.error('❌ Failed to start BullMQ Queue Manager:', error)
      this.isRunning = false
      throw error
    }
  }

  /**
   * Wait for Redis connection with retries and exponential backoff
   */
  private async waitForRedisConnection(maxRetries: number = 5, baseDelay: number = 1000): Promise<void> {
    for (let i = 0; i < maxRetries; i++) {
      try {
        // Try to connect first if not connected
        if (this.redisConnection.status !== 'ready' && this.redisConnection.status !== 'connecting') {
          await this.redisConnection.connect()
        }

        // Test the connection
        await this.redisConnection.ping()
        return // Connection successful
      } catch (error) {
        const delay = baseDelay * Math.pow(2, i) // Exponential backoff
        console.log(`⏳ Waiting for Redis connection... (attempt ${i + 1}/${maxRetries}) - retrying in ${delay}ms`)

        if (i === maxRetries - 1) {
          console.error(`❌ Failed to connect to Redis after ${maxRetries} attempts:`, error)
          throw new Error(`Failed to connect to Redis after ${maxRetries} attempts: ${error}`)
        }

        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }

  /**
   * Stop the queue manager
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return

    this.isRunning = false
    console.log('🛑 Stopping BullMQ Queue Manager...')

    try {
      // Close worker
      await this.worker.close()
      console.log('✅ Worker closed')

      // Close queue events
      await this.queueEvents.close()
      console.log('✅ Queue events closed')

      // Close queue
      await this.queue.close()
      console.log('✅ Queue closed')

      console.log('✅ BullMQ Queue Manager stopped')
    } catch (error) {
      console.error('❌ Error stopping BullMQ Queue Manager:', error)
      throw error
    }
  }

  /**
   * Add a job to the queue
   */
  async addJob(
    params: GenerationParams,
    metadata: Partial<JobMetadata> = {},
    priority: JobPriority = this.config.defaultPriority
  ): Promise<string> {
    if (!this.isRunning) {
      throw new Error('Queue manager is not running')
    }

    const jobData: BullMQJobData = {
      params,
      metadata: {
        userId: metadata.userId || 'anonymous',
        sessionId: metadata.sessionId,
        isPublic: metadata.isPublic,
        createdAt: new Date(),
        estimatedDuration: this.estimateJobDuration(params)
      } as JobMetadata
    }

    const jobOptions: BullMQJobOptions = {
      priority: this.convertPriorityToBullMQ(priority),
      attempts: this.config.maxRetries,
      backoff: {
        type: 'exponential',
        delay: this.config.retryDelay,
      },
      removeOnComplete: 100,
      removeOnFail: 50,
    }

    try {
      const job = await this.queue.add('generate-image', jobData, jobOptions)
      
      console.log(`📝 Added job ${job.id} to BullMQ queue (priority: ${priority})`)

      // Update peak queue size
      const waiting = await this.queue.getWaiting()
      if (waiting.length > this.stats.peakQueueSize) {
        this.stats.peakQueueSize = waiting.length
      }

      this.emit('job.added', {
        type: 'job.added',
        jobId: job.id!,
        data: { job: this.convertBullMQJobToGenerationJob(job) },
        timestamp: new Date()
      } as JobEvent)

      return job.id!
    } catch (error) {
      console.error('❌ Failed to add job to queue:', error)
      throw error
    }
  }

  /**
   * Get job status
   */
  async getJob(jobId: string): Promise<GenerationJob | null> {
    try {
      const job = await this.queue.getJob(jobId)
      if (!job) return null

      return this.convertBullMQJobToGenerationJob(job)
    } catch (error) {
      console.error(`❌ Error getting job ${jobId}:`, error)
      return null
    }
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string): Promise<boolean> {
    try {
      const job = await this.queue.getJob(jobId)
      if (!job) return false

      await job.remove()
      
      this.stats.totalCancelledJobs++
      
      this.emit('job.cancelled', {
        type: 'job.cancelled',
        jobId,
        timestamp: new Date()
      } as JobEvent)

      console.log(`🚫 Job ${jobId} cancelled`)
      return true
    } catch (error) {
      console.error(`❌ Error cancelling job ${jobId}:`, error)
      return false
    }
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<QueueStats> {
    try {
      const waiting = await this.queue.getWaiting()
      const active = await this.queue.getActive()
      const completed = await this.queue.getCompleted()
      const failed = await this.queue.getFailed()

      return {
        totalJobs: this.stats.totalJobsProcessed,
        pendingJobs: waiting.length,
        processingJobs: active.length,
        completedJobs: completed.length,
        failedJobs: failed.length,
        cancelledJobs: this.stats.totalCancelledJobs,
        averageWaitTime: this.stats.averageWaitTime,
        averageProcessingTime: this.stats.averageProcessingTime,
        throughput: this.calculateThroughput(),
        activeWorkers: active.length,
        totalWorkers: 3 // Our concurrency setting
      }
    } catch (error) {
      console.error('❌ Error getting queue stats:', error)
      return {
        totalJobs: 0,
        pendingJobs: 0,
        processingJobs: 0,
        completedJobs: 0,
        failedJobs: 0,
        cancelledJobs: 0,
        averageWaitTime: 0,
        averageProcessingTime: 0,
        throughput: 0,
        activeWorkers: 0,
        totalWorkers: 0
      }
    }
  }

  /**
   * Get queue health
   */
  async getHealth(): Promise<{ healthy: boolean; issues: string[] }> {
    const issues: string[] = []

    try {
      if (!this.isRunning) {
        issues.push('Queue manager is not running')
      }

      // Test Redis connection
      await this.redisConnection.ping()
      
      const stats = await this.getStats()
      
      if (stats.failedJobs > stats.completedJobs && stats.totalJobs > 10) {
        issues.push(`High failure rate: ${stats.failedJobs}/${stats.totalJobs} jobs failed`)
      }

      if (stats.pendingJobs > 100) {
        issues.push(`High queue backlog: ${stats.pendingJobs} pending jobs`)
      }

    } catch (error) {
      issues.push(`Redis connection error: ${error}`)
    }

    return {
      healthy: issues.length === 0,
      issues
    }
  }

  /**
   * Get estimated wait time for a job
   */
  getEstimatedWaitTime(jobId: string): number {
    // Simple estimation based on queue size and average processing time
    return this.stats.averageProcessingTime * this.stats.peakQueueSize
  }

  /**
   * Process a job (called by BullMQ worker)
   */
  private async processJob(job: BullMQGenerationJob): Promise<any> {
    const startTime = Date.now()
    
    try {
      console.log(`🎯 Processing job ${job.id}`)
      
      this.emit('job.started', {
        type: 'job.started',
        jobId: job.id!,
        timestamp: new Date()
      } as JobEvent)

      // Use the DreamFast bridge directly (same logic as in Worker.ts)
      const { dreamfastBridge } = await import('../dreamfastBridge')
      
      const result = await dreamfastBridge.generateImage({
        prompt: job.data.params.prompt,
        negativePrompt: job.data.params.negativePrompt,
        width: job.data.params.width || 512,
        height: job.data.params.height || 512,
        samplingMethod: job.data.params.samplingMethod || 'Euler a',
        samplingSteps: job.data.params.samplingSteps || 20,
        cfgScale: job.data.params.cfgScale || 7,
        seed: job.data.params.seed,
        modelName: job.data.params.model
      })
      
      const processingTime = Date.now() - startTime
      this.updateProcessingStats(processingTime, true)

      if (result.success) {
        // Save to database using the same logic as the original queue system
        await this.saveJobToDatabase(job, result)

        this.emit('job.completed', {
          type: 'job.completed',
          jobId: job.id!,
          data: { result },
          timestamp: new Date()
        } as JobEvent)

        console.log(`✅ Job ${job.id} completed in ${processingTime}ms`)
        return result
      } else {
        throw new Error(result.error || 'Generation failed')
      }

    } catch (error) {
      const processingTime = Date.now() - startTime
      this.updateProcessingStats(processingTime, false)

      this.emit('job.failed', {
        type: 'job.failed',
        jobId: job.id!,
        data: { error: error instanceof Error ? error.message : 'Unknown error' },
        timestamp: new Date()
      } as JobEvent)

      console.error(`❌ Job ${job.id} failed:`, error)
      throw error
    }
  }

  /**
   * Setup event listeners for BullMQ
   */
  private setupEventListeners(): void {
    // Worker events
    this.worker.on('completed', (job) => {
      console.log(`✅ Job ${job.id} completed`)
      this.stats.totalSuccessfulJobs++
    })

    this.worker.on('failed', (job, err) => {
      console.error(`❌ Job ${job?.id} failed:`, err)
      this.stats.totalFailedJobs++
    })

    this.worker.on('progress', (job, progress) => {
      this.emit('job.progress', {
        type: 'job.progress',
        jobId: job.id!,
        data: { progress },
        timestamp: new Date()
      } as JobEvent)
    })

    // Queue events
    this.queueEvents.on('waiting', ({ jobId }) => {
      console.log(`⏳ Job ${jobId} is waiting`)
    })

    this.queueEvents.on('active', ({ jobId }) => {
      console.log(`🎯 Job ${jobId} started processing`)
    })

    this.queueEvents.on('completed', ({ jobId }) => {
      console.log(`✅ Job ${jobId} completed`)
    })

    this.queueEvents.on('failed', ({ jobId, failedReason }) => {
      console.error(`❌ Job ${jobId} failed: ${failedReason}`)
    })
  }

  /**
   * Convert JobPriority to BullMQ priority (higher number = higher priority)
   */
  private convertPriorityToBullMQ(priority: JobPriority): number {
    // BullMQ uses higher numbers for higher priority
    return priority
  }

  /**
   * Convert BullMQ job to GenerationJob format
   */
  private convertBullMQJobToGenerationJob(bullmqJob: BullMQGenerationJob): GenerationJob {
    const state = bullmqJob.opts?.delay ? 'delayed' : 'waiting'
    let status: JobStatus = JobStatus.PENDING

    if (bullmqJob.processedOn) {
      status = bullmqJob.finishedOn ? JobStatus.COMPLETED : JobStatus.PROCESSING
    }
    if (bullmqJob.failedReason) {
      status = JobStatus.FAILED
    }

    return {
      id: bullmqJob.id!,
      status,
      priority: (bullmqJob.opts?.priority as JobPriority) || JobPriority.NORMAL,
      params: bullmqJob.data.params,
      metadata: bullmqJob.data.metadata,
      result: bullmqJob.returnvalue,
      retryCount: bullmqJob.attemptsMade,
      maxRetries: bullmqJob.opts?.attempts || this.config.maxRetries
    }
  }

  /**
   * Update processing statistics
   */
  private updateProcessingStats(processingTime: number, success: boolean): void {
    this.stats.totalJobsProcessed++
    
    if (success) {
      this.stats.totalSuccessfulJobs++
    } else {
      this.stats.totalFailedJobs++
    }

    // Update average processing time
    this.stats.averageProcessingTime = 
      (this.stats.averageProcessingTime * (this.stats.totalJobsProcessed - 1) + processingTime) / 
      this.stats.totalJobsProcessed
  }

  /**
   * Calculate throughput (jobs per minute)
   */
  private calculateThroughput(): number {
    const runtimeMinutes = (Date.now() - this.stats.startTime.getTime()) / (1000 * 60)
    return runtimeMinutes > 0 ? this.stats.totalJobsProcessed / runtimeMinutes : 0
  }

  /**
   * Save completed job to database
   */
  private async saveJobToDatabase(job: BullMQGenerationJob, result: any): Promise<void> {
    try {
      // Import database utilities
      const { db } = await import('@/db')
      const { generatedImages } = await import('@/db/schema')
      const crypto = await import('crypto')

      // Extract filename from the generated path
      const filename = result.imagePath!.split('/').pop() || `generated_${Date.now()}.png`
      
      // Convert absolute path to public path for serving
      const publicPath = result.imagePath!.replace(process.cwd() + '/public', '')

      const imageId = crypto.randomUUID()
      
      // Save to database
      await db.insert(generatedImages).values({
        id: imageId,
        userId: job.data.metadata.userId,
        prompt: job.data.params.prompt,
        negativePrompt: job.data.params.negativePrompt,
        imagePath: publicPath,
        filename,
        model: job.data.params.model || 'GALFreak', // Use actual fallback model
        width: job.data.params.width || 512,
        height: job.data.params.height || 512,
        samplingMethod: job.data.params.samplingMethod || 'Euler a',
        samplingSteps: job.data.params.samplingSteps || 20,
        cfgScale: job.data.params.cfgScale || 7,
        seed: job.data.params.seed,
        isPublic: job.data.metadata.isPublic || true,
      })

      console.log(`💾 Job ${job.id} result saved to database with ID ${imageId}`)
    } catch (error) {
      console.error(`❌ Failed to save job ${job.id} to database:`, error)
      // Don't throw - the job still completed successfully
    }
  }

  /**
   * Estimate job duration based on parameters
   */
  private estimateJobDuration(params: GenerationParams): number {
    // Simple estimation based on image dimensions and steps
    const baseTime = 30000 // 30 seconds base
    const dimensionFactor = (params.width || 512) * (params.height || 512) / (512 * 512)
    const stepsFactor = (params.samplingSteps || 20) / 20
    
    return Math.round(baseTime * dimensionFactor * stepsFactor)
  }

  /**
   * Get jobs by status
   */
  async getJobsByStatus(status: JobStatus): Promise<GenerationJob[]> {
    try {
      let jobs: BullMQGenerationJob[] = []

      switch (status) {
        case JobStatus.PENDING:
          jobs = await this.queue.getWaiting()
          break
        case JobStatus.PROCESSING:
          jobs = await this.queue.getActive()
          break
        case JobStatus.COMPLETED:
          jobs = await this.queue.getCompleted()
          break
        case JobStatus.FAILED:
          jobs = await this.queue.getFailed()
          break
      }

      return jobs.map(job => this.convertBullMQJobToGenerationJob(job))
    } catch (error) {
      console.error(`❌ Error getting jobs by status ${status}:`, error)
      return []
    }
  }

  /**
   * Get jobs by user ID
   */
  async getJobsByUser(userId: string): Promise<GenerationJob[]> {
    try {
      // Get jobs from all states
      const [waiting, active, completed, failed] = await Promise.all([
        this.queue.getWaiting(),
        this.queue.getActive(),
        this.queue.getCompleted(),
        this.queue.getFailed()
      ])

      const allJobs = [...waiting, ...active, ...completed, ...failed]
      
      // Filter by user ID and convert to GenerationJob format
      return allJobs
        .filter(job => job.data.metadata.userId === userId)
        .map(job => this.convertBullMQJobToGenerationJob(job))
    } catch (error) {
      console.error(`❌ Error getting jobs for user ${userId}:`, error)
      return []
    }
  }

  /**
   * Clean up old jobs
   */
  async cleanupJobs(): Promise<void> {
    try {
      // Clean completed jobs older than 24 hours
      await this.queue.clean(24 * 60 * 60 * 1000, 'completed')
      
      // Clean failed jobs older than 7 days
      await this.queue.clean(7 * 24 * 60 * 60 * 1000, 'failed')
      
      console.log('🧹 Old jobs cleaned up')
    } catch (error) {
      console.error('❌ Error cleaning up jobs:', error)
    }
  }
}
