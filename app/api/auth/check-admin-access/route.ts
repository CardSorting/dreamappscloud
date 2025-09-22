import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'

export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user) {
      return NextResponse.json(
        { hasAdminAccess: false, error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Check if user has admin access
    const hasAdminAccess = await hasPermission(session.user.id, PERMISSIONS.ADMIN_ACCESS)
    
    return NextResponse.json({
      hasAdminAccess,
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
