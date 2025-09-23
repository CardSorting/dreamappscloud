import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'
import { DjangoCategory } from '@/lib/djangoSchema'

// GET /api/categories - Get categories from Django backend
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    // Categories can be accessed without authentication
    console.log(`🐍 Fetching categories from Django backend`)
    
    // Set auth token if available
    if (auth) {
      djangoApiClient.setAuthToken(auth.djangoToken)
    }
    
    // Get categories from Django backend using the API client
    const response = await fetch(`${process.env.DJANGO_API_URL || 'http://localhost:8000'}/api/v1/categories/`, {
      headers: {
        'Content-Type': 'application/json',
        ...(auth && { 'Authorization': `Token ${auth.djangoToken}` })
      }
    })
    
    if (response.ok) {
      const data = await response.json()
      
      return NextResponse.json({
        categories: data.results || data,
        count: data.results?.length || data.length || 0,
        backend: 'django',
        source: 'django-backend',
        user: auth?.djangoUser.username || 'anonymous'
      })
    } else {
      console.error('❌ Django categories fetch failed:', response.statusText)
      return NextResponse.json({
        error: `Django backend error: ${response.statusText}`,
        backend: 'django'
      }, { status: response.status })
    }

  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/categories - Create a new category (admin only)
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const body = await request.json()
    console.log(`🐍 Creating new category via Django backend`)
    
    // For now, redirect to Django backend for category creation
    return NextResponse.json({
      message: 'Please use Django backend /api/v1/categories/ endpoint for category creation',
      redirect: `${process.env.DJANGO_API_URL || 'http://localhost:8000'}/api/v1/categories/`
    }, { status: 301 })

  } catch (error) {
    console.error('Error creating category:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}