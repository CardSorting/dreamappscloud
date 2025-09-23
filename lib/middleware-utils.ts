import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { hasPermission, PERMISSIONS, needsSystemSetup } from '@/lib/rbac'
import { djangoRbacClient } from '@/lib/djangoRbacClient'

// Route configuration
export const ROUTE_CONFIG = {
  // Public routes that don't require authentication
  public: [
    '/',
    '/search',
    '/categories',
    '/featured',
    '/rankings',
    '/apps',
    '/ai-models',
    '/auth/signin',
    '/auth/error',
    '/auth/signup',
    '/admin-setup',
  ],

  // Protected routes that require authentication
  protected: [
    '/profile',
    '/analytics',
    '/downloads',
    '/generate',
    '/user',
  ],

  // Admin routes that require admin access
  admin: [
    '/admin',
  ],

  // Admin API routes that require admin access
  adminApi: [
    '/api/admin/',
  ],

  // Admin setup API routes that don't require admin access
  adminSetupApi: [
    '/api/admin/setup/check',
    '/api/admin/setup/create-super-admin',
  ],

  // Protected API routes that require authentication
  protectedApi: [
    '/api/user',
    '/api/generate-image',
    '/api/jobs',
  ],

  // Public API routes that don't need sessions
  publicApi: [
    '/api/cache-',
    '/api/search',
    '/api/rankings',
    '/api/categories',
    '/api/health',
  ],

  // Routes that should be skipped entirely
  skip: [
    '/_next/',
    '/api/auth',
  ],
} as const

// Helper functions
export function matchesPatterns(pathname: string, patterns: readonly string[]): boolean {
  return patterns.some(pattern => pathname.startsWith(pattern))
}

export function isStaticFile(pathname: string): boolean {
  return pathname.includes('.') && 
    /\.(svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|eot)$/i.test(pathname)
}

export function shouldSkipMiddleware(pathname: string): boolean {
  return (
    matchesPatterns(pathname, ROUTE_CONFIG.skip) ||
    isStaticFile(pathname)
  )
}

export function isProtectedRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.protected)
}

export function isProtectedApiRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.protectedApi)
}

export function isPublicApiRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.publicApi)
}

export function isAdminRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.admin)
}

export function isAdminApiRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.adminApi)
}

export function isAdminSetupApiRoute(pathname: string): boolean {
  return matchesPatterns(pathname, ROUTE_CONFIG.adminSetupApi)
}

// Authentication helpers
export async function authenticateRequest(req: NextRequest): Promise<{
  session: any | null
  error?: string
}> {
  try {
    const session = await auth()
    return { session }
  } catch (error) {
    console.error('Authentication error in middleware:', error)
    return { 
      session: null, 
      error: error instanceof Error ? error.message : 'Authentication failed'
    }
  }
}

export function handleUnauthorizedRequest(
  req: NextRequest,
  pathname: string,
  isApiRoute: boolean
): NextResponse {
  if (isApiRoute) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }

  // For admin routes, don't reveal the admin path in callbackUrl for security
  if (pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/auth/signin', req.url))
  }

  // Redirect to sign-in page for other protected routes
  const signInUrl = new URL('/auth/signin', req.url)
  signInUrl.searchParams.set('callbackUrl', pathname)
  return NextResponse.redirect(signInUrl)
}

export function handleAuthError(
  req: NextRequest,
  isApiRoute: boolean,
  error?: string
): NextResponse {
  if (isApiRoute) {
    return NextResponse.json(
      { error: error || 'Authentication failed' },
      { status: 500 }
    )
  }

  return NextResponse.redirect(new URL('/auth/error', req.url))
}

export function handleForbiddenRequest(
  req: NextRequest,
  isApiRoute: boolean
): NextResponse {
  if (isApiRoute) {
    return NextResponse.json(
      { error: 'Forbidden - Insufficient permissions' },
      { status: 403 }
    )
  }

  // Redirect to home or show access denied page
  return NextResponse.redirect(new URL('/?error=access-denied', req.url))
}

export async function checkAdminAccess(userId: string): Promise<boolean> {
  try {
    // Use Django RBAC client to check admin access
    const response = await djangoRbacClient.checkAdminAccess()
    return Boolean(response.success && response.data?.hasAdminAccess === true)
  } catch (error) {
    console.error('Failed to check admin access via Django:', error)
    return false
  }
}

export async function handleAdminSetupRedirect(req: NextRequest): Promise<NextResponse | null> {
  try {
    // Use Django RBAC client to check if system needs setup
    const response = await djangoRbacClient.checkSystemSetup()
    if (response.success && response.data?.needsSetup) {
      return NextResponse.redirect(new URL('/admin-setup', req.url))
    }
    return null
  } catch (error) {
    console.error('Failed to check system setup status via Django:', error)
    return null
  }
}
