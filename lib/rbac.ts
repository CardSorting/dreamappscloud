import { db } from '@/db'
import { users, roles, permissions, userRoles, rolePermissions } from '@/db/schema'
import { eq, and, or, gt, inArray } from 'drizzle-orm'
import { nanoid } from 'nanoid'

// Permission constants
export const PERMISSIONS = {
  // User management
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_MANAGE: 'users:manage',

  // Role management
  ROLES_CREATE: 'roles:create',
  ROLES_READ: 'roles:read',
  ROLES_UPDATE: 'roles:update',
  ROLES_DELETE: 'roles:delete',
  ROLES_MANAGE: 'roles:manage',

  // AI Models management
  MODELS_CREATE: 'models:create',
  MODELS_READ: 'models:read',
  MODELS_UPDATE: 'models:update',
  MODELS_DELETE: 'models:delete',
  MODELS_MANAGE: 'models:manage',
  MODELS_MODERATE: 'models:moderate',

  // Categories management
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_READ: 'categories:read',
  CATEGORIES_UPDATE: 'categories:update',
  CATEGORIES_DELETE: 'categories:delete',
  CATEGORIES_MANAGE: 'categories:manage',

  // System administration
  SYSTEM_READ: 'system:read',
  SYSTEM_MANAGE: 'system:manage',
  SYSTEM_ANALYTICS: 'system:analytics',
  SYSTEM_LOGS: 'system:logs',

  // Content moderation
  CONTENT_MODERATE: 'content:moderate',
  CONTENT_REVIEW: 'content:review',
  CONTENT_APPROVE: 'content:approve',
  CONTENT_REJECT: 'content:reject',

  // Admin panel access
  ADMIN_ACCESS: 'admin:access',
  ADMIN_DASHBOARD: 'admin:dashboard',
} as const

// Default roles
export const DEFAULT_ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  USER: 'user',
} as const

// Role definitions with their permissions
export const ROLE_PERMISSIONS = {
  [DEFAULT_ROLES.SUPER_ADMIN]: [
    // Full system access
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.ADMIN_DASHBOARD,
    PERMISSIONS.SYSTEM_MANAGE,
    PERMISSIONS.SYSTEM_READ,
    PERMISSIONS.SYSTEM_ANALYTICS,
    PERMISSIONS.SYSTEM_LOGS,
    
    // Full user management
    PERMISSIONS.USERS_MANAGE,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE,
    
    // Full role management
    PERMISSIONS.ROLES_MANAGE,
    PERMISSIONS.ROLES_CREATE,
    PERMISSIONS.ROLES_READ,
    PERMISSIONS.ROLES_UPDATE,
    PERMISSIONS.ROLES_DELETE,
    
    // Full content management
    PERMISSIONS.MODELS_MANAGE,
    PERMISSIONS.MODELS_CREATE,
    PERMISSIONS.MODELS_READ,
    PERMISSIONS.MODELS_UPDATE,
    PERMISSIONS.MODELS_DELETE,
    PERMISSIONS.MODELS_MODERATE,
    
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.CATEGORIES_CREATE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_UPDATE,
    PERMISSIONS.CATEGORIES_DELETE,
    
    // Full content moderation
    PERMISSIONS.CONTENT_MODERATE,
    PERMISSIONS.CONTENT_REVIEW,
    PERMISSIONS.CONTENT_APPROVE,
    PERMISSIONS.CONTENT_REJECT,
  ],
  
  [DEFAULT_ROLES.ADMIN]: [
    // Admin panel access
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.ADMIN_DASHBOARD,
    PERMISSIONS.SYSTEM_READ,
    PERMISSIONS.SYSTEM_ANALYTICS,
    
    // User management (limited)
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_UPDATE,
    
    // Role reading only
    PERMISSIONS.ROLES_READ,
    
    // Content management
    PERMISSIONS.MODELS_MANAGE,
    PERMISSIONS.MODELS_CREATE,
    PERMISSIONS.MODELS_READ,
    PERMISSIONS.MODELS_UPDATE,
    PERMISSIONS.MODELS_DELETE,
    PERMISSIONS.MODELS_MODERATE,
    
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.CATEGORIES_CREATE,
    PERMISSIONS.CATEGORIES_READ,
    PERMISSIONS.CATEGORIES_UPDATE,
    PERMISSIONS.CATEGORIES_DELETE,
    
    // Content moderation
    PERMISSIONS.CONTENT_MODERATE,
    PERMISSIONS.CONTENT_REVIEW,
    PERMISSIONS.CONTENT_APPROVE,
    PERMISSIONS.CONTENT_REJECT,
  ],
  
  [DEFAULT_ROLES.MODERATOR]: [
    // Limited admin access
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.ADMIN_DASHBOARD,
    
    // Read-only user access
    PERMISSIONS.USERS_READ,
    
    // Content moderation
    PERMISSIONS.MODELS_READ,
    PERMISSIONS.MODELS_MODERATE,
    PERMISSIONS.CATEGORIES_READ,
    
    PERMISSIONS.CONTENT_MODERATE,
    PERMISSIONS.CONTENT_REVIEW,
    PERMISSIONS.CONTENT_APPROVE,
    PERMISSIONS.CONTENT_REJECT,
  ],
  
  [DEFAULT_ROLES.USER]: [
    // Basic user permissions (no admin access)
  ],
}

