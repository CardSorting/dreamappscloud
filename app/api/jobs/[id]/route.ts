import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { getQueueManager } from '@/lib/queue'
import { db } from '@/db'
import { generatedImages } from '@/db/schema'
import { eq } from 'drizzle-orm'

interface RouteContext {
  params: Promise<{ id: string }>
}

// GET /api/jobs/[id] - Get job status and result
export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: jobId } = await params
    const queueManager = getQueueManager()
    const job = await queueManager.getJob(jobId)

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    // Check if user owns this job
    if (job.metadata.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // If job is completed and has a result, save to database if not already saved
    if (job.status === 'completed' && job.result?.success && job.result.imagePath) {
      try {
        // Check if image already exists in database
        const existingImage = await db
          .select()
          .from(generatedImages)
          .where(eq(generatedImages.id, jobId))
          .limit(1)

        if (existingImage.length === 0) {
          // Extract filename from the generated path
          const filename = job.result.imagePath.split('/').pop() || `generated_${Date.now()}.png`
          
          // Convert absolute path to public path for serving
          const publicPath = job.result.imagePath.replace(process.cwd() + '/public', '')

          // Save to database
          await db.insert(generatedImages).values({
            id: jobId,
            userId: session.user.id,
            prompt: job.params.prompt,
            negativePrompt: job.params.negativePrompt,
            imagePath: publicPath,
            filename,
            model: job.params.model || 'GALFreak', // Use actual fallback model
            width: job.params.width || 512,
            height: job.params.height || 512,
            samplingMethod: job.params.samplingMethod || 'Euler a',
            samplingSteps: job.params.samplingSteps || 20,
            cfgScale: job.params.cfgScale || 7,
            seed: job.params.seed,
            isPublic: job.metadata.isPublic || true,
          })

          console.log(`💾 Saved completed job ${jobId} to database`)
        }
      } catch (dbError) {
        console.error(`Failed to save job ${jobId} to database:`, dbError)
        // Continue anyway, don't fail the status check
      }
    }

    // Return job status
    const response = {
      jobId: job.id,
      status: job.status,
      priority: job.priority,
      createdAt: job.metadata.createdAt,
      startedAt: job.metadata.startedAt,
      completedAt: job.metadata.completedAt,
      estimatedDuration: job.metadata.estimatedDuration,
      actualDuration: job.metadata.actualDuration,
      estimatedWaitTime: queueManager.getEstimatedWaitTime(jobId),
      retryCount: job.retryCount,
      maxRetries: job.maxRetries,
      params: {
        prompt: job.params.prompt,
        negativePrompt: job.params.negativePrompt,
        width: job.params.width,
        height: job.params.height,
        model: job.params.model
      },
      result: job.result ? {
        success: job.result.success,
        imagePath: job.result.imagePath?.replace(process.cwd() + '/public', ''),
        error: job.result.error,
        stats: job.result.stats
      } : null
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Error getting job status:', error)
    return NextResponse.json(
      { error: 'Failed to get job status' },
      { status: 500 }
    )
  }
}

// DELETE /api/jobs/[id] - Cancel a job
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getCurrentSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: jobId } = await params
    const queueManager = getQueueManager()
    const job = await queueManager.getJob(jobId)

    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 })
    }

    // Check if user owns this job
    if (job.metadata.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Cancel the job
    const cancelled = await queueManager.cancelJob(jobId)

    if (cancelled) {
      return NextResponse.json({ 
        message: 'Job cancelled successfully',
        jobId 
      })
    } else {
      return NextResponse.json(
        { error: 'Failed to cancel job' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error cancelling job:', error)
    return NextResponse.json(
      { error: 'Failed to cancel job' },
      { status: 500 }
    )
  }
}
