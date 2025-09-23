import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { djangoRbacClient } from '@/lib/djangoRbacClient'

export async function GET(request: NextRequest) {
  try {
    // Check Django token authentication first
    const authHeader = request.headers.get('authorization')
    
    if (authHeader?.startsWith('Token ')) {
      const token = authHeader.substring(6)
      
      // Make direct request to Django backend with token
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_URL || 'http://localhost:8000'}/api/auth/check-admin-access/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        return NextResponse.json({
          hasAdminAccess: data.hasAdminAccess,
          userId: data.userId,
          userEmail: data.userEmail,
          username: data.username
        })
      }
    }

    // Fallback to NextAuth session if no Django token
    const session = await getCurrentSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { hasAdminAccess: false, error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Check if session has Django token
    if (session.djangoToken) {
      const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_URL || 'http://localhost:8000'}/api/auth/check-admin-access/`, {
        headers: {
          'Authorization': `Token ${session.djangoToken}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (response.ok) {
        const data = await response.json()
        return NextResponse.json({
          hasAdminAccess: data.hasAdminAccess,
          userId: data.userId,
          userEmail: data.userEmail,
          username: data.username
        })
      }
    }

    // If no Django token in session, return false for admin access
    return NextResponse.json({
      hasAdminAccess: false,
      userId: session.user.id,
      userEmail: session.user.email
    })
  } catch (error) {
    console.error('Error checking admin access:', error)
    return NextResponse.json(
      { hasAdminAccess: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
