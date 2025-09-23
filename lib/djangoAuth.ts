/**
 * Django Authentication Helper
 * Provides functions to check Django backend authentication and permissions
 */

interface DjangoUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
  is_superuser: boolean;
  date_joined: string;
  last_login?: string;
}

interface DjangoPermissions {
  canCreateUsers: boolean;
  canUpdateUsers: boolean;
  canDeleteUsers: boolean;
  canManageRoles: boolean;
  canCreateRoles: boolean;
  canUpdateRoles: boolean;
  canDeleteRoles: boolean;
  canManagePermissions: boolean;
}

/**
 * Check Django admin access and get user info
 */
export async function checkDjangoAdminAccess(): Promise<{
  user: DjangoUser | null;
  permissions: DjangoPermissions;
}> {
  const djangoApiUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

  const defaultPermissions: DjangoPermissions = {
    canCreateUsers: false,
    canUpdateUsers: false,
    canDeleteUsers: false,
    canManageRoles: false,
    canCreateRoles: false,
    canUpdateRoles: false,
    canDeleteRoles: false,
    canManagePermissions: false,
  };

  try {
    // Check admin access with Django backend
    const response = await fetch(
      `${djangoApiUrl}/api/auth/check-admin-access/`,
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      return { user: null, permissions: defaultPermissions };
    }

    const data = await response.json();

    if (!data.hasAdminAccess) {
      return { user: null, permissions: defaultPermissions };
    }

    // Get user info from Django
    const userResponse = await fetch(
      `${djangoApiUrl}/api/admin/check-access/`,
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!userResponse.ok) {
      return { user: null, permissions: defaultPermissions };
    }

    const userData = await userResponse.json();
    const { user } = userData;

    // Check specific permissions using Django RBAC
    const permissionsResponse = await fetch(
      `${djangoApiUrl}/api/admin/users/${userData.user.id}/permissions/`,
      {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    let permissions = defaultPermissions;

    if (permissionsResponse.ok) {
      const permissionsData = await permissionsResponse.json();
      const userPermissions = permissionsData.permissions ?? [];

      permissions = {
        canCreateUsers:
          userPermissions.includes('users:create') ||
          userPermissions.includes('users:manage'),
        canUpdateUsers:
          userPermissions.includes('users:update') ||
          userPermissions.includes('users:manage'),
        canDeleteUsers:
          userPermissions.includes('users:delete') ||
          userPermissions.includes('users:manage'),
        canManageRoles:
          userPermissions.includes('roles:manage') ||
          userPermissions.includes('roles:create'),
        canCreateRoles:
          userPermissions.includes('roles:create') ||
          userPermissions.includes('roles:manage'),
        canUpdateRoles:
          userPermissions.includes('roles:update') ||
          userPermissions.includes('roles:manage'),
        canDeleteRoles:
          userPermissions.includes('roles:delete') ||
          userPermissions.includes('roles:manage'),
        canManagePermissions: userPermissions.includes('roles:manage'),
      };
    }

    return { user, permissions };
  } catch (error) {
    console.error('Error checking Django admin access:', error);
    return { user: null, permissions: defaultPermissions };
  }
}

/**
 * Check if user has specific permission
 */
export async function checkDjangoPermission(
  permission: string
): Promise<boolean> {
  const { permissions } = await checkDjangoAdminAccess();

  switch (permission) {
    case 'users:create':
      return permissions.canCreateUsers;
    case 'users:update':
      return permissions.canUpdateUsers;
    case 'users:delete':
      return permissions.canDeleteUsers;
    case 'roles:manage':
      return permissions.canManageRoles;
    case 'roles:create':
      return permissions.canCreateRoles;
    case 'roles:update':
      return permissions.canUpdateRoles;
    case 'roles:delete':
      return permissions.canDeleteRoles;
    default:
      return false;
  }
}

/**
 * Convert Django user to frontend User type
 */
export function convertDjangoUserToFrontendUser(djangoUser: DjangoUser) {
  return {
    id: djangoUser.id.toString(),
    name: djangoUser.username,
    email: djangoUser.email,
    image: null,
    avatar: null,
  };
}
