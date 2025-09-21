import { NextRequest, NextResponse } from 'next/server'
import { initializeServer, isServerInitialized } from '@/lib/serverInit'
import {
  shouldSkipMiddleware,
  isProtectedRoute,
  isProtectedApiRoute,
  isPublicApiRoute,
  authenticateRequest,
  handleUnauthorizedRequest,
  handleAuthError,
} from '@/lib/middleware-utils'

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Initialize server services on first request (only for API routes)
  if (pathname.startsWith('/api/') && !isServerInitialized()) {
    try {
      await initializeServer()
    } catch (error) {
      console.error('Failed to initialize server in middleware:', error)
      // Continue with request even if initialization fails
    }
  }

  // Skip middleware for static files and NextAuth routes
  if (shouldSkipMiddleware(pathname)) {
    return NextResponse.next()
  }

  // Skip middleware for public API routes that don't need sessions
  if (isPublicApiRoute(pathname)) {
    return NextResponse.next()
  }

  // Check if route requires authentication
  const isRouteProtected = isProtectedRoute(pathname)
  const isApiProtected = isProtectedApiRoute(pathname)

  if (isRouteProtected || isApiProtected) {
    const { session, error } = await authenticateRequest(req)
    
    if (error) {
      return handleAuthError(req, isApiProtected, error)
    }
    
    if (!session?.user) {
      return handleUnauthorizedRequest(req, pathname, isApiProtected)
    }
  }

  return NextResponse.next()
}

// Use Node.js runtime for database and auth compatibility
export const runtime = 'nodejs'

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api/auth (NextAuth routes)
     * - static files
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
  ],
}
