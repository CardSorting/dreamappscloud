/**
 * API Documentation Generator for Django Backend Integration
 *
 * This module provides utilities for generating API documentation
 * that interfaces with Django's API documentation system.
 */

export interface DjangoAIModel {
  id: string;
  name: string;
  description: string;
  creator: string;
  category: string;
  modelType: string;
  baseModel: string;
  images?: string[];
  is_active: boolean;
  architecture?: {
    name: string;
    description: string;
  };
  configurations?: ModelConfiguration[];
}

export interface ModelConfiguration {
  id: string;
  name: string;
  description: string;
  width: number;
  height: number;
  steps: number;
  cfg_scale: number;
  scheduler: string;
  is_default: boolean;
}

export interface ApiDocContent {
  model: {
    name: string;
    description: string;
    creator: string;
    category: string;
    modelType: string;
    baseModel: string;
  };
  examples: {
    generateImage: string;
    listModels: string;
    checkStatus: string;
    createApiKey: string;
    javascript: string;
    python: string;
  };
  parameters: {
    required: Array<{
      name: string;
      type: string;
      description: string;
      example: string;
    }>;
    optional: Array<{
      name: string;
      type: string;
      description: string;
      default: string;
      example: string;
    }>;
  };
  features: string[];
  triggerWords: string[];
  modelSpecificTips: string[];
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  parameters?: ApiParameter[];
  response?: any;
}

export interface ApiExample {
  language: string;
  title: string;
  code: string;
  description: string;
}

export interface ApiParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: any;
}

/**
 * Generate API documentation content for a Django AI model
 */
export function generateApiDocumentation(model: DjangoAIModel): ApiDocContent {
  const baseUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000';

  // Generate examples with proper Django API endpoints
  const generateImageExample = `curl -X POST "${baseUrl}/api/v1/generate/" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Token YOUR_API_TOKEN" \\
  -d '{
    "prompt": "a beautiful landscape with mountains and a lake",
    "model_name": "${model.name}",
    "width": 512,
    "height": 512,
    "steps": 20,
    "cfg_scale": 7.5,
    "negative_prompt": "blurry, low quality",
    "seed": 42
  }'`;

  const listModelsExample = `curl -X GET "${baseUrl}/api/v1/models/" \\
  -H "Authorization: Token YOUR_API_TOKEN"`;

  const checkStatusExample = `curl -X GET "${baseUrl}/api/v1/tasks/YOUR_TASK_ID/" \\
  -H "Authorization: Token YOUR_API_TOKEN"`;

  const createApiKeyExample = `curl -X POST "${baseUrl}/api/v1/api-keys/" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Token YOUR_SESSION_TOKEN" \\
  -d '{
    "name": "My API Key for ${model.name}",
    "can_generate_images": true,
    "can_manage_models": false,
    "can_access_admin": false,
    "requests_per_hour": 100,
    "requests_per_day": 1000
  }'`;

  const javascriptExample = `const generateImage = async () => {
  const response = await fetch('${baseUrl}/api/v1/generate/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Token YOUR_API_TOKEN'
    },
    body: JSON.stringify({
      prompt: 'a beautiful landscape with mountains and a lake',
      model_name: '${model.name}',
      width: 512,
      height: 512,
      steps: 20,
      cfg_scale: 7.5,
      negative_prompt: 'blurry, low quality',
      seed: 42
    })
  });

  const result = await response.json();

  if (response.ok) {
    console.log('Task ID:', result.task_id);
    console.log('Status:', result.status);
    console.log('Estimated wait time:', result.estimated_wait_time);
  } else {
    console.error('Error:', result.error);
  }
};

generateImage();`;

  const pythonExample = `import requests

url = "${baseUrl}/api/v1/generate/"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Token YOUR_API_TOKEN"
}
data = {
    "prompt": "a beautiful landscape with mountains and a lake",
    "model_name": "${model.name}",
    "width": 512,
    "height": 512,
    "steps": 20,
    "cfg_scale": 7.5,
    "negative_prompt": "blurry, low quality",
    "seed": 42
}

response = requests.post(url, json=data, headers=headers)
result = response.json()

if response.status_code == 200:
    print(f"Task ID: {result['task_id']}")
    print(f"Status: {result['status']}")
    print(f"Estimated wait time: {result.get('estimated_wait_time', 'Unknown')}")
else:
    print(f"Error: {result.get('error', 'Unknown error')}")`;

  return {
    model: {
      name: model.name,
      description: model.description,
      creator: model.creator,
      category: model.category,
      modelType: model.modelType,
      baseModel: model.baseModel,
    },
    examples: {
      generateImage: generateImageExample,
      listModels: listModelsExample,
      checkStatus: checkStatusExample,
      createApiKey: createApiKeyExample,
      javascript: javascriptExample,
      python: pythonExample,
    },
    parameters: {
      required: [
        {
          name: 'prompt',
          type: 'string',
          description: 'Text prompt describing the image to generate',
          example: '"a beautiful landscape with mountains and a lake"',
        },
        {
          name: 'model_name',
          type: 'string',
          description: 'Name of the AI model to use for generation',
          example: `"${model.name}"`,
        },
      ],
      optional: [
        {
          name: 'negative_prompt',
          type: 'string',
          description: 'Text describing what should not be in the image',
          default: '""',
          example: '"blurry, low quality, distorted"',
        },
        {
          name: 'width',
          type: 'number',
          description: 'Image width in pixels (must be multiple of 8)',
          default: '512',
          example: '512',
        },
        {
          name: 'height',
          type: 'number',
          description: 'Image height in pixels (must be multiple of 8)',
          default: '512',
          example: '512',
        },
        {
          name: 'steps',
          type: 'number',
          description:
            'Number of inference steps (higher = better quality, slower)',
          default: '20',
          example: '20',
        },
        {
          name: 'cfg_scale',
          type: 'number',
          description:
            'Classifier-free guidance scale (higher = more prompt adherence)',
          default: '7.5',
          example: '7.5',
        },
        {
          name: 'seed',
          type: 'number',
          description: 'Random seed for reproducible results (optional)',
          default: 'null',
          example: '42',
        },
        {
          name: 'scheduler',
          type: 'string',
          description: 'Scheduler algorithm to use',
          default: '"DPM++ 2M"',
          example: '"DPM++ 2M"',
        },
        {
          name: 'enable_waifu2x',
          type: 'boolean',
          description: 'Enable Waifu2x upscaling after generation',
          default: 'false',
          example: 'true',
        },
      ],
    },
    features: [
      'High-quality image generation',
      'Multiple resolution support',
      'Negative prompt support',
      'Seed-based reproducibility',
      'Waifu2x upscaling integration',
      'Queue-based processing',
      'Real-time status tracking',
      'Batch processing support',
    ],
    triggerWords: [
      'masterpiece',
      'best quality',
      'highly detailed',
      '8k resolution',
      'professional',
      'photorealistic',
      'cinematic lighting',
      'sharp focus',
    ],
    modelSpecificTips: [
      `The ${model.name} model works best with detailed, descriptive prompts.`,
      'Include style keywords like "anime style" or "realistic" for better results.',
      'Use negative prompts to avoid unwanted elements in your images.',
      'Higher step counts (30-50) produce better quality but take longer.',
      'Experiment with different CFG scales (5-15) to balance creativity and prompt adherence.',
      'Use seeds to create variations of the same prompt.',
      'Enable Waifu2x for higher resolution output with enhanced details.',
    ],
  };
}

