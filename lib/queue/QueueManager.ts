import { EventEmitter } from 'events'
import { GenerationJob, JobStatus, JobPriority, QueueStats, QueueConfig, JobEvent, GenerationParams, JobMetadata } from './types'
import { PriorityQueue } from './PriorityQueue'

export class QueueManager extends EventEmitter {
  private queue: PriorityQueue
  private workerPool: any = null
  private config: QueueConfig
  private jobs: Map<string, GenerationJob> = new Map()
  private cleanupInterval?: NodeJS.Timeout
  private statsInterval?: NodeJS.Timeout
  private isRunning: boolean = false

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
      persistJobs: config.persistJobs || false
    }

    this.queue = new PriorityQueue(this.config.maxQueueSize)
    this.initializeWorkerPool()

  }

  /**
   * Initialize worker pool
   */
  private initializeWorkerPool(): void {
    // Import WorkerPool synchronously to avoid module resolution issues
    // The WorkerPool will be created when start() is called
    this.setupEventListeners()
  }

  /**
   * Start the queue manager
   */
  async start(): Promise<void> {
    if (this.isRunning) return

    this.isRunning = true
    console.log('🚀 Starting Queue Manager...')

    // Initialize worker pool if not already done
    if (!this.workerPool) {
      try {
        // Use require to avoid TypeScript module resolution issues
        const WorkerPoolModule = require('./WorkerPool')
        const WorkerPoolClass = WorkerPoolModule.WorkerPool
        this.workerPool = new WorkerPoolClass({
          minWorkers: 1,
          maxWorkers: 3,
          idleTimeout: 300000, // 5 minutes
          maxJobsPerWorker: 100,
          healthCheckInterval: 30000 // 30 seconds
        })
        // Setup event listeners after worker pool is created
        this.setupEventListeners()
      } catch (error) {
        console.error('Failed to load WorkerPool:', error)
        throw new Error('Failed to initialize worker pool')
      }
    }

    // Start worker pool
    await this.workerPool.start()

    // Start cleanup and stats intervals
    this.startCleanupInterval()
    this.startStatsInterval()

    // Start processing loop
    this.processQueue()

    this.emit('manager.started', {
      type: 'manager.started' as any,
      timestamp: new Date()
    })

    console.log('✅ Queue Manager started successfully')
  }

  /**
   * Stop the queue manager
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return

    this.isRunning = false
    console.log('🛑 Stopping Queue Manager...')

    // Stop intervals
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
    if (this.statsInterval) {
      clearInterval(this.statsInterval)
    }

    // Stop worker pool
    await this.workerPool.stop()

    // Cancel all pending jobs
    this.cancelAllPendingJobs('Queue manager stopped')

    this.emit('manager.stopped', {
      type: 'manager.stopped' as any,
      timestamp: new Date()
    })

    console.log('✅ Queue Manager stopped')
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

    if (this.queue.isFull()) {
      this.emit('queue.full', {
        type: 'queue.full',
        timestamp: new Date()
      })
      throw new Error('Queue is full')
    }

    // Generate unique job ID
    const jobId = this.generateJobId()

    // Create job
    const job: GenerationJob = {
      id: jobId,
      status: JobStatus.PENDING,
      priority,
      params,
      metadata: {
        userId: metadata.userId || 'anonymous',
        sessionId: metadata.sessionId,
        isPublic: metadata.isPublic,
        createdAt: new Date(),
        estimatedDuration: this.estimateJobDuration(params)
      } as JobMetadata,
      retryCount: 0,
      maxRetries: this.config.maxRetries
    }

    // Add to queue and job map
    const added = this.queue.enqueue(job)
    if (!added) {
      throw new Error('Failed to add job to queue')
    }

    this.jobs.set(jobId, job)

    // Update peak queue size
    if (this.queue.size() > this.stats.peakQueueSize) {
      this.stats.peakQueueSize = this.queue.size()
    }

    this.emit('job.added', {
      type: 'job.added',
      jobId,
      data: { job },
      timestamp: new Date()
    } as JobEvent)

    console.log(`📝 Added job ${jobId} to queue (priority: ${priority}, queue size: ${this.queue.size()})`)

    // Trigger queue processing
    this.processQueue()

    return jobId
  }

  /**
   * Get job status
   */
  getJob(jobId: string): GenerationJob | null {
    return this.jobs.get(jobId) || null
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string, reason: string = 'Cancelled by user'): Promise<boolean> {
    const job = this.jobs.get(jobId)
    if (!job) return false

    if (job.status === JobStatus.PROCESSING) {
      // Job is being processed by a worker
      const worker = this.workerPool.getWorkerByJobId(jobId)
      if (worker) {
        // Worker will handle the cancellation
        worker.stop()
        worker.start()
      }
    } else if (job.status === JobStatus.PENDING) {
      // Job is still in queue
      this.queue.removeJob(jobId)
      job.status = JobStatus.CANCELLED
      job.result = {
        success: false,
        error: reason
      }
      job.metadata.completedAt = new Date()

      this.stats.totalCancelledJobs++

      this.emit('job.cancelled', {
        type: 'job.cancelled',
        jobId,
        data: { reason },
        timestamp: new Date()
      } as JobEvent)
    }

    return true
  }

  /**
   * Update job priority
   */
  updateJobPriority(jobId: string, newPriority: JobPriority): boolean {
    const job = this.jobs.get(jobId)
    if (!job || job.status !== JobStatus.PENDING) {
      return false
    }

    return this.queue.updateJobPriority(jobId, newPriority)
  }

  /**
   * Get queue statistics
   */
  getStats(): QueueStats {
    const queueStats = this.queue.getStats()
    const workerStats = this.workerPool.getStats()

    return {
      totalJobs: this.jobs.size,
      pendingJobs: queueStats.pending,
      processingJobs: queueStats.processing,
      completedJobs: this.stats.totalSuccessfulJobs,
      failedJobs: this.stats.totalFailedJobs,
      cancelledJobs: this.stats.totalCancelledJobs,
      averageWaitTime: this.stats.averageWaitTime,
      averageProcessingTime: this.stats.averageProcessingTime,
      throughput: this.calculateThroughput(),
      activeWorkers: workerStats.activeWorkers,
      totalWorkers: workerStats.totalWorkers
    }
  }

  /**
   * Get jobs by user
   */
  getJobsByUser(userId: string): GenerationJob[] {
    return Array.from(this.jobs.values()).filter(job => job.metadata.userId === userId)
  }

  /**
   * Get jobs by status
   */
  getJobsByStatus(status: JobStatus): GenerationJob[] {
    return Array.from(this.jobs.values()).filter(job => job.status === status)
  }

  /**
   * Main queue processing loop
   */
  private async processQueue(): Promise<void> {
    if (!this.isRunning) return

    while (this.isRunning && !this.queue.isEmpty()) {
      const availableWorker = this.workerPool.getAvailableWorker()
      if (!availableWorker) {
        // No workers available, wait and try again
        setTimeout(() => this.processQueue(), 1000)
        break
      }

      const job = this.queue.dequeue()
      if (!job) break

      try {
        // Assign job to worker
        await availableWorker.processJob(job)
      } catch (error) {
        console.error(`Failed to assign job ${job.id} to worker:`, error)
        
        // Return job to queue for retry if possible
        if (job.retryCount < job.maxRetries) {
          job.retryCount++
          job.status = JobStatus.PENDING
          setTimeout(() => {
            this.queue.enqueue(job)
            this.processQueue()
          }, this.config.retryDelay)
        } else {
          // Max retries reached, mark as failed
          job.status = JobStatus.FAILED
          job.result = {
            success: false,
            error: 'Max retries exceeded'
          }
          job.metadata.completedAt = new Date()
          this.stats.totalFailedJobs++
        }
      }
    }

    // Check if queue is empty
    if (this.queue.isEmpty() && this.isRunning) {
      this.emit('queue.empty', {
        type: 'queue.empty',
        timestamp: new Date()
      })
    }
  }

  /**
   * Setup event listeners for workers and jobs
   */
  private setupEventListeners(): void {
    // This will be called after workerPool is initialized
    if (!this.workerPool) return

    // Worker events
    this.workerPool.on('worker.started', (event: JobEvent) => this.emit('worker.started', event))
    this.workerPool.on('worker.stopped', (event: JobEvent) => this.emit('worker.stopped', event))
    this.workerPool.on('worker.idle', (event: JobEvent) => {
      this.emit('worker.idle', event)
      // Try to process more jobs when worker becomes idle
      this.processQueue()
    })
    this.workerPool.on('worker.busy', (event: JobEvent) => this.emit('worker.busy', event))

    // Job events
    this.workerPool.on('job.started', (event: JobEvent) => this.emit('job.started', event))
    this.workerPool.on('job.progress', (event: JobEvent) => this.emit('job.progress', event))
    this.workerPool.on('job.completed', async (event: JobEvent) => {
      this.stats.totalSuccessfulJobs++
      this.updateAverageProcessingTime(event.data?.stats?.totalTime || 0)
      
      // Save completed job to database
      if (event.jobId) {
        await this.saveCompletedJobToDatabase(event.jobId)
      }
      
      this.emit('job.completed', event)
    })
    this.workerPool.on('job.failed', (event: JobEvent) => {
      this.stats.totalFailedJobs++
      this.emit('job.failed', event)
    })
    this.workerPool.on('job.cancelled', (event: JobEvent) => {
      this.stats.totalCancelledJobs++
      this.emit('job.cancelled', event)
    })
  }

  /**
   * Start cleanup interval to remove old completed jobs
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldJobs()
    }, this.config.cleanupInterval)
  }

  /**
   * Start statistics update interval
   */
  private startStatsInterval(): void {
    this.statsInterval = setInterval(() => {
      this.updateStats()
    }, 10000) // Update every 10 seconds
  }

  /**
   * Clean up old completed jobs
   */
  private cleanupOldJobs(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000) // 24 hours ago
    let cleaned = 0

    for (const [jobId, job] of this.jobs.entries()) {
      if (
        (job.status === JobStatus.COMPLETED || 
         job.status === JobStatus.FAILED || 
         job.status === JobStatus.CANCELLED) &&
        job.metadata.completedAt &&
        job.metadata.completedAt.getTime() < cutoffTime
      ) {
        this.jobs.delete(jobId)
        cleaned++
      }
    }

    if (cleaned > 0) {
      console.log(`🧹 Cleaned up ${cleaned} old jobs`)
    }
  }

  /**
   * Update statistics
   */
  private updateStats(): void {
    // Update average wait time
    const pendingJobs = this.getJobsByStatus(JobStatus.PENDING)
    if (pendingJobs.length > 0) {
      const totalWaitTime = pendingJobs.reduce((sum, job) => {
        return sum + (Date.now() - job.metadata.createdAt.getTime())
      }, 0)
      this.stats.averageWaitTime = totalWaitTime / pendingJobs.length
    }
  }

  /**
   * Update average processing time
   */
  private updateAverageProcessingTime(newTime: number): void {
    const totalJobs = this.stats.totalJobsProcessed
    if (totalJobs === 0) {
      this.stats.averageProcessingTime = newTime
    } else {
      this.stats.averageProcessingTime = 
        (this.stats.averageProcessingTime * totalJobs + newTime) / (totalJobs + 1)
    }
    this.stats.totalJobsProcessed++
  }

  /**
   * Calculate throughput (jobs per minute)
   */
  private calculateThroughput(): number {
    const runtimeMinutes = (Date.now() - this.stats.startTime.getTime()) / 60000
    if (runtimeMinutes < 1) return 0
    return this.stats.totalJobsProcessed / runtimeMinutes
  }

  /**
   * Cancel all pending jobs
   */
  private cancelAllPendingJobs(reason: string): void {
    const pendingJobs = this.getJobsByStatus(JobStatus.PENDING)
    pendingJobs.forEach(job => {
      this.cancelJob(job.id, reason)
    })
  }

  /**
   * Generate unique job ID
   */
  private generateJobId(): string {
    return `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Estimate job duration based on parameters
   */
  private estimateJobDuration(params: GenerationParams): number {
    // Base time in milliseconds
    let estimatedTime = 30000 // 30 seconds base

    // Adjust based on image size
    const pixels = (params.width || 512) * (params.height || 512)
    const basePixels = 512 * 512
    estimatedTime *= (pixels / basePixels)

    // Adjust based on sampling steps
    const steps = params.samplingSteps || 20
    estimatedTime *= (steps / 20)

    // Add some buffer
    return Math.round(estimatedTime * 1.2)
  }

  /**
   * Get estimated wait time for a job
   */
  getEstimatedWaitTime(jobId: string): number {
    return this.queue.getEstimatedWaitTime(jobId, this.stats.averageProcessingTime)
  }

  /**
   * Save completed job to database
   */
  private async saveCompletedJobToDatabase(jobId: string): Promise<void> {
    try {
      const job = this.jobs.get(jobId)
      if (!job || job.status !== JobStatus.COMPLETED || !job.result?.success || !job.result.imagePath) {
        return
      }

      // Import database modules dynamically to avoid circular dependencies
      const { db } = await import('@/db')
      const { generatedImages } = await import('@/db/schema')
      const { eq } = await import('drizzle-orm')

      // Check if image already exists in database
      const existingImage = await db
        .select()
        .from(generatedImages)
        .where(eq(generatedImages.id, jobId))
        .limit(1)

      if (existingImage.length === 0) {
        // Extract filename from the generated path
        const filename = job.result.imagePath.split('/').pop() || `generated_${Date.now()}.png`
        
        // Convert absolute path to public path for serving
        const publicPath = job.result.imagePath.replace(process.cwd() + '/public', '')

        // Save to database
        await db.insert(generatedImages).values({
          id: jobId,
          userId: job.metadata.userId,
          prompt: job.params.prompt,
          negativePrompt: job.params.negativePrompt,
          imagePath: publicPath,
          filename,
          model: job.params.model || 'GALFreak', // Use actual fallback model
          width: job.params.width || 512,
          height: job.params.height || 512,
          samplingMethod: job.params.samplingMethod || 'Euler a',
          samplingSteps: job.params.samplingSteps || 20,
          cfgScale: job.params.cfgScale || 7,
          seed: job.params.seed,
          isPublic: job.metadata.isPublic || true,
        })

        console.log(`💾 Saved completed job ${jobId} to database`)
      }
    } catch (error) {
      console.error(`Failed to save job ${jobId} to database:`, error)
      // Don't throw - we don't want to fail the job completion process
    }
  }

  /**
   * Get queue health status
   */
  getHealth(): { healthy: boolean; issues: string[] } {
    const issues: string[] = []
    
    if (!this.isRunning) {
      issues.push('Queue manager is not running')
    }
    
    if (this.queue.size() > this.config.maxQueueSize * 0.9) {
      issues.push('Queue is nearly full')
    }
    
    const workerHealth = this.workerPool.getHealth()
    if (!workerHealth.healthy) {
      issues.push(...workerHealth.issues)
    }
    
    return {
      healthy: issues.length === 0,
      issues
    }
  }
}
