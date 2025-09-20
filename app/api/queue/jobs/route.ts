import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { getQueueManager, JobStatus } from '@/lib/queue'

// GET /api/queue/jobs - Get user's jobs
export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') as JobStatus | null
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const queueManager = getQueueManager()
    let jobs = await queueManager.getJobsByUser(session.user.id)

    // Filter by status if provided
    if (status && Object.values(JobStatus).includes(status)) {
      jobs = jobs.filter(job => job.status === status)
    }

    // Sort by creation date (newest first)
    jobs.sort((a, b) => b.metadata.createdAt.getTime() - a.metadata.createdAt.getTime())

    // Apply pagination
    const paginatedJobs = jobs.slice(offset, offset + limit)

    // Format jobs for response
    const formattedJobs = paginatedJobs.map(job => ({
      jobId: job.id,
      status: job.status,
      priority: job.priority,
      createdAt: job.metadata.createdAt,
      startedAt: job.metadata.startedAt,
      completedAt: job.metadata.completedAt,
      estimatedDuration: job.metadata.estimatedDuration,
      actualDuration: job.metadata.actualDuration,
      estimatedWaitTime: queueManager.getEstimatedWaitTime(job.id),
      retryCount: job.retryCount,
      maxRetries: job.maxRetries,
      params: {
        prompt: job.params.prompt.substring(0, 100) + (job.params.prompt.length > 100 ? '...' : ''),
        width: job.params.width,
        height: job.params.height,
        model: job.params.model
      },
      result: job.result ? {
        success: job.result.success,
        error: job.result.error,
        hasImage: !!job.result.imagePath
      } : null
    }))

    return NextResponse.json({
      jobs: formattedJobs,
      pagination: {
        total: jobs.length,
        limit,
        offset,
        hasMore: offset + limit < jobs.length
      }
    })
  } catch (error) {
    console.error('Error getting user jobs:', error)
    return NextResponse.json(
      { error: 'Failed to get jobs' },
      { status: 500 }
    )
  }
}
