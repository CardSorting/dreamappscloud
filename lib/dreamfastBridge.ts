import { spawn } from 'child_process'
import path from 'path'
import fs from 'fs'

interface GenerationParams {
  prompt: string
  negativePrompt?: string | undefined
  width?: number | undefined
  height?: number | undefined
  samplingMethod?: string | undefined
  samplingSteps?: number | undefined
  cfgScale?: number | undefined
  seed?: string | undefined
  outputPath?: string | undefined
  modelName?: string | undefined
}

interface GenerationResult {
  success: boolean
  imagePath?: string | undefined
  error?: string | undefined
  stats?: {
    loadingTime: number
    generationTime: number
    waifu2xTime?: number | undefined
    totalTime: number
    memoryUsage: number
    peakMemory?: number | undefined
    qualityScore?: number | undefined
  } | undefined
  modelInfo?: {
    totalTensors: number
    totalSizeMb: number
    chunksCreated: number
  } | undefined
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
  } | undefined
  parameters?: {
    prompt: string
    negativePrompt?: string | undefined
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
  } | undefined
}

// Model cache interface
interface ModelCache {
  models: { available_models: Record<string, any>; model_count: number; model_directory: string }
  lastUpdated: number
  ttl: number
  isRefreshing: boolean
}

// Global symbols to ensure true singleton across module instances
const GLOBAL_INSTANCE_KEY = Symbol.for('dreamfast.bridge.instance')
const GLOBAL_REFRESH_KEY = Symbol.for('dreamfast.bridge.refreshStarted')
const GLOBAL_INTERVAL_KEY = Symbol.for('dreamfast.bridge.refreshInterval')

// Use global object to store singleton state
declare global {
  var [GLOBAL_INSTANCE_KEY]: DreamFastBridge | undefined
  var [GLOBAL_REFRESH_KEY]: boolean | undefined
  var [GLOBAL_INTERVAL_KEY]: NodeJS.Timeout | undefined
}

export class DreamFastBridge {
  private pythonPath: string
  private scriptPath: string
  private modelPath: string
  private modelDirectory: string
  private modelCache: ModelCache
  private activeProcesses: Map<string, any> = new Map() // Track active Python processes
  private static readonly CACHE_TTL = 5 * 60 * 1000 // 5 minutes
  private static readonly FALLBACK_MODELS = {
    available_models: {
      'GALFreak': {
        name: 'GALFreak',
        path: 'sd15/GALFreak.safetensors',
        type: 'sd15',
        is_fallback: true
      },
      'DreamFur': {
        name: 'DreamFur',
        path: 'sd15/DreamFur.safetensors',
        type: 'sd15',
        is_fallback: false
      }
    },
    model_count: 2,
    model_directory: '/Users/bozoegg/Desktop/dreamfast/model'
  }

  private constructor() {
    // Path to the dreamfast directory
    this.pythonPath = '/Users/bozoegg/.pyenv/versions/3.10.12/bin/python3' // Use pyenv Python with installed packages
    this.scriptPath = '/Users/bozoegg/Desktop/dreamfast/production_pipeline.py'
    this.modelPath = '/Users/bozoegg/Desktop/dreamfast/model/sd15/GALFreak.safetensors' // Default model (fallback)
    this.modelDirectory = '/Users/bozoegg/Desktop/dreamfast/model' // Base model directory

    // Initialize cache with fallback models
    this.modelCache = {
      models: DreamFastBridge.FALLBACK_MODELS,
      lastUpdated: 0,
      ttl: DreamFastBridge.CACHE_TTL,
      isRefreshing: false
    }

    // Start background refresh (with proper singleton protection)
    this.startBackgroundRefresh()
  }

  /**
   * Get singleton instance using global storage
   */
  public static getInstance(): DreamFastBridge {
    if (!global[GLOBAL_INSTANCE_KEY]) {
      console.log('🔧 Creating new DreamFastBridge singleton instance')
      global[GLOBAL_INSTANCE_KEY] = new DreamFastBridge()
    }
    return global[GLOBAL_INSTANCE_KEY]
  }

