import { EventEmitter } from 'events'
import { Worker } from './Worker'
import { WorkerPoolConfig, JobEvent } from './types'

export class WorkerPool extends EventEmitter {
  private workers: Map<string, Worker> = new Map()
  private config: WorkerPoolConfig
  private isRunning: boolean = false
  private healthCheckInterval?: NodeJS.Timeout
  private scalingInterval?: NodeJS.Timeout

  constructor(config: Partial<WorkerPoolConfig> = {}) {
    super()

    this.config = {
      minWorkers: config.minWorkers || 1,
      maxWorkers: config.maxWorkers || 3,
      idleTimeout: config.idleTimeout || 300000, // 5 minutes
      maxJobsPerWorker: config.maxJobsPerWorker || 100,
      healthCheckInterval: config.healthCheckInterval || 30000, // 30 seconds
      inactivityThreshold: config.inactivityThreshold || 1800000, // 30 minutes
      maxMemoryUsage: config.maxMemoryUsage || 1000 // 1GB
    }
  }

  /**
   * Start the worker pool
   */
  async start(): Promise<void> {
    if (this.isRunning) return

    this.isRunning = true
    console.log(`🏭 Starting Worker Pool (min: ${this.config.minWorkers}, max: ${this.config.maxWorkers})`)

    // Start minimum number of workers
    for (let i = 0; i < this.config.minWorkers; i++) {
      await this.createWorker()
    }

    // Start health check and scaling intervals
    this.startHealthCheck()
    this.startAutoScaling()

    console.log(`✅ Worker Pool started with ${this.workers.size} workers`)
  }

  /**
   * Stop the worker pool
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return

    this.isRunning = false
    console.log('🛑 Stopping Worker Pool...')

    // Clear intervals
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval)
    }
    if (this.scalingInterval) {
      clearInterval(this.scalingInterval)
    }

    // Stop all workers
    const stopPromises = Array.from(this.workers.values()).map(worker => {
      return new Promise<void>((resolve) => {
        worker.stop()
        resolve()
      })
    })

    await Promise.all(stopPromises)
    this.workers.clear()

    console.log('✅ Worker Pool stopped')
  }

  /**
   * Create a new worker with graceful spin-up
   */
  private async createWorker(): Promise<Worker> {
    if (this.workers.size >= this.config.maxWorkers) {
      throw new Error('Maximum number of workers reached')
    }

    const workerId = this.generateWorkerId()
    console.log(`🌱 Spinning up new worker ${workerId}...`)
    
    const worker = new Worker(workerId, {
      inactivityThreshold: this.config.inactivityThreshold,
      maxMemoryUsage: this.config.maxMemoryUsage
    })

    // Forward worker events with graceful messaging
    worker.on('worker.started', (event) => {
      console.log(`✨ Worker ${workerId} is now ready and available`)
      this.emit('worker.started', event)
    })
    worker.on('worker.stopped', (event) => {
      console.log(`💤 Worker ${workerId} has gracefully stopped`)
      this.emit('worker.stopped', event)
    })
    worker.on('worker.idle', (event) => this.emit('worker.idle', event))
    worker.on('worker.busy', (event) => this.emit('worker.busy', event))
    worker.on('job.started', (event) => this.emit('job.started', event))
    worker.on('job.progress', (event) => this.emit('job.progress', event))
    worker.on('job.completed', (event) => this.emit('job.completed', event))
    worker.on('job.failed', (event) => this.emit('job.failed', event))
    worker.on('job.cancelled', (event) => this.emit('job.cancelled', event))

    this.workers.set(workerId, worker)
    
    // Graceful startup with small delay to avoid resource contention
    await new Promise(resolve => setTimeout(resolve, 100))
    worker.start()

    console.log(`🎯 Worker pool expanded to ${this.workers.size} workers`)
    return worker
  }

  /**
   * Gracefully remove a worker
   */
  private async removeWorker(workerId: string, reason: string = 'scaling down'): Promise<void> {
    const worker = this.workers.get(workerId)
    if (!worker) return

    console.log(`🌙 Gracefully retiring worker ${workerId} (${reason})...`)

    // Give the worker a moment to finish any cleanup
    await new Promise(resolve => setTimeout(resolve, 200))
    
    // Graceful shutdown
    worker.stop()
    this.workers.delete(workerId)

    console.log(`📉 Worker pool scaled down to ${this.workers.size} workers`)
  }

