import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'

export async function PATCH(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const body = await request.json()
    console.log(`🐍 Updating user preferences via Django backend`)

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)

    // For now, redirect to Django backend for user preferences update
    return NextResponse.json({
      message: 'User preferences updates not implemented in Django backend yet',
      redirect: `${process.env.DJANGO_API_URL || 'http://localhost:8000'}/api/v1/user/profile/`,
      backend: 'django'
    }, { status: 501 })

  } catch (error) {
    console.error('Error updating user preferences:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
