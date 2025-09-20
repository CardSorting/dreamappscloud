// Queue system types and interfaces
// BullMQ types - using conditional import to avoid build issues
type Job<T = any, R = any, N extends string = string> = any
type JobsOptions = any

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing', 
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum JobPriority {
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4
}

export interface GenerationParams {
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  samplingMethod?: string
  samplingSteps?: number
  cfgScale?: number
  seed?: string
  model?: string
}

export interface JobMetadata {
  userId: string
  sessionId?: string
  isPublic?: boolean
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
  estimatedDuration?: number
  actualDuration?: number
}

export interface GenerationJob {
  id: string
  status: JobStatus
  priority: JobPriority
  params: GenerationParams
  metadata: JobMetadata
  result?: {
    success: boolean
    imagePath?: string
    error?: string
    stats?: {
      loadingTime: number
      generationTime: number
      waifu2xTime?: number
      totalTime: number
      memoryUsage: number
      peakMemory?: number
      qualityScore?: number
    }
    modelInfo?: {
      totalTensors: number
      totalSizeMb: number
      chunksCreated: number
    }
    waifu2xInfo?: {
      method: string
      waifu2x_method: string
      noise_level: number
      scale: number
      style: string
      tta: boolean
      processing_time: number
      enhancement_applied: boolean
      processor_type: string
    }
    parameters?: {
      prompt: string
      negativePrompt?: string
      width: number
      height: number
      steps: number
      guidanceScale: number
      scheduler: string
      enable_waifu2x?: boolean
      waifu2x_method?: string
      waifu2x_noise_level?: number
      waifu2x_scale?: number
      waifu2x_style?: string
      waifu2x_tta?: boolean
    }
  }
  retryCount: number
  maxRetries: number
  onProgress?: (progress: number) => void
  onComplete?: (result: any) => void
  onError?: (error: Error) => void
}

// BullMQ specific types
export interface BullMQJobData {
  params: GenerationParams
  metadata: JobMetadata
}

export interface BullMQJobOptions extends JobsOptions {
  priority?: number
  delay?: number
  attempts?: number
  backoff?: {
    type: 'fixed' | 'exponential'
    delay: number
  }
}

// Type alias for BullMQ Job with our data
export type BullMQGenerationJob = Job<BullMQJobData, any, string>

export interface WorkerStats {
  id: string
  isActive: boolean
  currentJobId?: string
  totalJobsProcessed: number
  totalSuccessfulJobs: number
  totalFailedJobs: number
  averageProcessingTime: number
  memoryUsage: number
  lastActiveAt: Date
  createdAt: Date
}

export interface QueueStats {
  totalJobs: number
  pendingJobs: number
  processingJobs: number
  completedJobs: number
  failedJobs: number
  cancelledJobs: number
  averageWaitTime: number
  averageProcessingTime: number
  throughput: number // jobs per minute
  activeWorkers: number
  totalWorkers: number
}

export interface WorkerPoolConfig {
  minWorkers: number
  maxWorkers: number
  idleTimeout: number // milliseconds
  maxJobsPerWorker: number
  healthCheckInterval: number // milliseconds
}

export interface QueueConfig {
  maxQueueSize: number
  defaultPriority: JobPriority
  maxRetries: number
  retryDelay: number // milliseconds
  jobTimeout: number // milliseconds
  cleanupInterval: number // milliseconds
  persistJobs: boolean
}

export type JobEventType = 
  | 'job.added'
  | 'job.started' 
  | 'job.progress'
  | 'job.completed'
  | 'job.failed'
  | 'job.cancelled'
  | 'worker.started'
  | 'worker.stopped'
  | 'worker.idle'
  | 'worker.busy'
  | 'queue.full'
  | 'queue.empty'

export interface JobEvent {
  type: JobEventType
  jobId?: string
  workerId?: string
  data?: any
  timestamp: Date
}

export interface QueueEventEmitter {
  on(event: JobEventType, listener: (event: JobEvent) => void): void
  off(event: JobEventType, listener: (event: JobEvent) => void): void
  emit(event: JobEventType, data?: any): void
}