/**
 * Generate SEO-optimized metadata for API documentation
 */
export function generateApiDocMeta(model: DjangoAIModel) {
  return {
    title: `${model.name} API Documentation | DreamFast`,
    description: `Complete API reference and code examples for generating images with the ${model.name} AI model. Learn how to integrate ${model.name} into your applications.`,
    keywords: [
      'API documentation',
      'AI model',
      'image generation',
      model.name,
      'DreamFast',
      'REST API',
      'machine learning',
      'artificial intelligence',
      'Django API',
      'stable diffusion',
    ],
    openGraph: {
      title: `${model.name} API Documentation`,
      description: `Complete API reference for the ${model.name} AI model`,
      type: 'article',
      images: model.images && model.images.length > 0 ? [model.images[0]] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${model.name} API Documentation`,
      description: `Complete API reference for the ${model.name} AI model`,
    },
  };
}

/**
 * Get Django API endpoints for documentation
 */
export function getDjangoApiEndpoints(): ApiEndpoint[] {
  const baseUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000';

  return [
    {
      method: 'POST',
      path: '/api/v1/generate/',
      description:
        'Generate an image using AI models with queue-based processing',
      parameters: [
        {
          name: 'prompt',
          type: 'string',
          required: true,
          description: 'Text prompt describing the image to generate',
        },
        {
          name: 'model_name',
          type: 'string',
          required: true,
          description: 'Name of the AI model to use',
        },
        {
          name: 'width',
          type: 'number',
          required: false,
          description: 'Image width in pixels',
          defaultValue: 512,
        },
        {
          name: 'height',
          type: 'number',
          required: false,
          description: 'Image height in pixels',
          defaultValue: 512,
        },
        {
          name: 'steps',
          type: 'number',
          required: false,
          description: 'Number of inference steps',
          defaultValue: 20,
        },
        {
          name: 'cfg_scale',
          type: 'number',
          required: false,
          description: 'Classifier-free guidance scale',
          defaultValue: 7.5,
        },
      ],
    },
    {
      method: 'GET',
      path: '/api/v1/models/',
      description: 'List all available AI models with filtering options',
      parameters: [
        {
          name: 'architecture',
          type: 'string',
          required: false,
          description: 'Filter models by architecture',
        },
      ],
    },
    {
      method: 'GET',
      path: '/api/v1/tasks/{task_id}/',
      description: 'Check the status of a generation task',
      parameters: [
        {
          name: 'task_id',
          type: 'string',
          required: true,
          description: 'The ID of the task to check',
        },
      ],
    },
    {
      method: 'POST',
      path: '/api/v1/api-keys/',
      description: 'Create a new API key for programmatic access',
      parameters: [
        {
          name: 'name',
          type: 'string',
          required: true,
          description: 'Name for the API key',
        },
        {
          name: 'can_generate_images',
          type: 'boolean',
          required: false,
          description: 'Allow image generation',
          defaultValue: true,
        },
        {
          name: 'can_manage_models',
          type: 'boolean',
          required: false,
          description: 'Allow model management',
          defaultValue: false,
        },
        {
          name: 'can_access_admin',
          type: 'boolean',
          required: false,
          description: 'Allow admin access',
          defaultValue: false,
        },
      ],
    },
    {
      method: 'GET',
      path: '/api/v1/generation-history/',
      description: "Get user's generation history",
      parameters: [
        {
          name: 'page',
          type: 'number',
          required: false,
          description: 'Page number for pagination',
          defaultValue: 1,
        },
        {
          name: 'page_size',
          type: 'number',
          required: false,
          description: 'Number of items per page',
          defaultValue: 20,
        },
      ],
    },
  ];
}
