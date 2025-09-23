/**
 * Django API Client for DreamFast Backend Integration
 *
 * This client handles communication with the Django backend API,
 * providing a clean interface for the Next.js frontend to interact
 * with the Django REST API endpoints.
 */

import {
  DjangoAIModel,
  DjangoAPIResponse,
  DjangoGenerationRequest,
  DjangoGenerationResponse,
  DjangoHealthResponse,
  DjangoProcessingTask,
  DjangoTaskStatusResponse,
  DjangoUser,
  DjangoUserProfile,
} from './djangoSchema';

interface DjangoApiConfig {
  baseUrl: string;
  apiVersion: string;
  timeout: number;
}

export class DjangoApiClient {
  private config: DjangoApiConfig;
  private authToken: string | null = null;

  constructor(config?: Partial<DjangoApiConfig>) {
    this.config = {
      baseUrl: process.env.DJANGO_API_URL || 'http://localhost:8000',
      apiVersion: 'v1',
      timeout: parseInt(process.env.DJANGO_API_TIMEOUT || '30000'),
      ...config,
    };
  }

  /**
   * Set authentication token for API requests
   */
  setAuthToken(token: string): void {
    this.authToken = token;
  }

  /**
   * Clear authentication token
   */
  clearAuthToken(): void {
    this.authToken = null;
  }

