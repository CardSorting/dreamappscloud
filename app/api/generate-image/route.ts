import { NextRequest, NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/authApi';
import { djangoApiClient } from '@/lib/djangoApiClient';
import { DjangoGenerationRequest } from '@/lib/djangoSchema';

// POST /api/generate-image - Generate image using Django backend
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);

    if (!auth) {
      return NextResponse.json(
        { error: 'Unauthorized - Django token required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log(
      `🐍 Generating image via Django backend for user: ${auth.djangoUser.username}`
    );

    // Set Django token
    djangoApiClient.setAuthToken(auth.djangoToken);

    // Validate required fields
    if (!body.prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Prepare generation request
    const generationRequest: DjangoGenerationRequest = {
      prompt: body.prompt,
      negative_prompt: body.negativePrompt ?? '',
      width: body.width ?? 512,
      height: body.height ?? 512,
      steps: body.steps ?? 20,
      cfg_scale: body.cfgScale ?? 7.0,
      seed: body.seed,
      scheduler: body.scheduler ?? 'DPM++ 2M',
      model_name: body.modelName,
      enable_waifu2x: body.enableWaifu2x !== false,
      waifu2x_method: body.waifu2xMethod ?? 'modern_ai',
      waifu2x_scale: body.waifu2xScale ?? 2.0,
      waifu2x_noise_level: body.waifu2xNoiseLevel ?? 1,
      waifu2x_style: body.waifu2xStyle ?? 'art',
      waifu2x_tta: body.waifu2xTta ?? false,
    };

    // Generate image using Django backend
    const generationResponse =
      await djangoApiClient.generateImage(generationRequest);

    if (generationResponse.success && generationResponse.data) {
      return NextResponse.json({
        success: true,
        taskId: generationResponse.data.task_id,
        status: generationResponse.data.status,
        message: generationResponse.data.message,
        backend: 'django',
        source: 'django-backend',
      });
    } else {
      console.error(
        '❌ Django image generation failed:',
        generationResponse.error
      );
      return NextResponse.json(
        {
          error: `Django backend error: ${generationResponse.error}`,
          backend: 'django',
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
