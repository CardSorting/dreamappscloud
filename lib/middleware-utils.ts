import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'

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
    '/auth/signin',
    '/auth/error',
    '/auth/signup',
  ],

  // Protected routes that require authentication
  protected: [
    '/profile',
    '/analytics',
    '/downloads',
    '/generate',
    '/user',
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

  // Redirect to sign-in page for protected routes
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
