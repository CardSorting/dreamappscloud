import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/session'
import { getQueueManager } from '@/lib/queue'

// GET /api/queue/workers - Get worker pool information
export async function GET(_request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const queueManager = getQueueManager()
    
    // Get worker pool from queue manager (we need to expose this)
    const workerPoolStats = queueManager.getStats()
    
    // For now, return basic worker information
    // In a full implementation, you'd expose more detailed worker info
    return NextResponse.json({
      totalWorkers: workerPoolStats.activeWorkers + (workerPoolStats.totalWorkers - workerPoolStats.activeWorkers),
      activeWorkers: workerPoolStats.activeWorkers,
      idleWorkers: workerPoolStats.totalWorkers - workerPoolStats.activeWorkers,
      averageProcessingTime: workerPoolStats.averageProcessingTime,
      throughput: workerPoolStats.throughput,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Error getting worker information:', error)
    return NextResponse.json(
      { error: 'Failed to get worker information' },
      { status: 500 }
    )
  }
}
