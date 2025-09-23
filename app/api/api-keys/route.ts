import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'

// GET /api/api-keys - Get all API keys for the current user from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    console.log(`🐍 Fetching API keys for user: ${auth.djangoUser.username}`)
    
    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    // Get API keys from Django backend
    const apiKeysResponse = await djangoApiClient.getApiKeys()
    
    if (apiKeysResponse.success && apiKeysResponse.data) {
      return NextResponse.json({
        apiKeys: apiKeysResponse.data,
        backend: 'django',
        source: 'django-backend',
        user: auth.djangoUser.username
      })
    } else {
      console.error('❌ Django API keys fetch failed:', apiKeysResponse.error)
      return NextResponse.json({
        error: `Django backend error: ${apiKeysResponse.error}`,
        backend: 'django'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error fetching API keys:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/api-keys - Create a new API key via Django backend
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const body = await request.json()
    const { name, can_generate_images, can_manage_models, can_access_admin, expires_at } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required' },
        { status: 400 }
      )
    }

    console.log(`🐍 Creating API key for user: ${auth.djangoUser.username}`)
    
    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    // Create API key via Django backend
    const createResponse = await djangoApiClient.createApiKey({
      name: name.trim(),
      can_generate_images: can_generate_images !== false,
      can_manage_models: can_manage_models || false,
      can_access_admin: can_access_admin || false
    })
    
    if (createResponse.success && createResponse.data) {
      return NextResponse.json({
        message: 'API key created successfully',
        apiKey: createResponse.data,
        backend: 'django',
        source: 'django-backend'
      }, { status: 201 })
    } else {
      console.error('❌ Django API key creation failed:', createResponse.error)
      return NextResponse.json({
        error: `Django backend error: ${createResponse.error}`,
        backend: 'django'
      }, { status: 500 })
    }

  } catch (error) {
    console.error('Error creating API key:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
