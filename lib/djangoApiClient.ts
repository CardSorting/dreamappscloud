/**
 * Django API Client for DreamFast Backend Integration
 * 
 * This client handles communication with the Django backend API,
 * providing a clean interface for the Next.js frontend to interact
 * with the Django REST API endpoints.
 */

interface DjangoApiConfig {
  baseUrl: string
  apiVersion: string
  timeout: number
}

interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  status: number
}

interface DjangoUser {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_staff: boolean
  is_active: boolean
  date_joined: string
}

interface DjangoUserProfile {
  id: number
  user: number
  default_model: number | null
  default_configuration: number | null
  default_width: number
  default_height: number
  default_steps: number
  default_cfg_scale: number
  default_scheduler: string
  enable_waifu2x_by_default: boolean
  default_waifu2x_method: string
  default_waifu2x_scale: number
  total_generations: number
  total_images_generated: number
  total_processing_time: number
  max_concurrent_tasks: number
  daily_generation_limit: number
  monthly_generation_limit: number
  subscription_tier: string
  subscription_expires_at: string | null
  created_at: string
  updated_at: string
}

interface DjangoAIModel {
  id: number
  name: string
  architecture: {
    id: number
    name: string
    display_name: string
    description: string
  }
  file_path: string
  file_size_gb: number
  is_fallback: boolean
  is_active: boolean
  recommended_resolutions: Array<{
    width: number
    height: number
    label: string
  }>
  recommended_cfg: {
    min: number
    max: number
    default: number
  }
  recommended_steps: {
    min: number
    max: number
    default: number
  }
  recommended_samplers: string[]
  prediction_type: string
  default_prompts: Record<string, any>
  loading_time_seconds: number
  memory_usage_mb: number
  created_at: string
  updated_at: string
}

interface DjangoProcessingTask {
  id: number
  task_id: string
  user: number
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  priority: 'low' | 'normal' | 'high' | 'urgent'
  progress_percentage: number
  prompt: string
  negative_prompt: string
  width: number
  height: number
  num_inference_steps: number
  guidance_scale: number
  seed: number | null
  scheduler: string
  model: number
  model_config: number | null
  lora_scale: number | null
  enable_waifu2x: boolean
  waifu2x_method: string
  waifu2x_scale: number
  waifu2x_noise_level: number
  waifu2x_style: string
  waifu2x_tta: boolean
  output_image_path: string
  output_image_url: string
  model_loading_time: number
  inference_time: number
  waifu2x_time: number
  total_time: number
  memory_usage_mb: number
  peak_memory_mb: number
  error_message: string
  error_traceback: string
  waifu2x_metadata: Record<string, any>
  created_at: string
  started_at: string | null
  completed_at: string | null
}

interface GenerationRequest {
  prompt: string
  negative_prompt?: string
  width?: number
  height?: number
  steps?: number
  cfg_scale?: number
  seed?: number
  scheduler?: string
  model_name?: string
  enable_waifu2x?: boolean
  waifu2x_method?: string
  waifu2x_scale?: number
  waifu2x_noise_level?: number
  waifu2x_style?: string
  waifu2x_tta?: boolean
}

interface GenerationResponse {
  success: boolean
  task_id: string
  status: string
  message: string
}

interface TaskStatusResponse {
  task_id: string
  status: string
  progress_percentage: number
  created_at: string
  started_at: string | null
  completed_at: string | null
  output_url?: string
  stats?: {
    inference_time: number
    waifu2x_time: number
    total_time: number
    memory_usage_mb: number
    peak_memory_mb: number
  }
  waifu2x_info?: Record<string, any>
  error?: string
}

interface HealthCheckResponse {
  status: string
  timestamp: string
  database: string
  models: {
    total: number
    active: number
  }
  pipelines: {
    total: number
    ready: number
  }
  queue: {
    size: number
  }
}

export class DjangoApiClient {
  private config: DjangoApiConfig
  private authToken: string | null = null

  constructor(config?: Partial<DjangoApiConfig>) {
    this.config = {
      baseUrl: process.env.DJANGO_API_URL || 'http://localhost:8000',
      apiVersion: 'v1',
      timeout: parseInt(process.env.DJANGO_API_TIMEOUT || '30000'),
      ...config
    }
  }