// Initialize default roles and permissions
export async function initializeRBAC() {
  try {
    // Create default permissions
    const permissionEntries = Object.values(PERMISSIONS).map(permission => {
      const parts = permission.split(':')
      const resource = parts[0] || 'unknown'
      const action = parts[1] || 'unknown'
      return {
        id: nanoid(),
        name: permission,
        resource,
        action,
        description: `${action} access for ${resource}`,
      }
    })

    // Insert permissions (ignore duplicates)
    for (const permission of permissionEntries) {
      try {
        await db.insert(permissions).values(permission).onConflictDoNothing()
      } catch (error) {
        // Permission already exists, continue
      }
    }

    // Create default roles
    const roleEntries = Object.entries(DEFAULT_ROLES).map(([key, value]) => ({
      id: nanoid(),
      name: value,
      description: `Default ${key.toLowerCase().replace('_', ' ')} role`,
      isSystem: true,
    }))

    for (const role of roleEntries) {
      try {
        await db.insert(roles).values(role).onConflictDoNothing()
      } catch (error) {
        // Role already exists, continue
      }
    }

    // Assign permissions to roles
    for (const [roleName, rolePermissionsList] of Object.entries(ROLE_PERMISSIONS)) {
      const roleData = await db
        .select()
        .from(roles)
        .where(eq(roles.name, roleName))
        .limit(1)

      if (roleData.length === 0) continue

      const roleId = roleData[0]!.id

      for (const permissionName of rolePermissionsList) {
        const permissionData = await db
          .select()
          .from(permissions)
          .where(eq(permissions.name, permissionName))
          .limit(1)

        if (permissionData.length === 0) continue

        const permissionId = permissionData[0]!.id

        try {
          await db.insert(rolePermissions).values({
            id: nanoid(),
            roleId,
            permissionId,
          }).onConflictDoNothing()
        } catch (error) {
          // Permission already assigned, continue
        }
      }
    }

    console.log('RBAC system initialized successfully')
  } catch (error) {
    console.error('Failed to initialize RBAC system:', error)
    throw error
  }
}

