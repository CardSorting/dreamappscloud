import { NextResponse } from 'next/server'
import { djangoApiClient } from '@/lib/djangoApiClient'

/**
 * Health check endpoint focused on Django backend
 */
export async function GET() {
  try {
    // Check Django backend health
    let djangoHealth: { healthy: boolean; error: string; data?: any } = { healthy: false, error: 'Not checked' }
    
    try {
      const djangoResponse = await djangoApiClient.healthCheck()
      if (djangoResponse.success) {
        djangoHealth = {
          healthy: true,
          error: '',
          data: djangoResponse.data
        }
      } else {
        djangoHealth = {
          healthy: false,
          error: djangoResponse.error || 'Unknown error'
        }
      }
    } catch (error) {
      djangoHealth = {
        healthy: false,
        error: error instanceof Error ? error.message : 'Connection failed'
      }
    }

    const healthData = {
      status: djangoHealth.healthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      backend: 'django',
      services: {
        django: {
          healthy: djangoHealth.healthy,
          url: process.env.DJANGO_API_URL || 'http://localhost:8000',
          error: djangoHealth.error,
          data: djangoHealth.data
        }
      },
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0'
    }

    // Determine overall health
    const isHealthy = djangoHealth.healthy
    const statusCode = isHealthy ? 200 : 503

    return NextResponse.json(healthData, { status: statusCode })

  } catch (error) {
    console.error('Health check failed:', error)
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      backend: 'django',
      error: error instanceof Error ? error.message : 'Unknown error',
      uptime: process.uptime()
    }, { status: 503 })
  }
}