  /**
   * Set authentication token for API requests
   */
  setAuthToken(token: string): void {
    this.authToken = token
  }

  /**
   * Clear authentication token
   */
  clearAuthToken(): void {
    this.authToken = null
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.config.baseUrl}/api/${this.config.apiVersion}/${endpoint}`
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers
    }

    // Add authentication if token is available
    if (this.authToken) {
      headers['Authorization'] = `Token ${this.authToken}`
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout)

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || data.detail || `HTTP ${response.status}`,
          status: response.status
        }
      }

      return {
        success: true,
        data,
        status: response.status
      }
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: 'Request timeout',
            status: 408
          }
        }
        return {
          success: false,
          error: error.message,
          status: 0
        }
      }
      return {
        success: false,
        error: 'Unknown error occurred',
        status: 0
      }
    }
  }

  /**
   * Authenticate user and get token
   */
  async authenticate(username: string, password: string): Promise<ApiResponse<{ token: string }>> {
    const response = await this.makeRequest<{ token: string }>('auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    })

    if (response.success && response.data?.token) {
      this.setAuthToken(response.data.token)
    }

    return response
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<ApiResponse<DjangoUser>> {
    return this.makeRequest<DjangoUser>('user/')
  }

  /**
   * Get user profile with extended information
   */
  async getUserProfile(): Promise<ApiResponse<DjangoUserProfile>> {
    return this.makeRequest<DjangoUserProfile>('user/profile/')
  }

  /**
   * Get available AI models
   */
  async getModels(architecture?: string): Promise<ApiResponse<DjangoAIModel[]>> {
    const params = architecture ? `?architecture=${encodeURIComponent(architecture)}` : ''
    return this.makeRequest<DjangoAIModel[]>(`models/${params}`)
  }

  /**
   * Get specific AI model by ID
   */
  async getModel(id: number): Promise<ApiResponse<DjangoAIModel>> {
    return this.makeRequest<DjangoAIModel>(`models/${id}/`)
  }

  /**
   * Get processing tasks for current user
   */
  async getTasks(status?: string): Promise<ApiResponse<DjangoProcessingTask[]>> {
    const params = status ? `?status=${encodeURIComponent(status)}` : ''
    return this.makeRequest<DjangoProcessingTask[]>(`tasks/${params}`)
  }

  /**
   * Get specific processing task by ID
   */
  async getTask(id: number): Promise<ApiResponse<DjangoProcessingTask>> {
    return this.makeRequest<DjangoProcessingTask>(`tasks/${id}/`)
  }

  /**
   * Generate image using Django backend
   */
  async generateImage(params: GenerationRequest): Promise<ApiResponse<GenerationResponse>> {
    return this.makeRequest<GenerationResponse>('generate/', {
      method: 'POST',
      body: JSON.stringify(params)
    })
  }

  /**
   * Get task status by task ID (legacy endpoint)
   */
  async getTaskStatus(taskId: string): Promise<ApiResponse<TaskStatusResponse>> {
    return this.makeRequest<TaskStatusResponse>(`task/${taskId}/`)
  }

  /**
   * List available models (legacy endpoint)
   */
  async listModels(): Promise<ApiResponse<{
    success: boolean
    available_models: Record<string, any>
    model_count: number
    model_directory: string
    architectures: string[]
  }>> {
    return this.makeRequest('models/')
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<ApiResponse<HealthCheckResponse>> {
    return this.makeRequest<HealthCheckResponse>('health/')
  }

  /**
   * Get API info
   */
  async getApiInfo(): Promise<ApiResponse<{
    name: string
    version: string
    description: string
    endpoints: Record<string, string>
  }>> {
    return this.makeRequest('info/')
  }
}

// Export singleton instance
export const djangoApiClient = new DjangoApiClient()

// Export types for use in other modules
export type {
  DjangoUser,
  DjangoUserProfile,
  DjangoAIModel,
  DjangoProcessingTask,
  GenerationRequest,
  GenerationResponse,
  TaskStatusResponse,
  HealthCheckResponse,
  ApiResponse
}