// Get user permissions
export async function getUserPermissions(userId: string): Promise<string[]> {
  try {
    const userPermissions = await db
      .select({
        permission: permissions.name,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .innerJoin(rolePermissions, eq(roles.id, rolePermissions.roleId))
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(userRoles.userId, userId))

    return userPermissions.map(p => p.permission)
  } catch (error) {
    console.error('Failed to get user permissions:', error)
    return []
  }
}

// Get user roles
export async function getUserRoles(userId: string) {
  try {
    const userRoleData = await db
      .select({
        id: roles.id,
        name: roles.name,
        description: roles.description,
        isSystem: roles.isSystem,
        assignedAt: userRoles.assignedAt,
        expiresAt: userRoles.expiresAt,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId))

    return userRoleData
  } catch (error) {
    console.error('Failed to get user roles:', error)
    return []
  }
}

// Check if user has permission
export async function hasPermission(userId: string, permission: string): Promise<boolean> {
  try {
    const userPermissions = await getUserPermissions(userId)
    return userPermissions.includes(permission)
  } catch (error) {
    console.error('Failed to check user permission:', error)
    return false
  }
}

// Check if user has any of the permissions
export async function hasAnyPermission(userId: string, permissions: string[]): Promise<boolean> {
  try {
    const userPermissions = await getUserPermissions(userId)
    return permissions.some(permission => userPermissions.includes(permission))
  } catch (error) {
    console.error('Failed to check user permissions:', error)
    return false
  }
}

// Check if user has all permissions
export async function hasAllPermissions(userId: string, permissions: string[]): Promise<boolean> {
  try {
    const userPermissions = await getUserPermissions(userId)
    return permissions.every(permission => userPermissions.includes(permission))
  } catch (error) {
    console.error('Failed to check user permissions:', error)
    return false
  }
}

// Check if user has role
export async function hasRole(userId: string, roleName: string): Promise<boolean> {
  try {
    const userRoleData = await getUserRoles(userId)
    return userRoleData.some(role => role.name === roleName)
  } catch (error) {
    console.error('Failed to check user role:', error)
    return false
  }
}

// Check if user is admin (has admin access)
export async function isAdmin(userId: string): Promise<boolean> {
  return await hasPermission(userId, PERMISSIONS.ADMIN_ACCESS)
}

// Check if user is super admin
export async function isSuperAdmin(userId: string): Promise<boolean> {
  return await hasRole(userId, DEFAULT_ROLES.SUPER_ADMIN)
}

// Assign role to user
export async function assignRole(userId: string, roleName: string, assignedBy?: string): Promise<boolean> {
  try {
    const roleData = await db
      .select()
      .from(roles)
      .where(eq(roles.name, roleName))
      .limit(1)

    if (roleData.length === 0) {
      throw new Error(`Role ${roleName} not found`)
    }

    const roleId = roleData[0]!.id

    // Check if user already has this role
    const existingRole = await db
      .select()
      .from(userRoles)
      .where(
        and(
          eq(userRoles.userId, userId),
          eq(userRoles.roleId, roleId)
        )
      )
      .limit(1)

    if (existingRole.length > 0) {
      return false // User already has this role
    }

    await db.insert(userRoles).values({
      id: nanoid(),
      userId,
      roleId,
      assignedBy,
    })

    return true
  } catch (error) {
    console.error('Failed to assign role:', error)
    return false
  }
}

// Remove role from user
export async function removeRole(userId: string, roleName: string): Promise<boolean> {
  try {
    const roleData = await db
      .select()
      .from(roles)
      .where(eq(roles.name, roleName))
      .limit(1)

    if (roleData.length === 0) {
      throw new Error(`Role ${roleName} not found`)
    }

    const roleId = roleData[0]!.id

    await db
      .delete(userRoles)
      .where(
        and(
          eq(userRoles.userId, userId),
          eq(userRoles.roleId, roleId)
        )
      )

    return true
  } catch (error) {
    console.error('Failed to remove role:', error)
    return false
  }
}

// Get all roles
export async function getAllRoles() {
  try {
    return await db.select().from(roles)
  } catch (error) {
    console.error('Failed to get all roles:', error)
    return []
  }
}

// Get all permissions
export async function getAllPermissions() {
  try {
    return await db.select().from(permissions)
  } catch (error) {
    console.error('Failed to get all permissions:', error)
    return []
  }
}

// Get role permissions
export async function getRolePermissions(roleId: string) {
  try {
    const rolePerms = await db
      .select({
        id: permissions.id,
        name: permissions.name,
        resource: permissions.resource,
        action: permissions.action,
        description: permissions.description,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(eq(rolePermissions.roleId, roleId))

    return rolePerms
  } catch (error) {
    console.error('Failed to get role permissions:', error)
    return []
  }
}

// Permission middleware function
export function requirePermission(permission: string) {
  return async (userId: string) => {
    return await hasPermission(userId, permission)
  }
}

// Role middleware function
export function requireRole(roleName: string) {
  return async (userId: string) => {
    return await hasRole(userId, roleName)
  }
}

// Admin middleware function
export function requireAdmin() {
  return async (userId: string) => {
    return await isAdmin(userId)
  }
}

// Check if system needs setup (no super admin exists)
export async function needsSystemSetup(): Promise<boolean> {
  try {
    // Check if super admin role exists
    const superAdminRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, DEFAULT_ROLES.SUPER_ADMIN))
      .limit(1)

    if (superAdminRole.length === 0) {
      return true // No super admin role, needs setup
    }

    // Check if any users have super admin role
    const superAdminUsers = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.roleId, superAdminRole[0]!.id))

    return superAdminUsers.length === 0 // No super admin users, needs setup
  } catch (error) {
    console.error('Failed to check system setup status:', error)
    return true // Assume needs setup on error
  }
}