  async checkAvailability(): Promise<{ available: boolean; error?: string }> {
    try {
      // Check if Python is available
      if (!fs.existsSync(this.pythonPath)) {
        return { available: false, error: 'Python not found' }
      }

      // Check if the script exists
      if (!fs.existsSync(this.scriptPath)) {
        return { available: false, error: 'DreamFast script not found' }
      }

      // Check if the model directory exists
      if (!fs.existsSync(this.modelDirectory)) {
        return { available: false, error: 'Model directory not found' }
      }

      // Check if at least one model exists
      const models = await this.listAvailableModels()
      if (models.model_count === 0) {
        return { available: false, error: 'No models found in model directory' }
      }

      return { available: true }
    } catch (error) {
      return { available: false, error: `Availability check failed: ${error}` }
    }
  }

  /**
   * Get available models with caching and graceful fallbacks
   */
  async listAvailableModels(): Promise<{ available_models: Record<string, any>; model_count: number; model_directory: string }> {
    // Return cached models if still valid
    const now = Date.now()
    if (now - this.modelCache.lastUpdated < this.modelCache.ttl) {
      console.log('📋 Returning cached models')
      return this.modelCache.models
    }

    // If cache is stale but not currently refreshing, trigger background refresh
    if (!this.modelCache.isRefreshing) {
      console.log('🔄 Cache stale, triggering background refresh')
      this.refreshModelsInBackground()
    }

    // Always return current cache (fallback models if never refreshed successfully)
    return this.modelCache.models
  }

  /**
   * Get cached models immediately without any async operations
   */
  getCachedModels(): { available_models: Record<string, any>; model_count: number; model_directory: string } {
    return this.modelCache.models
  }

  /**
   * Refresh models in background without blocking
   */
  private async refreshModelsInBackground(): Promise<void> {
    if (this.modelCache.isRefreshing) {
      console.log('📋 Model refresh already in progress, skipping...')
      return // Already refreshing
    }

    // Don't refresh if cache was updated very recently (within 2 minutes)
    const now = Date.now()
    const timeSinceLastUpdate = now - this.modelCache.lastUpdated
    if (timeSinceLastUpdate < 2 * 60 * 1000) {
      console.log('📋 Model cache recently updated, skipping refresh...')
      return
    }

    this.modelCache.isRefreshing = true
    console.log('🔄 Starting background model refresh...')

    try {
      const models = await this.fetchModelsFromPython()
      if (models) {
        this.modelCache.models = models
        this.modelCache.lastUpdated = Date.now()
        console.log('✅ Background model refresh completed')
      } else {
        console.log('⚠️ Background model refresh returned no data, keeping cached models')
      }
    } catch (error) {
      console.warn('⚠️ Background model refresh failed, keeping cached models:', error)
    } finally {
      this.modelCache.isRefreshing = false
    }
  }

  /**
   * Start periodic background refresh (only once globally)
   */
  private startBackgroundRefresh(): void {
    if (global[GLOBAL_REFRESH_KEY]) {
      console.log('📋 Background refresh already started globally, skipping...')
      return
    }

    global[GLOBAL_REFRESH_KEY] = true
    console.log('🔄 Starting background refresh scheduler...')

    // Initial refresh after 1 minute (give server time to fully start)
    setTimeout(() => {
      console.log('🔄 Starting initial background model refresh...')
      this.refreshModelsInBackground()
    }, 60000)

    // Periodic refresh every 30 minutes (much less frequent to avoid spam)
    global[GLOBAL_INTERVAL_KEY] = setInterval(() => {
      console.log('🔄 Starting periodic background model refresh...')
      this.refreshModelsInBackground()
    }, 30 * 60 * 1000)
  }

