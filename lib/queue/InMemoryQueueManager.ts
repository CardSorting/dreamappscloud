import { EventEmitter } from 'events'
import { 
  GenerationJob, 
  JobStatus, 
  JobPriority, 
  QueueStats, 
  QueueConfig, 
  JobEvent, 
  GenerationParams, 
  JobMetadata
} from './types'
import { PriorityQueue } from './PriorityQueue'
import { WorkerPool } from './WorkerPool'
import crypto from 'crypto'

export class InMemoryQueueManager extends EventEmitter {
  private queue: PriorityQueue
  private workerPool: WorkerPool
  private config: QueueConfig
  private jobs: Map<string, GenerationJob> = new Map()
  private completedJobs: Map<string, GenerationJob> = new Map()
  private failedJobs: Map<string, GenerationJob> = new Map()
  private cleanupInterval?: NodeJS.Timeout
  private statsInterval?: NodeJS.Timeout
  private processInterval?: NodeJS.Timeout
  private isRunning: boolean = false
  private isProcessing: boolean = false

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
      persistJobs: false // Always false for in-memory queue
    }

    this.queue = new PriorityQueue(this.config.maxQueueSize)
    this.workerPool = new WorkerPool({
      minWorkers: 1,
      maxWorkers: 3,
      idleTimeout: 300000, // 5 minutes
      maxJobsPerWorker: 100,
      healthCheckInterval: 30000, // 30 seconds
      inactivityThreshold: 1800000, // 30 minutes
      maxMemoryUsage: 1000 // 1GB
    })

    this.setupEventListeners()
  }

  /**
   * Start the queue manager
   */
  async start(): Promise<void> {
    if (this.isRunning) return

    this.isRunning = true
    console.log('🚀 Starting In-Memory Queue Manager...')

    // Start worker pool
    await this.workerPool.start()

    // Start cleanup and stats intervals
    this.startCleanupInterval()
    this.startStatsInterval()

    // Start processing loop
    this.startProcessingLoop()

    this.emit('manager.started', {
      type: 'manager.started' as any,
      timestamp: new Date()
    })

    console.log('✅ In-Memory Queue Manager started successfully')
  }

  /**
   * Stop the queue manager
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return

    this.isRunning = false
    console.log('🛑 Stopping In-Memory Queue Manager...')

    // Clear intervals
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
    if (this.statsInterval) {
      clearInterval(this.statsInterval)
    }
    if (this.processInterval) {
      clearInterval(this.processInterval)
    }

    // Stop worker pool
    await this.workerPool.stop()

    // Cancel all pending jobs
    const pendingJobs = Array.from(this.jobs.values()).filter(job => 
      job.status === JobStatus.PENDING || job.status === JobStatus.PROCESSING
    )

    for (const job of pendingJobs) {
      await this.cancelJob(job.id, 'Queue manager shutting down')
    }

    this.emit('manager.stopped', {
      type: 'manager.stopped' as any,
      timestamp: new Date()
    })

    console.log('✅ In-Memory Queue Manager stopped')
  }

  /**
   * Add a job to the queue
   */
  async addJob(
    params: GenerationParams,
    metadata: Omit<JobMetadata, 'createdAt'>,
    priority: JobPriority = this.config.defaultPriority
  ): Promise<string> {
    if (!this.isRunning) {
      throw new Error('Queue manager is not running')
    }

    if (this.queue.isFull()) {
      throw new Error('Queue is full')
    }

    const jobId = crypto.randomUUID()
    const job: GenerationJob = {
      id: jobId,
      status: JobStatus.PENDING,
      priority,
      params,
      metadata: {
        ...metadata,
        createdAt: new Date()
      },
      retryCount: 0,
      maxRetries: this.config.maxRetries
    }

    // Add to jobs map and queue
    this.jobs.set(jobId, job)
    
    if (!this.queue.enqueue(job)) {
      this.jobs.delete(jobId)
      throw new Error('Failed to enqueue job')
    }

    // Update peak queue size
    const currentSize = this.queue.size()
    if (currentSize > this.stats.peakQueueSize) {
      this.stats.peakQueueSize = currentSize
    }

    this.emit('job.added', {
      type: 'job.added',
      jobId,
      timestamp: new Date()
    })

    console.log(`📝 Job ${jobId} added to in-memory queue (priority: ${priority})`)
    return jobId
  }

  /**
   * Get job by ID
   */
  async getJob(jobId: string): Promise<GenerationJob | null> {
    // Check active jobs first
    const job = this.jobs.get(jobId)
    if (job) return { ...job }

    // Check completed jobs
    const completedJob = this.completedJobs.get(jobId)
    if (completedJob) return { ...completedJob }

    // Check failed jobs
    const failedJob = this.failedJobs.get(jobId)
    if (failedJob) return { ...failedJob }

    return null
  }

  /**
   * Get jobs by user ID
   */
  async getJobsByUser(userId: string): Promise<GenerationJob[]> {
    const allJobs: GenerationJob[] = []
    
    // Get from active jobs
    for (const job of this.jobs.values()) {
      if (job.metadata.userId === userId) {
        allJobs.push({ ...job })
      }
    }

    // Get from completed jobs
    for (const job of this.completedJobs.values()) {
      if (job.metadata.userId === userId) {
        allJobs.push({ ...job })
      }
    }

    // Get from failed jobs
    for (const job of this.failedJobs.values()) {
      if (job.metadata.userId === userId) {
        allJobs.push({ ...job })
      }
    }

    return allJobs.sort((a, b) => b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime())
  }

  /**
   * Get jobs by status
   */
  async getJobsByStatus(status: JobStatus): Promise<GenerationJob[]> {
    const jobs: GenerationJob[] = []

    if (status === JobStatus.COMPLETED) {
      return Array.from(this.completedJobs.values()).map(job => ({ ...job }))
    }

    if (status === JobStatus.FAILED) {
      return Array.from(this.failedJobs.values()).map(job => ({ ...job }))
    }

    // For pending and processing jobs, check active jobs
    for (const job of this.jobs.values()) {
      if (job.status === status) {
        jobs.push({ ...job })
      }
    }

    return jobs
  }

  /**
   * Cancel a job
   */
  async cancelJob(jobId: string, reason: string = 'User requested'): Promise<boolean> {
    const job = this.jobs.get(jobId)
    if (!job) return false

    if (job.status === JobStatus.COMPLETED || job.status === JobStatus.FAILED) {
      return false // Cannot cancel completed/failed jobs
    }

    if (job.status === JobStatus.PROCESSING) {
      // Try to cancel with worker
      const worker = this.workerPool.getWorkerByJobId(jobId)
      if (worker) {
        // Worker will handle the cancellation through its event system
        console.log(`🚫 Requesting worker to cancel job ${jobId}`)
      }
    }

    // Update job status
    job.status = JobStatus.CANCELLED
    job.result = {
      success: false,
      error: `Job cancelled: ${reason}`
    }
    job.metadata.completedAt = new Date()

    // Remove from queue if still there
    this.queue.removeJob(jobId)

    // Move to failed jobs for history
    this.jobs.delete(jobId)
    this.failedJobs.set(jobId, job)

    this.stats.totalCancelledJobs++

    this.emit('job.cancelled', {
      type: 'job.cancelled',
      jobId,
      data: { reason },
      timestamp: new Date()
    })

    console.log(`🚫 Job ${jobId} cancelled: ${reason}`)
    return true
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<QueueStats> {
    const queueStats = this.queue.getStats()
    const workerStats = this.workerPool.getStats()

    return {
      totalJobs: this.jobs.size + this.completedJobs.size + this.failedJobs.size,
      pendingJobs: queueStats.pending,
      processingJobs: queueStats.processing,
      completedJobs: this.completedJobs.size,
      failedJobs: this.failedJobs.size,
      cancelledJobs: this.stats.totalCancelledJobs,
      averageWaitTime: this.stats.averageWaitTime,
      averageProcessingTime: this.stats.averageProcessingTime,
      throughput: this.calculateThroughput(),
      activeWorkers: workerStats.activeWorkers,
      totalWorkers: workerStats.totalWorkers
    }
  }

  /**
   * Get estimated wait time for a job
   */
  getEstimatedWaitTime(jobId: string): number {
    return this.queue.getEstimatedWaitTime(jobId, this.stats.averageProcessingTime || 30000)
  }

  /**
   * Get health status
   */
  async getHealth(): Promise<{ healthy: boolean; issues: string[] }> {
    const issues: string[] = []

    if (!this.isRunning) {
      issues.push('Queue manager is not running')
    }

    const workerHealth = this.workerPool.getHealth()
    if (!workerHealth.healthy) {
      issues.push(...workerHealth.issues)
    }

    if (this.queue.size() >= this.config.maxQueueSize * 0.9) {
      issues.push('Queue is nearly full')
    }

    const stats = await this.getStats()
    if (stats.failedJobs > stats.completedJobs && stats.totalJobs > 10) {
      issues.push('High failure rate detected')
    }

    return {
      healthy: issues.length === 0,
      issues
    }
  }

  /**
   * Setup event listeners for worker pool
   */
  private setupEventListeners(): void {
    // Forward worker pool events
    this.workerPool.on('worker.started', (event) => this.emit('worker.started', event))
    this.workerPool.on('worker.stopped', (event) => this.emit('worker.stopped', event))
    this.workerPool.on('worker.idle', (event) => this.emit('worker.idle', event))
    this.workerPool.on('worker.busy', (event) => this.emit('worker.busy', event))

    // Handle job events from workers
    this.workerPool.on('job.started', (event) => {
      const job = this.jobs.get(event.jobId!)
      if (job) {
        job.status = JobStatus.PROCESSING
        job.metadata.startedAt = new Date()
      }
      this.emit('job.started', event)
    })

    this.workerPool.on('job.completed', (event) => {
      const job = this.jobs.get(event.jobId!)
      if (job) {
        job.status = JobStatus.COMPLETED
        job.metadata.completedAt = new Date()
        
        if (job.metadata.startedAt) {
          const processingTime = job.metadata.completedAt.getTime() - job.metadata.startedAt.getTime()
          job.metadata.actualDuration = processingTime
          this.updateAverageProcessingTime(processingTime)
        }

        // Move to completed jobs
        this.jobs.delete(job.id)
        this.completedJobs.set(job.id, job)
        this.stats.totalSuccessfulJobs++
      }
      this.emit('job.completed', event)
    })

    this.workerPool.on('job.failed', (event) => {
      const job = this.jobs.get(event.jobId!)
      if (job) {
        job.status = JobStatus.FAILED
        job.metadata.completedAt = new Date()

        // Check if we should retry
        if (job.retryCount < job.maxRetries) {
          job.retryCount++
          job.status = JobStatus.PENDING
          console.log(`🔄 Retrying job ${job.id} (attempt ${job.retryCount}/${job.maxRetries})`)
          
          // Re-enqueue after delay
          setTimeout(() => {
            if (this.isRunning) {
              this.queue.enqueue(job)
            }
          }, this.config.retryDelay)
        } else {
          // Max retries reached, move to failed jobs
          this.jobs.delete(job.id)
          this.failedJobs.set(job.id, job)
          this.stats.totalFailedJobs++
        }
      }
      this.emit('job.failed', event)
    })

    this.workerPool.on('job.cancelled', (event) => {
      const job = this.jobs.get(event.jobId!)
      if (job) {
        job.status = JobStatus.CANCELLED
        job.metadata.completedAt = new Date()
        
        // Move to failed jobs for history
        this.jobs.delete(job.id)
        this.failedJobs.set(job.id, job)
        this.stats.totalCancelledJobs++
      }
      this.emit('job.cancelled', event)
    })
  }

  /**
   * Start the main processing loop
   */
  private startProcessingLoop(): void {
    this.processInterval = setInterval(() => {
      this.processQueue()
    }, 1000) // Check every second
  }

  /**
   * Main queue processing loop
   */
  private async processQueue(): Promise<void> {
    if (!this.isRunning || this.isProcessing) return

    this.isProcessing = true

    try {
      while (this.isRunning && !this.queue.isEmpty()) {
        const availableWorker = this.workerPool.getAvailableWorker()
        if (!availableWorker) {
          // No workers available, wait for next cycle
          break
        }

        const job = this.queue.dequeue()
        if (!job) break

        try {
          // Assign job to worker
          await availableWorker.processJob(job)
          this.stats.totalJobsProcessed++
        } catch (error) {
          console.error(`Failed to assign job ${job.id} to worker:`, error)
          
          // Return job to queue for retry if possible
          if (job.retryCount < job.maxRetries) {
            job.retryCount++
            job.status = JobStatus.PENDING
            setTimeout(() => {
              if (this.isRunning) {
                this.queue.enqueue(job)
              }
            }, this.config.retryDelay)
          } else {
            // Max retries reached, mark as failed
            job.status = JobStatus.FAILED
            job.result = {
              success: false,
              error: 'Max retries exceeded'
            }
            job.metadata.completedAt = new Date()
            
            // Move to failed jobs
            this.jobs.delete(job.id)
            this.failedJobs.set(job.id, job)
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
    } finally {
      this.isProcessing = false
    }
  }

  /**
   * Start cleanup interval for old jobs
   */
  private startCleanupInterval(): void {
    this.cleanupInterval = setInterval(() => {
      this.cleanupOldJobs()
    }, this.config.cleanupInterval)
  }

  /**
   * Start stats update interval
   */
  private startStatsInterval(): void {
    this.statsInterval = setInterval(() => {
      this.updateStats()
    }, 30000) // Update every 30 seconds
  }

  /**
   * Cleanup old completed and failed jobs
   */
  private cleanupOldJobs(): void {
    const now = Date.now()
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours

    // Clean up old completed jobs (keep last 100)
    const completedJobs = Array.from(this.completedJobs.entries())
      .sort(([,a], [,b]) => b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime())
    
    if (completedJobs.length > 100) {
      const toRemove = completedJobs.slice(100)
      toRemove.forEach(([jobId]) => {
        this.completedJobs.delete(jobId)
      })
    }

    // Clean up old failed jobs (keep last 50)
    const failedJobs = Array.from(this.failedJobs.entries())
      .sort(([,a], [,b]) => b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime())
    
    if (failedJobs.length > 50) {
      const toRemove = failedJobs.slice(50)
      toRemove.forEach(([jobId]) => {
        this.failedJobs.delete(jobId)
      })
    }

    // Clean up very old jobs regardless of count
    for (const [jobId, job] of this.completedJobs.entries()) {
      if (now - job.metadata.createdAt.getTime() > maxAge) {
        this.completedJobs.delete(jobId)
      }
    }

    for (const [jobId, job] of this.failedJobs.entries()) {
      if (now - job.metadata.createdAt.getTime() > maxAge) {
        this.failedJobs.delete(jobId)
      }
    }
  }

  /**
   * Update statistics
   */
  private updateStats(): void {
    // Update average wait time based on recent jobs
    const recentCompletedJobs = Array.from(this.completedJobs.values())
      .filter(job => {
        const age = Date.now() - job.metadata.createdAt.getTime()
        return age < 60 * 60 * 1000 // Last hour
      })

    if (recentCompletedJobs.length > 0) {
      const totalWaitTime = recentCompletedJobs.reduce((sum, job) => {
        if (job.metadata.startedAt) {
          return sum + (job.metadata.startedAt.getTime() - job.metadata.createdAt.getTime())
        }
        return sum
      }, 0)
      
      this.stats.averageWaitTime = totalWaitTime / recentCompletedJobs.length
    }
  }

  /**
   * Update average processing time
   */
  private updateAverageProcessingTime(newTime: number): void {
    if (this.stats.averageProcessingTime === 0) {
      this.stats.averageProcessingTime = newTime
    } else {
      // Exponential moving average
      this.stats.averageProcessingTime = 0.8 * this.stats.averageProcessingTime + 0.2 * newTime
    }
  }

  /**
   * Calculate throughput (jobs per minute)
   */
  private calculateThroughput(): number {
    const uptime = Date.now() - this.stats.startTime.getTime()
    const uptimeMinutes = uptime / (1000 * 60)
    
    if (uptimeMinutes < 1) return 0
    
    return this.stats.totalSuccessfulJobs / uptimeMinutes
  }

  /**
   * Get detailed worker information
   */
  async getWorkerDetails(): Promise<any[]> {
    return this.workerPool.getWorkerDetails()
  }

  /**
   * Get load balancing information
   */
  getLoadBalancing(): any {
    return this.workerPool.getLoadBalancing()
  }
}