  /**
   * Get an available worker
   */
  getAvailableWorker(): Worker | null {
    for (const worker of this.workers.values()) {
      if (worker.isAvailable()) {
        return worker
      }
    }
    return null
  }

  /**
   * Get worker by job ID
   */
  getWorkerByJobId(jobId: string): Worker | null {
    for (const worker of this.workers.values()) {
      const currentJob = worker.getCurrentJob()
      if (currentJob && currentJob.id === jobId) {
        return worker
      }
    }
    return null
  }

  /**
   * Get all workers
   */
  getAllWorkers(): Worker[] {
    return Array.from(this.workers.values())
  }

  /**
   * Get worker by ID
   */
  getWorker(workerId: string): Worker | null {
    return this.workers.get(workerId) || null
  }

  /**
   * Get worker pool statistics
   */
  getStats() {
    const workers = Array.from(this.workers.values())
    const activeWorkers = workers.filter(w => !w.isAvailable()).length
    const idleWorkers = workers.filter(w => w.isAvailable()).length

    const totalJobsProcessed = workers.reduce((sum, w) => sum + w.getStats().totalJobsProcessed, 0)
    const totalSuccessfulJobs = workers.reduce((sum, w) => sum + w.getStats().totalSuccessfulJobs, 0)
    const totalFailedJobs = workers.reduce((sum, w) => sum + w.getStats().totalFailedJobs, 0)

    const averageProcessingTime = workers.length > 0 
      ? workers.reduce((sum, w) => sum + w.getStats().averageProcessingTime, 0) / workers.length
      : 0

    const totalMemoryUsage = workers.reduce((sum, w) => sum + w.getStats().memoryUsage, 0)

    return {
      totalWorkers: this.workers.size,
      activeWorkers,
      idleWorkers,
      totalJobsProcessed,
      totalSuccessfulJobs,
      totalFailedJobs,
      averageProcessingTime,
      totalMemoryUsage,
      successRate: totalJobsProcessed > 0 ? (totalSuccessfulJobs / totalJobsProcessed) * 100 : 0
    }
  }

  /**
   * Scale up the worker pool gracefully
   */
  async scaleUp(count: number = 1): Promise<number> {
    const currentSize = this.workers.size
    const maxPossible = this.config.maxWorkers - currentSize
    const actualCount = Math.min(count, maxPossible)

    if (actualCount === 0) return 0

    console.log(`📈 Expanding worker pool: ${currentSize} → ${currentSize + actualCount} workers`)

    // Create workers with staggered timing to avoid resource spikes
    const workers = []
    for (let i = 0; i < actualCount; i++) {
      if (i > 0) {
        // Small delay between worker creations to prevent resource contention
        await new Promise(resolve => setTimeout(resolve, 300))
      }
      workers.push(await this.createWorker())
    }

    console.log(`🎯 Worker pool expansion completed successfully`)
    return actualCount
  }

  /**
   * Scale down the worker pool gracefully
   */
  async scaleDown(count: number = 1): Promise<number> {
    const currentSize = this.workers.size
    const minRequired = this.config.minWorkers
    const maxPossible = currentSize - minRequired
    const actualCount = Math.min(count, maxPossible)

    if (actualCount <= 0) return 0

    console.log(`📉 Optimizing worker pool: ${currentSize} → ${currentSize - actualCount} workers`)

    // Find the most idle workers to remove (longest idle time first)
    const idleWorkers = Array.from(this.workers.values())
      .filter(worker => worker.isAvailable())
      .map(worker => ({
        worker,
        idleTime: Date.now() - worker.getStats().lastActiveAt.getTime()
      }))
      .sort((a, b) => b.idleTime - a.idleTime) // Sort by longest idle time first
      .slice(0, actualCount)
      .map(item => item.worker)

    // Remove workers with staggered timing for graceful shutdown
    let removedCount = 0
    for (const worker of idleWorkers) {
      if (removedCount > 0) {
        // Small delay between removals for graceful shutdown
        await new Promise(resolve => setTimeout(resolve, 500))
      }
      await this.removeWorker(worker.id, 'optimization')
      removedCount++
    }

    console.log(`🎯 Worker pool optimization completed`)
    return removedCount
  }

