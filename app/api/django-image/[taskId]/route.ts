import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';

/**
 * Proxy endpoint to serve images from Django backend
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized - Django token required' },
        { status: 401 }
      );
    }

    const { taskId } = params;

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    console.log(`🐍 Fetching Django image for task: ${taskId}`);

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Get task status from Django backend
    const taskResponse = await djangoApiClient.getTaskStatus(taskId);

    if (!taskResponse.success ?? !taskResponse.data) {
      return NextResponse.json(
        { error: 'Task not found or access denied' },
        { status: 404 }
      );
    }

    const task = taskResponse.data;

    // Check if task is completed and has an output URL
    if (task.status !== 'completed' || !task.output_url) {
      return NextResponse.json(
        {
          error: 'Task not completed yet',
          status: task.status,
          progress: task.progress_percentage,
        },
        { status: 202 }
      );
    }

    // Fetch the image from Django backend
    const djangoImageUrl = `${process.env.DJANGO_API_URL ?? 'http://localhost:8000'}${task.output_url}`;

    try {
      const imageResponse = await fetch(djangoImageUrl, {
        headers: {
          Authorization: `Token ${auth.djangoToken}`,
        },
      });

      if (!imageResponse.ok) {
        return NextResponse.json(
          { error: 'Failed to fetch image from Django backend' },
          { status: 500 }
        );
      }

      const imageBuffer = await imageResponse.arrayBuffer();
      const contentType =
        imageResponse.headers.get('content-type') || 'image/png';

      // Return the image with appropriate headers
      return new NextResponse(imageBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
          'Content-Length': imageBuffer.byteLength.toString(),
        },
      });
    } catch (fetchError) {
      console.error('Error fetching image from Django:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch image from Django backend' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error in Django image proxy:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Get task status and metadata
 */
export async function HEAD(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return new NextResponse(null, { status: 401 });
    }

    const { taskId } = params;

    if (!taskId) {
      return new NextResponse(null, { status: 400 });
    }

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Get task status from Django backend
    const taskResponse = await djangoApiClient.getTaskStatus(taskId);

    if (!taskResponse.success ?? !taskResponse.data) {
      return new NextResponse(null, { status: 404 });
    }

    const task = taskResponse.data;

    // Return headers with task metadata
    const headers = new Headers();
    headers.set('X-Task-Status', task.status);
    headers.set('X-Task-Progress', task.progress_percentage.toString());
    headers.set('X-Task-Created', task.created_at);

    if (task.completed_at) {
      headers.set('X-Task-Completed', task.completed_at);
    }

    if (task.status === 'completed' && task.output_url) {
      headers.set('Content-Type', 'image/png');
      headers.set('Cache-Control', 'public, max-age=31536000');
    } else {
      headers.set('Content-Type', 'application/json');
    }

    return new NextResponse(null, {
      status: task.status === 'completed' ? 200 : 202,
      headers,
    });
  } catch (error) {
    console.error('Error in Django image proxy HEAD:', error);
    return new NextResponse(null, { status: 500 });
  }
}