  /**
   * Actually fetch models from Python (with timeout and process management)
   */
  private async fetchModelsFromPython(): Promise<{ available_models: Record<string, any>; model_count: number; model_directory: string } | null> {
    const processId = 'list-models'

    // Check if a list-models process is already running
    if (this.activeProcesses.has(processId)) {
      console.log('📋 Model listing already in progress, skipping...')
      return null
    }

    return new Promise((resolve) => {
      const args = [
        this.scriptPath,
        '--list-models'
      ]

      const pythonProcess = spawn(this.pythonPath, args)

      // Track this process
      this.activeProcesses.set(processId, pythonProcess)

      // Timeout protection (30 seconds - more reasonable for model loading)
      const timeout = setTimeout(() => {
        console.warn('⚠️ Python model fetch timeout, killing process')
        pythonProcess.kill('SIGTERM')
        this.cleanupProcess(processId)
        resolve(null)
      }, 30000)

      let stdout = ''
      let stderr = ''

      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString()
      })

      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString()
      })

      pythonProcess.on('close', (code) => {
        clearTimeout(timeout)
        this.cleanupProcess(processId)

        if (code === 0) {
          try {
            const resultMatch = stdout.match(/RESULT: (.+)/)
            if (resultMatch && resultMatch[1]) {
              const result = JSON.parse(resultMatch[1])
              if (result.success && result.models) {
                resolve(result.models)
                return
              }
            }
          } catch (parseError) {
            console.warn('Failed to parse Python model output:', parseError)
          }
        }
        resolve(null)
      })

      pythonProcess.on('error', (error) => {
        clearTimeout(timeout)
        this.cleanupProcess(processId)
        console.warn('Python model fetch error:', error.message)
        resolve(null)
      })
    })
  }

  /**
   * Clean up finished process
   */
  private cleanupProcess(processId: string): void {
    this.activeProcesses.delete(processId)
  }

  /**
   * Clean up all active processes (called on shutdown)
   */
  public cleanup(): void {
    console.log('🧹 Cleaning up DreamFastBridge processes...')

    // Stop background refresh interval
    if (global[GLOBAL_INTERVAL_KEY]) {
      clearInterval(global[GLOBAL_INTERVAL_KEY])
      global[GLOBAL_INTERVAL_KEY] = undefined
      console.log('🚫 Stopped background refresh interval')
    }

    for (const [processId, process] of this.activeProcesses) {
      try {
        console.log(`🚫 Killing process: ${processId}`)
        process.kill('SIGTERM')
      } catch (error) {
        console.warn(`Failed to kill process ${processId}:`, error)
      }
    }
    this.activeProcesses.clear()

    // Reset global flags to allow restart if needed
    global[GLOBAL_REFRESH_KEY] = false
    global[GLOBAL_INSTANCE_KEY] = undefined
  }

  async generateImage(params: GenerationParams): Promise<GenerationResult> {
    const availability = await this.checkAvailability()
    if (!availability.available) {
      return {
        success: false,
        error: availability.error || 'Unknown availability error'
      }
    }

    return new Promise((resolve) => {
      const outputPath = params.outputPath || path.join(process.cwd(), 'public', 'generated-images', `generated_${Date.now()}.png`)
      
      // Prepare arguments for the Python script with modern waifu2x art preset
      const args = [
        this.scriptPath,
        '--prompt', params.prompt,
        '--output', outputPath,
        '--width', (params.width || 512).toString(),
        '--height', (params.height || 512).toString(),
        '--steps', (params.samplingSteps || 20).toString(),
        '--cfg-scale', (params.cfgScale || 7).toString(),
        '--enable-waifu2x',
        '--waifu2x-method', 'modern_ai',
        '--waifu2x-style', 'art',
        '--waifu2x-scale', '2.0',
        '--waifu2x-noise-level', '1'
      ]

      // Use model name if provided, otherwise use default model path
      if (params.modelName) {
        args.push('--model-name', params.modelName)
      } else {
        args.push('--model-path', this.modelPath)
      }

      if (params.negativePrompt) {
        args.push('--negative-prompt', params.negativePrompt)
      }

      if (params.seed) {
        args.push('--seed', params.seed)
      }

      if (params.samplingMethod) {
        args.push('--scheduler', params.samplingMethod)
      }

      const startTime = Date.now()
      
      // Add timeout (2 minutes)
      const timeout = setTimeout(() => {
        pythonProcess.kill('SIGTERM')
      }, 120000)
      
      console.log(`🚀 Starting Python process with args:`, args)
      const pythonProcess = spawn(this.pythonPath, args)

      let stdout = ''
      let stderr = ''

      pythonProcess.stdout.on('data', (data) => {
        const chunk = data.toString()
        stdout += chunk
        console.log(`📤 Python stdout:`, chunk)
      })

      pythonProcess.stderr.on('data', (data) => {
        const chunk = data.toString()
        stderr += chunk
        console.log(`📤 Python stderr:`, chunk)
      })

      pythonProcess.on('close', (code) => {
        clearTimeout(timeout)
        const totalTime = Date.now() - startTime
        console.log(`🏁 Python process finished with code ${code} in ${totalTime}ms`)

        if (code === 0) {
          try {
            // Parse the JSON result from stdout
            const resultMatch = stdout.match(/RESULT: (.+)/)
            if (resultMatch && resultMatch[1]) {
              const result = JSON.parse(resultMatch[1])
              
              if (result.success && fs.existsSync(result.output_path)) {
                resolve({
                  success: true,
                  imagePath: result.output_path,
                  stats: {
                    loadingTime: result.stats.loading_time * 1000, // Convert to ms
                    generationTime: result.stats.inference_time * 1000,
                    waifu2xTime: result.stats.waifu2x_time * 1000, // Convert to ms
                    totalTime: result.stats.total_time * 1000,
                    memoryUsage: result.stats.memory_usage_mb,
                    peakMemory: result.stats.peak_memory_mb,
                    qualityScore: result.stats.quality_score
                  },
                  modelInfo: result.model_info,
                  waifu2xInfo: result.waifu2x_info,
                  parameters: result.params
                })
              } else {
                resolve({
                  success: false,
                  error: result.error || 'Generation failed'
                })
              }
            } else {
              // Fallback: check if file was created
              if (fs.existsSync(outputPath)) {
                resolve({
                  success: true,
                  imagePath: outputPath,
                  stats: {
                    loadingTime: 0,
                    generationTime: totalTime,
                    totalTime,
                    memoryUsage: 0
                  }
                })
              } else {
                resolve({
                  success: false,
                  error: 'No result found in output and image file was not created'
                })
              }
            }
          } catch (parseError) {
            const errorMessage = parseError instanceof Error ? parseError.message : 'Unknown parse error'
            resolve({
              success: false,
              error: `Failed to parse result: ${errorMessage}. Output: ${stdout}`
            })
          }
        } else {
          resolve({
            success: false,
            error: `Python process exited with code ${code}: ${stderr}`
          })
        }
      })

      pythonProcess.on('error', (error) => {
        clearTimeout(timeout)
        console.error(`❌ Python process error:`, error)
        resolve({
          success: false,
          error: `Failed to start Python process: ${error.message}`
        })
      })
    })
  }

  async testPipeline(): Promise<GenerationResult> {
    console.log('🧪 Testing DreamFast pipeline with modern waifu2x art preset...')
    
    const testParams: GenerationParams = {
      prompt: 'masterpiece, best quality, a simple test image',
      negativePrompt: 'blurry, low quality',
      width: 512,
      height: 512,
      samplingSteps: 10, // Fewer steps for testing
      cfgScale: 7
    }

    return this.generateImage(testParams)
  }
}

// Export singleton instance
export const dreamfastBridge = DreamFastBridge.getInstance()