  /**
   * Auto-scale based on demand with graceful transitions
   */
  private autoScale(): void {
    if (!this.isRunning) return

    const stats = this.getStats()
    const currentSize = this.workers.size
    const idleWorkers = stats.idleWorkers
    const activeWorkers = stats.activeWorkers

    // Scale up if all workers are busy and we're below max
    if (idleWorkers === 0 && currentSize < this.config.maxWorkers) {
      console.log('⚡ High demand detected, expanding worker pool gracefully')
      this.scaleUp(1)
    }
    // Scale down if too many idle workers and we're above min
    else if (idleWorkers > 1 && currentSize > this.config.minWorkers) {
      // Check if workers have been idle for a while (increased threshold for gentler scaling)
      const extendedIdleTimeout = this.config.idleTimeout * 1.5 // 50% longer grace period
      const longIdleWorkers = Array.from(this.workers.values()).filter(worker => {
        if (!worker.isAvailable()) return false
        const workerStats = worker.getStats()
        const idleTime = Date.now() - workerStats.lastActiveAt.getTime()
        return idleTime > extendedIdleTimeout
      })

      if (longIdleWorkers.length > 0) {
        console.log(`🌙 Low demand detected, ${longIdleWorkers.length} workers have been idle for extended period`)
        console.log(`📊 Optimizing pool size: ${currentSize} → ${currentSize - 1} workers`)
        this.scaleDown(1) // Scale down one at a time for smoother transitions
      }
    }
  }

  /**
   * Start health check monitoring
   */
  private startHealthCheck(): void {
    this.healthCheckInterval = setInterval(() => {
      this.performHealthCheck()
    }, this.config.healthCheckInterval)
  }

  /**
   * Start auto-scaling monitoring with gentler intervals
   */
  private startAutoScaling(): void {
    this.scalingInterval = setInterval(() => {
      this.autoScale()
    }, 90000) // Check every 1.5 minutes for gentler scaling
  }

  /**
   * Perform health check on all workers with graceful handling
   */
  private performHealthCheck(): void {
    const workersNeedingAttention: Array<{id: string, reason: string, priority: 'high' | 'low'}> = []

    for (const [workerId, worker] of this.workers.entries()) {
      const health = worker.getHealth()
      const stats = worker.getStats()
      
      // Check for critical health issues
      if (!health.healthy) {
        const criticalIssues = health.issues.filter(issue => 
          issue.includes('not active') || issue.includes('memory') || issue.includes('stuck')
        )
        
        if (criticalIssues.length > 0) {
          console.log(`🩺 Worker ${workerId} needs attention: ${criticalIssues.join(', ')}`)
          workersNeedingAttention.push({id: workerId, reason: 'health issues', priority: 'high'})
        } else {
          // Only log minor issues if they're not just normal inactivity
          const nonInactivityIssues = health.issues.filter(issue => 
            !issue.includes('inactive for too long')
          )
          if (nonInactivityIssues.length > 0) {
            console.log(`📊 Worker ${workerId} has minor issues: ${nonInactivityIssues.join(', ')}`)
          }
        }
      }

      // Check if worker has processed many jobs and might benefit from recycling
      if (stats.totalJobsProcessed >= this.config.maxJobsPerWorker) {
        console.log(`♻️ Worker ${workerId} has processed ${stats.totalJobsProcessed} jobs, scheduling for gentle refresh`)
        workersNeedingAttention.push({id: workerId, reason: 'high job count', priority: 'low'})
      }
    }

    // Handle workers needing attention gracefully
    this.handleWorkerMaintenance(workersNeedingAttention)
  }

