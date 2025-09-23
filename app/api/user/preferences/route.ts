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
    console.log(`🐍 Updating user preferences via Django backend for user: ${auth.djangoUser.username}`)

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)

    // Update user profile via Django backend
    const updateResponse = await djangoApiClient.makeRequest('user/profile/', {
      method: 'PATCH',
      body: JSON.stringify(body)
    })

    if (updateResponse.success && updateResponse.data) {
      return NextResponse.json({
        message: 'User preferences updated successfully',
        profile: updateResponse.data,
        backend: 'django',
        source: 'django-backend'
      })
    } else {
      console.error('❌ Django user preferences update failed:', updateResponse.error)
      return NextResponse.json({
        error: `Django backend error: ${updateResponse.error}`,
        backend: 'django'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error updating user preferences:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
