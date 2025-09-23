/**
 * Role-Based Access Control (RBAC) utilities
 *
 * This module provides utilities for managing user roles and permissions
 * in the application.
 */

export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
}

export interface UserRole {
  userId: string;
  roleId: string;
  assignedAt: Date;
}

// Default roles
export const ROLES = {
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  USER: 'user',
  GUEST: 'guest',
} as const;

// Default permissions
export const PERMISSIONS = {
  // Admin permissions
  MANAGE_USERS: 'manage_users',
  MANAGE_MODELS: 'manage_models',
  MANAGE_CATEGORIES: 'manage_categories',
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_SYSTEM: 'manage_system',

  // User permissions
  CREATE_MODEL: 'create_model',
  EDIT_OWN_MODEL: 'edit_own_model',
  DELETE_OWN_MODEL: 'delete_own_model',
  VIEW_MODELS: 'view_models',
  DOWNLOAD_MODELS: 'download_models',

  // Guest permissions
  VIEW_PUBLIC_MODELS: 'view_public_models',
} as const;

/**
 * Check if a user has a specific role
 */
export function hasRole(userRoles: string[], role: string): boolean {
  return userRoles.includes(role);
}

/**
 * Check if a user has admin access
 */
export function isAdmin(userRoles: string[]): boolean {
  return hasRole(userRoles, ROLES.ADMIN);
}

/**
 * Check if a user has moderator access
 */
export function isModerator(userRoles: string[]): boolean {
  return hasRole(userRoles, ROLES.MODERATOR) || isAdmin(userRoles);
}

/**
 * Check if a user has a specific permission
 */
export function hasPermission(
  userRoles: string[],
  permission: string
): boolean {
  // Admin has all permissions
  if (isAdmin(userRoles)) {
    return true;
  }

  // Define role-permission mappings
  const rolePermissions: Record<string, string[]> = {
    [ROLES.ADMIN]: Object.values(PERMISSIONS),
    [ROLES.MODERATOR]: [
      PERMISSIONS.MANAGE_MODELS,
      PERMISSIONS.MANAGE_CATEGORIES,
      PERMISSIONS.VIEW_ANALYTICS,
      PERMISSIONS.VIEW_MODELS,
      PERMISSIONS.DOWNLOAD_MODELS,
    ],
    [ROLES.USER]: [
      PERMISSIONS.CREATE_MODEL,
      PERMISSIONS.EDIT_OWN_MODEL,
      PERMISSIONS.DELETE_OWN_MODEL,
      PERMISSIONS.VIEW_MODELS,
      PERMISSIONS.DOWNLOAD_MODELS,
    ],
    [ROLES.GUEST]: [PERMISSIONS.VIEW_PUBLIC_MODELS],
  };

  // Check if any of the user's roles have the permission
  return userRoles.some(role => rolePermissions[role]?.includes(permission));
}

/**
 * Get user roles from session or database
 * This is a placeholder - implement based on your auth system
 */
export async function getUserRoles(userId: string): Promise<string[]> {
  // This should be implemented to fetch user roles from your database
  // For now, return a default role
  return [ROLES.USER];
}

/**
 * Check if user can access admin panel
 */
export async function canAccessAdmin(userId: string): Promise<boolean> {
  const userRoles = await getUserRoles(userId);
  return isAdmin(userRoles) || isModerator(userRoles);
}

/**
 * Check if user can manage models
 */
export async function canManageModels(userId: string): Promise<boolean> {
  const userRoles = await getUserRoles(userId);
  return hasPermission(userRoles, PERMISSIONS.MANAGE_MODELS);
}

/**
 * Check if user can manage users
 */
export async function canManageUsers(userId: string): Promise<boolean> {
  const userRoles = await getUserRoles(userId);
  return hasPermission(userRoles, PERMISSIONS.MANAGE_USERS);
}

/**
 * RBAC middleware for protecting routes
 */
export function requireRole(role: string) {
  return async function (userId: string): Promise<boolean> {
    const userRoles = await getUserRoles(userId);
    return hasRole(userRoles, role);
  };
}

/**
 * RBAC middleware for requiring specific permission
 */
export function requirePermission(permission: string) {
  return async function (userId: string): Promise<boolean> {
    const userRoles = await getUserRoles(userId);
    return hasPermission(userRoles, permission);
  };
}

/**
 * Check if system needs setup (placeholder for Django integration)
 */
export async function needsSystemSetup(): Promise<boolean> {
  // This should interface with Django's system setup check
  return false; // Assume setup is complete for now
}

/**
 * Default roles configuration
 */
export const DEFAULT_ROLES = {
  ADMIN: {
    id: 'admin',
    name: 'Administrator',
    permissions: Object.values(PERMISSIONS),
  },
  MODERATOR: {
    id: 'moderator',
    name: 'Moderator',
    permissions: [
      PERMISSIONS.MANAGE_MODELS,
      PERMISSIONS.MANAGE_CATEGORIES,
      PERMISSIONS.VIEW_ANALYTICS,
      PERMISSIONS.VIEW_MODELS,
      PERMISSIONS.DOWNLOAD_MODELS,
    ],
  },
  USER: {
    id: 'user',
    name: 'User',
    permissions: [
      PERMISSIONS.CREATE_MODEL,
      PERMISSIONS.EDIT_OWN_MODEL,
      PERMISSIONS.DELETE_OWN_MODEL,
      PERMISSIONS.VIEW_MODELS,
      PERMISSIONS.DOWNLOAD_MODELS,
    ],
  },
  GUEST: {
    id: 'guest',
    name: 'Guest',
    permissions: [PERMISSIONS.VIEW_PUBLIC_MODELS],
  },
} as const;
