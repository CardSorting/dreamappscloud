/**
 * Django API Client for DreamFast Backend Integration
 *
 * This client handles communication with the Django backend API,
 * providing a clean interface for the Next.js frontend to interact
 * with the Django REST API endpoints.
 */

import type {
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
      baseUrl: process.env.DJANGO_API_URL ?? 'http://localhost:8000',
      apiVersion: 'v1',
      timeout: parseInt(process.env.DJANGO_API_TIMEOUT ?? '30000'),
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
          error: data.error ?? data.detail ?? `HTTP ${response.status}`,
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
   * Create a new AI model
   */
  async createModel(data: unknown): Promise<DjangoAPIResponse<DjangoAIModel>> {
    return this.makeRequest<DjangoAIModel>('models/', {
      method: 'POST',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json',
      },
    });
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
    if (isFavorite !== undefined) {
      params.append('is_favorite', isFavorite.toString());
    }
    if (isPublic !== undefined) {
      params.append('is_public', isPublic.toString());
    }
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
            errorData.error ?? errorData.detail ?? `HTTP ${response.status}`,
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

  // ==================== ADMIN API METHODS ====================

  /**
   * Check if current user has admin access
   */
  async checkAdminAccess(): Promise<{
    success: boolean;
    hasAdminAccess?: boolean;
    isSuperUser?: boolean;
    user?: any;
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/check-access/', {
        method: 'GET',
      });
      return {
        success: true,
        hasAdminAccess: (response.data as any)?.hasAdminAccess,
        isSuperUser: (response.data as any)?.isSuperUser,
        user: (response.data as any)?.user,
      };
    } catch (error) {
      console.error('Error checking admin access:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to check admin access',
      };
    }
  }

  /**
   * Get admin dashboard statistics
   */
  async getAdminStats(): Promise<{
    success: boolean;
    stats?: any;
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/stats/', {
        method: 'GET',
      });
      return {
        success: true,
        stats: (response.data as any)?.stats,
      };
    } catch (error) {
      console.error('Error getting admin stats:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to get admin stats',
      };
    }
  }

  /**
   * Get recent admin activity
   */
  async getAdminActivity(): Promise<{
    success: boolean;
    activities?: any[];
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/activity/', {
        method: 'GET',
      });
      return {
        success: true,
        activities: (response.data as any)?.activities,
      };
    } catch (error) {
      console.error('Error getting admin activity:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get admin activity',
      };
    }
  }

  /**
   * Get users with pagination and search
   */
  async getAdminUsers(params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<{
    success: boolean;
    data?: {
      users: any[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
    };
    error?: string;
  }> {
    try {
      const queryParams = new URLSearchParams({
        page: params.page.toString(),
        limit: params.limit.toString(),
        ...(params.search && { search: params.search }),
      });

      const response = await this.makeRequest(`admin/users/?${queryParams}`, {
        method: 'GET',
      });
      return {
        success: true,
        data: (response.data as any)?.data,
      };
    } catch (error) {
      console.error('Error getting admin users:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to get admin users',
      };
    }
  }

  /**
   * Create a new user
   */
  async createAdminUser(userData: {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    password: string;
    is_staff?: boolean;
    is_active?: boolean;
  }): Promise<{
    success: boolean;
    user?: any;
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/users/create/', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
      return {
        success: true,
        user: (response.data as any)?.user,
      };
    } catch (error) {
      console.error('Error creating admin user:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create admin user',
      };
    }
  }

  /**
   * Update user information
   */
  async updateAdminUser(
    userId: number,
    userData: any
  ): Promise<{
    success: boolean;
    user?: any;
    error?: string;
  }> {
    try {
      const response = await this.makeRequest(`admin/users/${userId}/`, {
        method: 'PATCH',
        body: JSON.stringify(userData),
      });
      return {
        success: true,
        user: (response.data as any)?.user,
      };
    } catch (error) {
      console.error('Error updating admin user:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to update admin user',
      };
    }
  }

  /**
   * Delete a user
   */
  async deleteAdminUser(userId: number): Promise<{
    success: boolean;
    message?: string;
    error?: string;
  }> {
    try {
      const response = await this.makeRequest(`admin/users/${userId}/delete/`, {
        method: 'DELETE',
      });
      return {
        success: true,
        message: (response.data as any)?.message,
      };
    } catch (error) {
      console.error('Error deleting admin user:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete admin user',
      };
    }
  }

  /**
   * Get all roles
   */
  async getAdminRoles(): Promise<{
    success: boolean;
    roles?: any[];
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/roles/', {
        method: 'GET',
      });
      return {
        success: true,
        roles: (response.data as any)?.roles,
      };
    } catch (error) {
      console.error('Error getting admin roles:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to get admin roles',
      };
    }
  }

  /**
   * Get all permissions
   */
  async getAdminPermissions(): Promise<{
    success: boolean;
    permissions?: any[];
    error?: string;
  }> {
    try {
      const response = await this.makeRequest('admin/permissions/', {
        method: 'GET',
      });
      return {
        success: true,
        permissions: (response.data as any)?.permissions,
      };
    } catch (error) {
      console.error('Error getting admin permissions:', error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to get admin permissions',
      };
    }
  }
}

// Export singleton instance
export const djangoApiClient = new DjangoApiClient();
