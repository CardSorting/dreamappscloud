import { NextRequest, NextResponse } from 'next/server';
import { initializeServer, isServerInitialized } from '@/lib/serverInit';
import {
  shouldSkipMiddleware,
  isProtectedRoute,
  isProtectedApiRoute,
  isPublicApiRoute,
  isAdminRoute,
  isAdminApiRoute,
  isAdminSetupApiRoute,
  authenticateRequest,
  handleUnauthorizedRequest,
  handleAuthError,
  handleForbiddenRequest,
  checkAdminAccess,
  handleAdminSetupRedirect,
  matchesPatterns,
  ROUTE_CONFIG,
} from '@/lib/middleware-utils';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Initialize server services on first request (only for API routes)
  if (pathname.startsWith('/api/') && !isServerInitialized()) {
    try {
      await initializeServer();
    } catch (error) {
      console.error('Failed to initialize server in middleware:', error);
      // Continue with request even if initialization fails
    }
  }

  // Skip middleware for static files and NextAuth routes
  if (shouldSkipMiddleware(pathname)) {
    const response = NextResponse.next();
    response.headers.set('x-pathname', pathname);
    return response;
  }

  // Skip middleware for public API routes that don't need sessions
  if (isPublicApiRoute(pathname)) {
    const response = NextResponse.next();
    response.headers.set('x-pathname', pathname);
    return response;
  }

  // Skip middleware for admin setup API routes that don't need admin access
  if (isAdminSetupApiRoute(pathname)) {
    const response = NextResponse.next();
    response.headers.set('x-pathname', pathname);
    return response;
  }

  // Skip middleware for public routes that don't need authentication
  if (matchesPatterns(pathname, ROUTE_CONFIG.public)) {
    const response = NextResponse.next();
    response.headers.set('x-pathname', pathname);
    return response;
  }

  // Check if route requires authentication
  const isRouteProtected = isProtectedRoute(pathname);
  const isApiProtected = isProtectedApiRoute(pathname);
  const isRouteAdmin = isAdminRoute(pathname);
  const isApiAdmin = isAdminApiRoute(pathname);

  // Special handling for admin routes - check if system needs setup first
  if (isRouteAdmin ?? isApiAdmin) {
    const setupRedirect = await handleAdminSetupRedirect(req);
    if (setupRedirect) {
      return setupRedirect;
    }
  }

  if (isRouteProtected ?? isApiProtected ?? isRouteAdmin ?? isApiAdmin) {
    const { session, error } = await authenticateRequest(req);

    if (error) {
      return handleAuthError(req, isApiProtected ?? isApiAdmin, error);
    }

    if (!session?.user) {
      return handleUnauthorizedRequest(
        req,
        pathname,
        isApiProtected ?? isApiAdmin
      );
    }

    // Check admin access for admin routes
    if ((isRouteAdmin ?? isApiAdmin) && session.user.id) {
      const hasAdminAccess = await checkAdminAccess(session.user.id);
      if (!hasAdminAccess) {
        return handleForbiddenRequest(req, isApiAdmin);
      }
    }
  }

  const response = NextResponse.next();
  response.headers.set('x-pathname', pathname);
  return response;
}

// Use Node.js runtime for database and auth compatibility
export const runtime = 'nodejs';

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
};
