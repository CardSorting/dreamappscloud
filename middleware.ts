import { auth } from "@/lib/auth"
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

  try {
    session = await auth()
  } catch (error) {
    console.error('Auth error in middleware:', error)
    // Continue without session
  }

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

  // Check if the current path is a protected route
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  )

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some(route =>
    pathname === route || pathname.startsWith(`${route}/`)
  )

  // If it's a protected route and user is not authenticated, redirect to sign-in
  if (isProtectedRoute && !session) {
    const signInUrl = new URL('/auth/signin', req.url)
    signInUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // If user is authenticated and trying to access auth pages, redirect to home
  if (session && (pathname.startsWith('/auth/signin') || pathname.startsWith('/auth/signup'))) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  // For API routes that need authentication
  if (pathname.startsWith('/api/') && !pathname.startsWith('/api/auth')) {
    // Check if it's a protected API route
    const protectedApiRoutes = ['/api/user', '/api/generate', '/api/profile']
    const isProtectedApiRoute = protectedApiRoutes.some(route =>
      pathname.startsWith(route)
    )

    if (isProtectedApiRoute && !session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  }

  return NextResponse.next()
}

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
