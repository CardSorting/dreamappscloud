import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/session'
import { getQueueManager } from '@/lib/queue'

// GET /api/queue/status - Get queue statistics and health
export async function GET(_request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const queueManager = getQueueManager()
    const stats = await queueManager.getStats()
    const health = await queueManager.getHealth()

    return NextResponse.json({
      health: {
        healthy: health.healthy,
        issues: health.issues
      },
      stats,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error getting queue status:', error)
    return NextResponse.json(
      { error: 'Failed to get queue status' },
      { status: 500 }
    )
  }
}