  /**
   * Handle worker maintenance gracefully
   */
  private async handleWorkerMaintenance(workersNeedingAttention: Array<{id: string, reason: string, priority: 'high' | 'low'}>): Promise<void> {
    if (workersNeedingAttention.length === 0) return

    // Handle high priority issues first
    const highPriorityWorkers = workersNeedingAttention.filter(w => w.priority === 'high')
    const lowPriorityWorkers = workersNeedingAttention.filter(w => w.priority === 'low')

    // Process high priority workers immediately but gracefully
    for (const {id, reason} of highPriorityWorkers) {
      const worker = this.workers.get(id)
      if (worker && worker.isAvailable()) {
        console.log(`🔧 Refreshing worker ${id} due to ${reason}`)
        await this.removeWorker(id, reason)
        
        // Ensure we maintain minimum workers
        if (this.workers.size < this.config.minWorkers) {
          await this.createWorker()
        }
      }
    }

    // Process low priority workers only if we have excess capacity
    if (lowPriorityWorkers.length > 0 && this.workers.size > this.config.minWorkers) {
      // Only refresh one low-priority worker at a time to avoid disruption
      const {id, reason} = lowPriorityWorkers[0]!
      const worker = this.workers.get(id)
      
      if (worker && worker.isAvailable()) {
        console.log(`🔄 Gently refreshing worker ${id} due to ${reason}`)
        await this.removeWorker(id, reason)
        
        // Wait a moment before creating replacement to avoid resource spikes
        await new Promise(resolve => setTimeout(resolve, 1000))
        await this.createWorker()
      }
    }
  }

  /**
   * Generate unique worker ID
   */
  private generateWorkerId(): string {
    return `worker_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
  }

  /**
   * Get worker pool health status
   */
  getHealth(): { healthy: boolean; issues: string[] } {
    const issues: string[] = []
    
    if (!this.isRunning) {
      issues.push('Worker pool is not running')
    }
    
    if (this.workers.size < this.config.minWorkers) {
      issues.push(`Not enough workers: ${this.workers.size}/${this.config.minWorkers}`)
    }
    
    const stats = this.getStats()
    if (stats.successRate < 80 && stats.totalJobsProcessed > 10) {
      issues.push(`Low success rate: ${stats.successRate.toFixed(1)}%`)
    }
    
    if (stats.totalMemoryUsage > 2000) { // More than 2GB total
      issues.push(`High memory usage: ${stats.totalMemoryUsage}MB`)
    }
    
    // Check individual worker health
    let unhealthyWorkerCount = 0
    for (const worker of this.workers.values()) {
      const health = worker.getHealth()
      if (!health.healthy) {
        unhealthyWorkerCount++
      }
    }
    
    if (unhealthyWorkerCount > 0) {
      issues.push(`${unhealthyWorkerCount} unhealthy workers`)
    }
    
    return {
      healthy: issues.length === 0,
      issues
    }
  }

  /**
   * Get detailed worker information
   */
  getWorkerDetails(): Array<{
    id: string
    isAvailable: boolean
    currentJobId?: string
    stats: any
    health: any
  }> {
    return Array.from(this.workers.values()).map(worker => {
      const currentJob = worker.getCurrentJob()
      const details: any = {
        id: worker.id,
        isAvailable: worker.isAvailable(),
        stats: worker.getStats(),
        health: worker.getHealth()
      }
      
      if (currentJob) {
        details.currentJobId = currentJob.id
      }
      
      return details
    })
  }

  /**
   * Force restart a worker
   */
  async restartWorker(workerId: string): Promise<boolean> {
    const worker = this.workers.get(workerId)
    if (!worker) return false

    console.log(`🔄 Restarting worker ${workerId}`)
    
    // Only restart if worker is available (not processing a job)
    if (!worker.isAvailable()) {
      console.warn(`Cannot restart worker ${workerId} - currently processing a job`)
      return false
    }

    worker.stop()
    worker.start()
    
    return true
  }

  /**
   * Get load balancing information
   */
  getLoadBalancing() {
    const workers = Array.from(this.workers.values())
    const workersInfo = workers.map(worker => {
      const stats = worker.getStats()
      return {
        id: worker.id,
        isAvailable: worker.isAvailable(),
        jobsProcessed: stats.totalJobsProcessed,
        averageTime: stats.averageProcessingTime,
        memoryUsage: stats.memoryUsage,
        load: worker.isAvailable() ? 0 : 1
      }
    })

    const totalLoad = workersInfo.reduce((sum, w) => sum + w.load, 0)
    const averageLoad = workers.length > 0 ? totalLoad / workers.length : 0

    return {
      workers: workersInfo,
      totalLoad,
      averageLoad,
      utilizationRate: (totalLoad / this.config.maxWorkers) * 100
    }
  }
}

