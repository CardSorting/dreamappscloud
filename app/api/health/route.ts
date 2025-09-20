import { NextResponse } from 'next/server'
import { initializeServer, isServerInitialized } from '@/lib/serverInit'
import { getRedisHealth } from '@/lib/redis'
import { getQueueManager } from '@/lib/queue'

/**
 * Health check endpoint that also initializes server services
 */
export async function GET() {
  try {
    // Initialize server if not already done
    if (!isServerInitialized()) {
      await initializeServer()
    }

    // Get health status from various services
    const redisHealth = await getRedisHealth()
    const queueManager = getQueueManager()
    const queueStatus = await queueManager.getStatus()

    const healthData = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        redis: {
          healthy: redisHealth.healthy,
          latency: redisHealth.latency,
          error: redisHealth.error
        },
        queue: {
          healthy: queueStatus.healthy,
          activeJobs: queueStatus.activeJobs,
          waitingJobs: queueStatus.waitingJobs,
          completedJobs: queueStatus.completedJobs,
          failedJobs: queueStatus.failedJobs
        }
      },
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0'
    }

    // Determine overall health
    const isHealthy = redisHealth.healthy && queueStatus.healthy
    const statusCode = isHealthy ? 200 : 503

    return NextResponse.json(healthData, { status: statusCode })

  } catch (error) {
    console.error('Health check failed:', error)
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error',
      uptime: process.uptime()
    }, { status: 503 })
  }
}
