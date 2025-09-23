/**
 * Django RBAC API Client for Next.js Admin Panel
 * 
 * This client handles communication with the Django RBAC backend API,
 * providing a clean interface for the Next.js admin panel to interact
 * with the Django RBAC endpoints.
 */

interface DjangoRbacConfig {
  baseUrl: string
  timeout: number
}

export interface DjangoRole {
  id: string
  name: string
  description: string
  is_system: boolean
  color?: string
  icon?: string
  user_count: number
  permission_count: number
  permissions: DjangoPermission[]
  created_at: string
  updated_at: string
}

export interface DjangoPermission {
  id: string
  name: string
  resource: string
  action: string
  description: string
  created_at: string
  updated_at: string
}

export interface DjangoUser {
  id: string
  name: string
  username: string
  email: string
  image?: string
  emailVerified: boolean
  roles: DjangoUserRole[]
  rolesCount: number
  isActive: boolean
  dateJoined: string
  lastLogin?: string
}

export interface DjangoUserRole {
  id: string
  name: string
  description: string
  is_system: boolean
  assigned_at: string
  expires_at?: string
  assigned_by?: string
  roleName?: string  // For compatibility with existing code
}

export interface DjangoAuditLog {
  id: string
  action: string
  performed_by?: {
    id: string
    username: string
    email: string
  }
  target_user?: {
    id: string
    username: string
    email: string
  }
  target_role?: {
    id: string
    name: string
  }
  target_permission?: {
    id: string
    name: string
  }
  details: Record<string, any>
  ip_address?: string
  created_at: string
}

export interface DjangoApiResponse<T> {
  success?: boolean
  data?: T
  error?: string
  status?: number
}

export interface DjangoPaginationResponse<T> {
  users?: T[]
  roles?: T[]
  audit_logs?: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export class DjangoRbacClient {
  private config: DjangoRbacConfig

  constructor(config?: Partial<DjangoRbacConfig>) {
    this.config = {
      baseUrl: process.env.NEXT_PUBLIC_DJANGO_URL || 'http://localhost:8000',
      timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || '30000'),
      ...config
    }
  }

  /**
   * Make API request to Django backend
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<DjangoApiResponse<T>> {
    const url = `${this.config.baseUrl}/api${endpoint}`
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>)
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
   * Check if current user has admin access
   */
  async checkAdminAccess(): Promise<DjangoApiResponse<{
    hasAdminAccess: boolean
    userId?: string
    userEmail?: string
    username?: string
  }>> {
    return this.makeRequest('/auth/check-admin-access/')
  }

  /**
   * Check if system needs initial setup
   */
  async checkSystemSetup(): Promise<DjangoApiResponse<{
    needsSetup: boolean
  }>> {
    return this.makeRequest('/admin/setup/check/')
  }

  /**
   * Create initial super admin user
   */
  async createSuperAdmin(data: {
    username: string
    email: string
    password: string
  }): Promise<DjangoApiResponse<{
    success: boolean
    message: string
    userId?: string
  }>> {
    return this.makeRequest('/admin/setup/create-super-admin/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  /**
   * Get all roles with permissions
   */
  async getRoles(): Promise<DjangoApiResponse<{
    roles: DjangoRole[]
    availablePermissions: DjangoPermission[]
  }>> {
    return this.makeRequest('/admin/roles/')
  }

  /**
   * Create a new role
   */
  async createRole(data: {
    name: string
    description?: string
    permissions: string[]
  }): Promise<DjangoApiResponse<{
    role: DjangoRole
  }>> {
    return this.makeRequest('/admin/roles/', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  }

  /**
   * Update a role
   */
  async updateRole(roleId: string, data: {
    name: string
    description?: string
    permissions: string[]
  }): Promise<DjangoApiResponse<{
    role: DjangoRole
  }>> {
    return this.makeRequest(`/admin/roles/${roleId}/`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  /**
   * Delete a role
   */
  async deleteRole(roleId: string): Promise<DjangoApiResponse<{
    success: boolean
    message: string
  }>> {
    return this.makeRequest(`/admin/roles/${roleId}/`, {
      method: 'DELETE'
    })
  }

  /**
   * Get all users with pagination and search
   */
  async getUsers(params: {
    page?: number
    limit?: number
    search?: string
  } = {}): Promise<DjangoApiResponse<DjangoPaginationResponse<DjangoUser>>> {
    const searchParams = new URLSearchParams()
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())
    if (params.search) searchParams.set('search', params.search)

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/admin/users/?${queryString}` : '/admin/users/'
    
    return this.makeRequest(endpoint)
  }

  /**
   * Update user roles
   */
  async updateUserRoles(userId: string, data: {
    roles: string[]
  }): Promise<DjangoApiResponse<{
    success: boolean
    message: string
    roles: DjangoUserRole[]
  }>> {
    return this.makeRequest(`/admin/users/${userId}/roles/`, {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  }

  /**
   * Get user permissions
   */
  async getUserPermissions(userId: string): Promise<DjangoApiResponse<{
    permissions: string[]
    roles: DjangoUserRole[]
  }>> {
    return this.makeRequest(`/admin/users/${userId}/permissions/`)
  }

  /**
   * Get RBAC audit logs
   */
  async getAuditLogs(params: {
    page?: number
    limit?: number
  } = {}): Promise<DjangoApiResponse<DjangoPaginationResponse<DjangoAuditLog>>> {
    const searchParams = new URLSearchParams()
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())

    const queryString = searchParams.toString()
    const endpoint = queryString ? `/admin/audit-logs/?${queryString}` : '/admin/audit-logs/'
    
    return this.makeRequest(endpoint)
  }
}

// Export singleton instance
export const djangoRbacClient = new DjangoRbacClient()
