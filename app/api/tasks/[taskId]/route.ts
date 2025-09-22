import { NextRequest, NextResponse } from 'next/server'
import { authenticateRequest } from '@/lib/authApi'
import { djangoApiClient } from '@/lib/djangoApiClient'

/**
 * Task Status Endpoint - Django backend only
 */

interface TaskStatusResponse {
  taskId: string
  status: string
  progress: number
  createdAt: string
  startedAt?: string
  completedAt?: string
  outputUrl?: string
  stats?: {
    inferenceTime: number
    waifu2xTime: number
    totalTime: number
    memoryUsageMb: number
    peakMemoryMb: number
  }
  waifu2xInfo?: Record<string, any>
  error?: string
  backend: 'django'
}

export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
): Promise<NextResponse<TaskStatusResponse | { error: string }>> {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const { taskId } = params

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    console.log(`🐍 Checking Django task status for: ${taskId}`)
    
    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken)
    
    const djangoResponse = await djangoApiClient.getTaskStatus(taskId)
    
    if (djangoResponse.success && djangoResponse.data) {
      const task = djangoResponse.data
      
      return NextResponse.json({
        taskId: task.task_id,
        status: task.status,
        progress: task.progress_percentage,
        createdAt: task.created_at,
        startedAt: task.started_at,
        completedAt: task.completed_at,
        outputUrl: task.output_url,
        stats: task.stats ? {
          inferenceTime: task.stats.inference_time,
          waifu2xTime: task.stats.waifu2x_time,
          totalTime: task.stats.total_time,
          memoryUsageMb: task.stats.memory_usage_mb,
          peakMemoryMb: task.stats.peak_memory_mb
        } : undefined,
        waifu2xInfo: task.waifu2x_info,
        error: task.error,
        backend: 'django'
      })
    } else {
      console.error(`❌ Django task not found: ${taskId}`)
      return NextResponse.json({
        error: `Task not found: ${djangoResponse.error || 'Unknown error'}`,
        backend: 'django'
      }, { status: 404 })
    }

  } catch (error) {
    console.error('Error checking Django task status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * Cancel a task (placeholder - Django backend doesn't have cancel endpoint yet)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { taskId: string } }
): Promise<NextResponse<{ success: boolean; message: string } | { error: string }>> {
  try {
    const auth = await authenticateRequest(request)
    
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized - Django token required' }, { status: 401 })
    }

    const { taskId } = params

    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 })
    }

    console.log(`🐍 Task cancellation requested for: ${taskId}`)
    
    // Django backend doesn't have a cancel endpoint in the current implementation
    return NextResponse.json({
      success: false,
      message: 'Task cancellation not implemented in Django backend'
    }, { status: 501 })

  } catch (error) {
    console.error('Error cancelling Django task:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}