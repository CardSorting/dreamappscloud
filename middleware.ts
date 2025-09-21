import { NextRequest, NextResponse } from 'next/server'
import { initializeServer, isServerInitialized } from '@/lib/serverInit'

// Define public routes that don't require authentication
const publicRoutes = [
  '/',
  '/search',
  '/categories',
  '/featured',
  '/rankings',
  '/apps',
  '/auth/signin',
  '/auth/error',
  '/auth/signup',
]

// Define protected routes that require authentication
const protectedRoutes = [
  '/profile',
  '/analytics',
  '/downloads',
  '/generate',
  '/user',
]

export async function middleware(req: NextRequest) {
  // Initialize server services on first request
  if (!isServerInitialized()) {
    try {
      await initializeServer()
    } catch (error) {
      console.error('Failed to initialize server in middleware:', error)
      // Continue with request even if initialization fails
    }
  }

  const { pathname } = req.nextUrl
  let session = null

  // Skip auth for now in middleware due to compatibility issues
  // Auth will be handled in individual API routes and pages

  // Skip middleware for static files and API routes that don't need sessions
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/cache-') ||
    pathname.startsWith('/api/search') ||
    pathname.startsWith('/api/rankings') ||
    pathname.startsWith('/api/auth') || // NextAuth routes
    pathname.includes('.') // static files
  ) {
    return NextResponse.next()
  }

  // For now, let all requests through
  // Auth protection will be handled at the page/API level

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
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
