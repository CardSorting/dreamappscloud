import { GenerationJob, JobStatus, WorkerStats, JobEvent } from './types'
import { dreamfastBridge } from '../dreamfastBridge'

export class Worker {
  public readonly id: string
  private isActive: boolean = false
  private currentJob: GenerationJob | null = null
  private stats: WorkerStats
  private healthCheckInterval?: ReturnType<typeof setInterval>
  private jobTimeout?: ReturnType<typeof setTimeout>
  private eventListeners: Map<string, ((event: JobEvent) => void)[]> = new Map()
  private healthConfig: { inactivityThreshold: number; maxMemoryUsage: number }

  constructor(id: string, healthConfig: { inactivityThreshold: number; maxMemoryUsage: number } = { inactivityThreshold: 1800000, maxMemoryUsage: 1000 }) {
    this.id = id
    this.healthConfig = healthConfig
    this.stats = {
      id,
      isActive: false,
      totalJobsProcessed: 0,
      totalSuccessfulJobs: 0,
      totalFailedJobs: 0,
      averageProcessingTime: 0,
      memoryUsage: 0,
      lastActiveAt: new Date(),
      createdAt: new Date()
    }

    // Start health monitoring
    this.startHealthCheck()
  }

  // Simple event emitter methods
  emit(event: string, data?: JobEvent): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      listeners.forEach(listener => listener(data!))
    }
  }

  on(event: string, listener: (data: JobEvent) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(listener)
  }

  off(event: string, listener: (data: JobEvent) => void): void {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  /**
   * Start the worker gracefully
   */
  start(): void {
    if (this.isActive) return

    console.log(`🌱 Worker ${this.id} initializing...`)
    
    this.isActive = true
    this.stats.isActive = true
    this.stats.lastActiveAt = new Date()

    this.emit('worker.started', {
      type: 'worker.started',
      workerId: this.id,
      timestamp: new Date()
    } as JobEvent)

    // Don't log here - let WorkerPool handle the logging for consistency
  }

  /**
   * Stop the worker gracefully
   */
  stop(): void {
    if (!this.isActive) return

    console.log(`📊 Worker ${this.id} shutting down gracefully...`)
    
    this.isActive = false
    this.stats.isActive = false

    // Gracefully handle current job if any
    if (this.currentJob) {
      console.log(`📝 Worker ${this.id} completing current job before shutdown...`)
      this.cancelCurrentJob('Worker gracefully shutting down')
    }

    // Clear timeouts
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }
    if (this.jobTimeout) {
      clearTimeout(this.jobTimeout)
    }

    this.emit('worker.stopped', {
      type: 'worker.stopped',
      workerId: this.id,
      timestamp: new Date()
    } as JobEvent)

    // Don't log here - let WorkerPool handle the logging for consistency
  }

  /**
   * Process a job
   */
  async processJob(job: GenerationJob): Promise<void> {
    if (!this.isActive) {
      throw new Error('Worker is not active')
    }

    if (this.currentJob) {
      throw new Error('Worker is already processing a job')
    }

    this.currentJob = job
    job.status = JobStatus.PROCESSING
    job.metadata.startedAt = new Date()

    const startTime = Date.now()

    this.emit('worker.busy', {
      type: 'worker.busy',
      workerId: this.id,
      jobId: job.id,
      timestamp: new Date()
    } as JobEvent)

    this.emit('job.started', {
      type: 'job.started',
      workerId: this.id,
      jobId: job.id,
      timestamp: new Date()
    } as JobEvent)

    // Set job timeout
    const timeoutMs = 300000 // 5 minutes
    this.jobTimeout = setTimeout(() => {
      this.cancelCurrentJob('Job timeout')
    }, timeoutMs)

    try {
      console.log(`🎨 Worker ${this.id} processing job ${job.id}`)
      console.log(`📝 Prompt: ${job.params.prompt.substring(0, 50)}${job.params.prompt.length > 50 ? '...' : ''}`)

      // Process the job using DreamFast bridge
      const result = await dreamfastBridge.generateImage({
        prompt: job.params.prompt,
        negativePrompt: job.params.negativePrompt,
        width: job.params.width || 512,
        height: job.params.height || 512,
        samplingMethod: job.params.samplingMethod || 'Euler a',
        samplingSteps: job.params.samplingSteps || 20,
        cfgScale: job.params.cfgScale || 7,
        seed: job.params.seed,
        modelName: job.params.model
      })

      const processingTime = Date.now() - startTime

      if (result.success) {
        // Job completed successfully
        job.status = JobStatus.COMPLETED
        // Create result object with proper typing
        const jobResult: any = {
          success: result.success,
          imagePath: result.imagePath,
          error: result.error
        }
        
        // Add optional properties only if they exist
        if (result.stats) {
          jobResult.stats = {
            loadingTime: result.stats.loadingTime,
            generationTime: result.stats.generationTime,
            totalTime: result.stats.totalTime,
            memoryUsage: result.stats.memoryUsage
          }
          if (result.stats.waifu2xTime !== undefined) {
            jobResult.stats.waifu2xTime = result.stats.waifu2xTime
          }
          if (result.stats.peakMemory !== undefined) {
            jobResult.stats.peakMemory = result.stats.peakMemory
          }
          if (result.stats.qualityScore !== undefined) {
            jobResult.stats.qualityScore = result.stats.qualityScore
          }
        }
        
        if (result.modelInfo) {
          jobResult.modelInfo = result.modelInfo
        }
        
        if (result.waifu2xInfo) {
          jobResult.waifu2xInfo = result.waifu2xInfo
        }
        
        if (result.parameters) {
          jobResult.parameters = result.parameters
        }
        
        job.result = jobResult
        job.metadata.completedAt = new Date()
        job.metadata.actualDuration = processingTime

        this.stats.totalSuccessfulJobs++
        this.updateAverageProcessingTime(processingTime)

        this.emit('job.completed', {
          type: 'job.completed',
          workerId: this.id,
          jobId: job.id,
          data: result,
          timestamp: new Date()
        } as JobEvent)

        console.log(`✨ Worker ${this.id} completed job ${job.id} in ${Math.round(processingTime/1000)}s`)

        // Call completion callback if provided
        if (job.onComplete) {
          job.onComplete(result)
        }
      } else {
        throw new Error(result.error || 'Generation failed')
      }

    } catch (error) {
      const processingTime = Date.now() - startTime
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'

      console.log(`🔄 Worker ${this.id} encountered issue with job ${job.id}: ${errorMessage}`)

      job.status = JobStatus.FAILED
      job.result = {
        success: false,
        error: errorMessage
      }
      job.metadata.completedAt = new Date()
      job.metadata.actualDuration = processingTime

      this.stats.totalFailedJobs++
      this.updateAverageProcessingTime(processingTime)

      this.emit('job.failed', {
        type: 'job.failed',
        workerId: this.id,
        jobId: job.id,
        data: { error: errorMessage },
        timestamp: new Date()
      } as JobEvent)

      // Call error callback if provided
      if (job.onError) {
        job.onError(error instanceof Error ? error : new Error(errorMessage))
      }

    } finally {
      // Clean up
      this.currentJob = null
      this.stats.totalJobsProcessed++
      this.stats.lastActiveAt = new Date()

      if (this.jobTimeout) {
        clearTimeout(this.jobTimeout)
        delete this.jobTimeout
      }

      this.emit('worker.idle', {
        type: 'worker.idle',
        workerId: this.id,
        timestamp: new Date()
      } as JobEvent)
    }
  }

  /**
   * Cancel the current job gracefully
   */
  private cancelCurrentJob(reason: string): void {
    if (!this.currentJob) return

    const isGracefulShutdown = reason.includes('gracefully')
    const emoji = isGracefulShutdown ? '📝' : '🚫'
    
    console.log(`${emoji} Worker ${this.id} ${isGracefulShutdown ? 'completing' : 'cancelling'} job ${this.currentJob.id}: ${reason}`)

    this.currentJob.status = JobStatus.CANCELLED
    this.currentJob.result = {
      success: false,
      error: `Job cancelled: ${reason}`
    }
    this.currentJob.metadata.completedAt = new Date()

    this.emit('job.cancelled', {
      type: 'job.cancelled',
      workerId: this.id,
      jobId: this.currentJob.id,
      data: { reason, graceful: isGracefulShutdown },
      timestamp: new Date()
    } as JobEvent)

    this.currentJob = null
  }

  /**
   * Check if worker is available for work
   */
  isAvailable(): boolean {
    return this.isActive && this.currentJob === null
  }

  /**
   * Get current job
   */
  getCurrentJob(): GenerationJob | null {
    return this.currentJob
  }

  /**
   * Get worker statistics
   */
  getStats(): WorkerStats {
    this.updateMemoryUsage()
    return { ...this.stats }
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
  }

  /**
   * Update memory usage stats
   */
  private updateMemoryUsage(): void {
    if (typeof globalThis !== 'undefined' && 'process' in globalThis && typeof (globalThis as any).process !== 'undefined' && (globalThis as any).process.memoryUsage) {
      const memUsage = (globalThis as any).process.memoryUsage()
      this.stats.memoryUsage = Math.round(memUsage.heapUsed / 1024 / 1024) // MB
    }
  }

  /**
   * Start health check monitoring
   */
  private startHealthCheck(): void {
    this.healthCheckInterval = setInterval(() => {
      this.updateMemoryUsage()
      
      // Check for stuck jobs (processing for too long)
      if (this.currentJob && this.currentJob.metadata.startedAt) {
        const processingTime = Date.now() - this.currentJob.metadata.startedAt.getTime()
        const maxProcessingTime = 600000 // 10 minutes
        
        if (processingTime > maxProcessingTime) {
          console.log(`🕰️ Worker ${this.id} has been processing job ${this.currentJob.id} for ${Math.round(processingTime/1000/60)} minutes`)
          this.cancelCurrentJob('Job timeout - exceeded maximum processing time')
        }
      }
    }, 30000) // Check every 30 seconds
  }

  /**
   * Reset worker statistics
   */
  resetStats(): void {
    this.stats.totalJobsProcessed = 0
    this.stats.totalSuccessfulJobs = 0
    this.stats.totalFailedJobs = 0
    this.stats.averageProcessingTime = 0
    this.stats.createdAt = new Date()
  }

  /**
   * Get worker health status
   */
  getHealth(): { healthy: boolean; issues: string[] } {
    const issues: string[] = []
    
    if (!this.isActive) {
      issues.push('Worker is not active')
    }
    
    if (this.stats.memoryUsage > this.healthConfig.maxMemoryUsage) {
      issues.push(`High memory usage: ${this.stats.memoryUsage}MB`)
    }
    
    const timeSinceLastActivity = Date.now() - this.stats.lastActiveAt.getTime()
    if (timeSinceLastActivity > this.healthConfig.inactivityThreshold) {
      issues.push('Worker has been inactive for too long')
    }
    
    return {
      healthy: issues.length === 0,
      issues
    }
  }
}
