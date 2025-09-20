import { NextRequest, NextResponse } from 'next/server'
import { initializeServer, isServerInitialized } from '@/lib/serverInit'

export default async function middleware(req: NextRequest) {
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
  
  // Skip middleware for static files and API routes that don't need sessions
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/api/cache-') ||
    pathname.startsWith('/api/civitai') ||
    pathname.startsWith('/api/search') ||
    pathname.startsWith('/api/rankings') ||
    pathname.startsWith('/api/auth') || // NextAuth routes
    pathname.includes('.') // static files
  ) {
    return NextResponse.next()
  }
  
  // For local deployment, let API routes handle session creation
  // This middleware just passes through requests without database calls
  return NextResponse.next()
}

// Explicitly set runtime to nodejs to avoid Edge Runtime limitations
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
