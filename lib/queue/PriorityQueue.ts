import { GenerationJob, JobPriority, JobStatus } from './types'

/**
 * Priority Queue implementation for managing image generation jobs
 * Jobs with higher priority values are processed first
 */
export class PriorityQueue {
  private queue: GenerationJob[] = []
  private readonly maxSize: number

  constructor(maxSize: number = 1000) {
    this.maxSize = maxSize
  }

  /**
   * Add a job to the queue
   */
  enqueue(job: GenerationJob): boolean {
    if (this.queue.length >= this.maxSize) {
      return false
    }

    // Insert job in priority order (higher priority first)
    let inserted = false
    for (let i = 0; i < this.queue.length; i++) {
      if (job.priority > this.queue[i]!.priority) {
        this.queue.splice(i, 0, job)
        inserted = true
        break
      }
    }

    if (!inserted) {
      this.queue.push(job)
    }

    return true
  }

  /**
   * Remove and return the highest priority job
   */
  dequeue(): GenerationJob | null {
    const job = this.queue.shift()
    return job || null
  }

  /**
   * Peek at the next job without removing it
   */
  peek(): GenerationJob | null {
    return this.queue[0] || null
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): GenerationJob | null {
    return this.queue.find(job => job.id === jobId) || null
  }

  /**
   * Remove job by ID
   */
  removeJob(jobId: string): boolean {
    const index = this.queue.findIndex(job => job.id === jobId)
    if (index !== -1) {
      this.queue.splice(index, 1)
      return true
    }
    return false
  }

  /**
   * Update job priority and reorder queue
   */
  updateJobPriority(jobId: string, newPriority: JobPriority): boolean {
    const job = this.getJob(jobId)
    if (!job) return false

    // Remove job from current position
    this.removeJob(jobId)
    
    // Update priority and re-enqueue
    job.priority = newPriority
    return this.enqueue(job)
  }

  /**
   * Get all jobs with specific status
   */
  getJobsByStatus(status: JobStatus): GenerationJob[] {
    return this.queue.filter(job => job.status === status)
  }

  /**
   * Get all jobs for a specific user
   */
  getJobsByUser(userId: string): GenerationJob[] {
    return this.queue.filter(job => job.metadata.userId === userId)
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.queue.length
  }

  /**
   * Check if queue is empty
   */
  isEmpty(): boolean {
    return this.queue.length === 0
  }

  /**
   * Check if queue is full
   */
  isFull(): boolean {
    return this.queue.length >= this.maxSize
  }

  /**
   * Get queue statistics
   */
  getStats() {
    const stats = {
      total: this.queue.length,
      pending: 0,
      processing: 0,
      byPriority: {
        [JobPriority.URGENT]: 0,
        [JobPriority.HIGH]: 0,
        [JobPriority.NORMAL]: 0,
        [JobPriority.LOW]: 0
      }
    }

    this.queue.forEach(job => {
      if (job.status === JobStatus.PENDING) stats.pending++
      if (job.status === JobStatus.PROCESSING) stats.processing++
      stats.byPriority[job.priority]++
    })

    return stats
  }

  /**
   * Clear all jobs from queue
   */
  clear(): void {
    this.queue = []
  }

  /**
   * Get estimated wait time for a job based on its position and priority
   */
  getEstimatedWaitTime(jobId: string, averageProcessingTime: number = 30000): number {
    const job = this.getJob(jobId)
    if (!job) return 0

    const jobIndex = this.queue.findIndex(j => j.id === jobId)
    if (jobIndex === -1) return 0

    // Count jobs ahead of this one that would be processed first
    let jobsAhead = 0
    for (let i = 0; i < jobIndex; i++) {
      const ahead = this.queue[i]!
      if (ahead.priority >= job.priority && ahead.status === JobStatus.PENDING) {
        jobsAhead++
      }
    }

    return jobsAhead * averageProcessingTime
  }

  /**
   * Get all jobs as array (for debugging/monitoring)
   */
  getAllJobs(): GenerationJob[] {
    return [...this.queue]
  }

  /**
   * Validate queue integrity
   */
  validate(): boolean {
    // Check if queue is properly sorted by priority
    for (let i = 1; i < this.queue.length; i++) {
      if (this.queue[i]!.priority > this.queue[i - 1]!.priority) {
        return false
      }
    }
    return true
  }
}