  /**
   * Make authenticated API request
   */
  async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<DjangoAPIResponse<T>> {
    const url = `${this.config.baseUrl}/api/${this.config.apiVersion}/${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    // Add authentication if token is available
    if (this.authToken) {
      headers['Authorization'] = `Token ${this.authToken}`;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(
        () => controller.abort(),
        this.config.timeout
      );

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || data.detail || `HTTP ${response.status}`,
          status: response.status,
        };
      }

      return {
        success: true,
        data,
        status: response.status,
      };
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            success: false,
            error: 'Request timeout',
            status: 408,
          };
        }
        return {
          success: false,
          error: error.message,
          status: 0,
        };
      }
      return {
        success: false,
        error: 'Unknown error occurred',
        status: 0,
      };
    }
  }

  /**
   * Authenticate user and get token
   */
  async authenticate(
    username: string,
    password: string
  ): Promise<DjangoAPIResponse<{ token: string }>> {
    const response = await this.makeRequest<{ token: string }>('auth/token/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });

    if (response.success && response.data?.token) {
      this.setAuthToken(response.data.token);
    }

    return response;
  }

  /**
   * Get current user profile
   */
  async getCurrentUser(): Promise<DjangoAPIResponse<DjangoUser>> {
    return this.makeRequest<DjangoUser>('user/');
  }

  /**
   * Get user profile with extended information
   */
  async getUserProfile(): Promise<DjangoAPIResponse<DjangoUserProfile>> {
    return this.makeRequest<DjangoUserProfile>('user/profile/');
  }

  /**
   * Get available AI models
   */
  async getModels(
    architecture?: string
  ): Promise<DjangoAPIResponse<DjangoAIModel[]>> {
    const params = architecture
      ? `?architecture=${encodeURIComponent(architecture)}`
      : '';
    return this.makeRequest<DjangoAIModel[]>(`models/${params}`);
  }

  /**
   * Get categories
   */
  async getCategories(): Promise<DjangoAPIResponse<any[]>> {
    return this.makeRequest<any[]>(`categories/`);
  }

  /**
   * Get reviews for a specific model
   */
  async getReviews(modelId?: string): Promise<DjangoAPIResponse<any[]>> {
    const params = modelId ? `?model_id=${encodeURIComponent(modelId)}` : '';
    return this.makeRequest<any[]>(`reviews/${params}`);
  }

  /**
   * Get specific AI model by ID
   */
  async getModel(id: number): Promise<DjangoAPIResponse<DjangoAIModel>> {
    return this.makeRequest<DjangoAIModel>(`models/${id}/`);
  }

  /**
   * Get processing tasks for current user
   */
  async getTasks(
    status?: string
  ): Promise<DjangoAPIResponse<DjangoProcessingTask[]>> {
    const params = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.makeRequest<DjangoProcessingTask[]>(`tasks/${params}`);
  }

  /**
   * Get specific processing task by ID
   */
  async getTask(id: number): Promise<DjangoAPIResponse<DjangoProcessingTask>> {
    return this.makeRequest<DjangoProcessingTask>(`tasks/${id}/`);
  }

  /**
   * Generate image using Django backend
   */
  async generateImage(
    params: DjangoGenerationRequest
  ): Promise<DjangoAPIResponse<DjangoGenerationResponse>> {
    return this.makeRequest<DjangoGenerationResponse>('generate/', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  /**
   * Get task status by task ID (legacy endpoint)
   */
  async getTaskStatus(
    taskId: string
  ): Promise<DjangoAPIResponse<DjangoTaskStatusResponse>> {
    return this.makeRequest<DjangoTaskStatusResponse>(`task/${taskId}/`);
  }

  /**
   * List available models (legacy endpoint)
   */
  async listModels(): Promise<
    DjangoAPIResponse<{
      success: boolean;
      available_models: Record<string, any>;
      model_count: number;
      model_directory: string;
      architectures: string[];
    }>
  > {
    return this.makeRequest('models/');
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<DjangoAPIResponse<DjangoHealthResponse>> {
    return this.makeRequest<DjangoHealthResponse>('health/');
  }

  /**
   * Get API keys for current user
   */
  async getApiKeys(): Promise<DjangoAPIResponse<any[]>> {
    return this.makeRequest<any[]>('api-keys/');
  }

  /**
   * Create a new API key
   */
  async createApiKey(data: {
    name: string;
    can_generate_images?: boolean;
    can_manage_models?: boolean;
    can_access_admin?: boolean;
  }): Promise<DjangoAPIResponse<any>> {
    return this.makeRequest<any>('api-keys/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get generation history for current user
   */
  async getGenerationHistory(
    isFavorite?: boolean,
    isPublic?: boolean
  ): Promise<DjangoAPIResponse<any[]>> {
    const params = new URLSearchParams();
    if (isFavorite !== undefined)
      params.append('is_favorite', isFavorite.toString());
    if (isPublic !== undefined) params.append('is_public', isPublic.toString());
    const queryString = params.toString();
    return this.makeRequest<any[]>(
      `generation-history/${queryString ? `?${queryString}` : ''}`
    );
  }

  /**
   * Create generation history entry
   */
  async createGenerationHistory(data: {
    task: number;
    is_favorite?: boolean;
    rating?: number;
    tags?: string[];
    notes?: string;
    is_public?: boolean;
  }): Promise<DjangoAPIResponse<any>> {
    return this.makeRequest<any>('generation-history/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Update generation history entry
   */
  async updateGenerationHistory(
    id: number,
    data: {
      is_favorite?: boolean;
      rating?: number;
      tags?: string[];
      notes?: string;
      is_public?: boolean;
    }
  ): Promise<DjangoAPIResponse<any>> {
    return this.makeRequest<any>(`generation-history/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /**
   * Delete generation history entry
   */
  async deleteGenerationHistory(id: number): Promise<DjangoAPIResponse<void>> {
    return this.makeRequest<void>(`generation-history/${id}/`, {
      method: 'DELETE',
    });
  }

  /**
   * Get specific generation history entry
   */
  async getGenerationHistoryEntry(id: number): Promise<DjangoAPIResponse<any>> {
    return this.makeRequest<any>(`generation-history/${id}/`);
  }

  /**
   * Download image from task
   */
  async downloadImage(taskId: number): Promise<DjangoAPIResponse<Blob>> {
    const url = `${this.config.baseUrl}/api/${this.config.apiVersion}/tasks/${taskId}/download/`;

    const headers: Record<string, string> = {};
    if (this.authToken) {
      headers['Authorization'] = `Token ${this.authToken}`;
    }

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error:
            errorData.error || errorData.detail || `HTTP ${response.status}`,
          status: response.status,
        };
      }

      const blob = await response.blob();
      return {
        success: true,
        data: blob,
        status: response.status,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Download failed',
        status: 0,
      };
    }
  }

  /**
   * Get image URL for a task
   */
  getImageUrl(taskId: number): string {
    return `${this.config.baseUrl}/api/${this.config.apiVersion}/tasks/${taskId}/image/`;
  }

  /**
   * Search across models, categories, and reviews
   */
  async search(query: string): Promise<
    DjangoAPIResponse<{
      models: any[];
      categories: any[];
      reviews: any[];
      query: string;
      total_results: number;
    }>
  > {
    return this.makeRequest(`search/?q=${encodeURIComponent(query)}`);
  }

  /**
   * Get API info
   */
  async getApiInfo(): Promise<
    DjangoAPIResponse<{
      name: string;
      version: string;
      description: string;
      endpoints: Record<string, string>;
    }>
  > {
    return this.makeRequest('info/');
  }
}

// Export singleton instance
export const djangoApiClient = new DjangoApiClient();
