/**
 * API Documentation Generator - OpenAI Style
 *
 * This module provides utilities for generating API documentation
 * that follows OpenAI's clear, simple, and intuitive API design patterns.
 */

export interface AIModel {
  id: string;
  object: 'model';
  created: number;
  owned_by: string;
  name: string;
  description: string;
  category: string;
  architecture: string;
  base_model: string;
  images?: string[];
  active: boolean;
}

export interface ApiDocContent {
  model: {
    id: string;
    name: string;
    description: string;
    category: string;
    architecture: string;
    base_model: string;
  };
  examples: {
    create: string;
    list: string;
    retrieve: string;
    javascript: string;
    python: string;
    curl: string;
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
  tips: string[];
}

/**
 * Generate OpenAI-style API documentation for an AI model
 */
export function generateApiDocumentation(model: AIModel): ApiDocContent {
  const baseUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000';

  // OpenAI-style simple examples
  const createExample = `curl https://api.dreamfast.com/v1/images/generations \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer $DREAMFAST_API_KEY" \\
  -d '{
    "model": "${model.id}",
    "prompt": "A beautiful landscape with mountains and a lake",
    "n": 1,
    "size": "1024x1024"
  }'`;

  const listExample = `curl https://api.dreamfast.com/v1/models \\
  -H "Authorization: Bearer $DREAMFAST_API_KEY"`;

  const retrieveExample = `curl https://api.dreamfast.com/v1/images/generations/img_abc123 \\
  -H "Authorization: Bearer $DREAMFAST_API_KEY"`;

  const javascriptExample = `import DreamFast from 'dreamfast';

const dreamfast = new DreamFast({
  apiKey: process.env.DREAMFAST_API_KEY,
});

const image = await dreamfast.images.generate({
  model: "${model.id}",
  prompt: "A beautiful landscape with mountains and a lake",
  n: 1,
  size: "1024x1024",
});

console.log(image.data[0].url);`;

  const pythonExample = `import dreamfast

# Initialize the client
client = dreamfast.DreamFast(api_key="your-api-key-here")

# Generate an image
response = client.images.generate(
    model="${model.id}",
    prompt="A beautiful landscape with mountains and a lake",
    n=1,
    size="1024x1024"
)

print(response.data[0].url)`;

  const curlExample = createExample;

  return {
    model: {
      id: model.id,
      name: model.name,
      description: model.description,
      category: model.category,
      architecture: model.architecture,
      base_model: model.base_model,
    },
    examples: {
      create: createExample,
      list: listExample,
      retrieve: retrieveExample,
      javascript: javascriptExample,
      python: pythonExample,
      curl: curlExample,
    },
    parameters: {
      required: [
        {
          name: 'model',
          type: 'string',
          description: 'The model to use for image generation',
          example: `"${model.id}"`,
        },
        {
          name: 'prompt',
          type: 'string',
          description: 'A text description of the desired image(s)',
          example: '"A beautiful landscape with mountains and a lake"',
        },
      ],
      optional: [
        {
          name: 'n',
          type: 'integer',
          description:
            'The number of images to generate. Must be between 1 and 10.',
          default: '1',
          example: '1',
        },
        {
          name: 'size',
          type: 'string',
          description:
            'The size of the generated images. Must be one of 256x256, 512x512, or 1024x1024.',
          default: '"1024x1024"',
          example: '"1024x1024"',
        },
        {
          name: 'response_format',
          type: 'string',
          description:
            'The format in which the generated images are returned. Must be one of url or b64_json.',
          default: '"url"',
          example: '"url"',
        },
        {
          name: 'user',
          type: 'string',
          description:
            'A unique identifier representing your end-user, which can help DreamFast to monitor and detect abuse.',
          default: 'null',
          example: '"user-1234"',
        },
      ],
    },
    features: [
      'High-quality image generation',
      'Multiple model support',
      'Flexible sizing options',
      'Batch generation',
      'User tracking',
      'Rate limiting',
      'Usage analytics',
    ],
    tips: [
      `The ${model.name} model is optimized for ${model.category} style images.`,
      'Be specific in your prompts for better results.',
      'Use descriptive adjectives to enhance image quality.',
      'Experiment with different prompt styles to find what works best.',
      'Consider using negative prompts to avoid unwanted elements.',
      'Higher resolution images take longer to generate but provide better quality.',
    ],
  };
}

/**
 * Generate OpenAI-style metadata for API documentation
 */
export function generateApiDocMeta(model: AIModel) {
  return {
    title: `${model.name} API Reference | DreamFast`,
    description: `Generate high-quality images using the ${model.name} model. Simple, powerful API for AI image generation.`,
    keywords: [
      'AI image generation',
      'API documentation',
      model.name,
      'DreamFast',
      'REST API',
      'machine learning',
      'artificial intelligence',
    ],
    openGraph: {
      title: `${model.name} API Reference`,
      description: `Generate high-quality images using the ${model.name} model`,
      type: 'article',
      images: model.images && model.images.length > 0 ? [model.images[0]] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${model.name} API Reference`,
      description: `Generate high-quality images using the ${model.name} model`,
    },
  };
}

/**
 * Get OpenAI-style API endpoints
 */
export function getApiEndpoints(): Array<{
  method: string;
  path: string;
  description: string;
  parameters?: Array<{
    name: string;
    type: string;
    required: boolean;
    description: string;
    default?: any;
  }>;
}> {
  return [
    {
      method: 'POST',
      path: '/v1/images/generations',
      description: 'Creates an image given a prompt.',
      parameters: [
        {
          name: 'model',
          type: 'string',
          required: true,
          description: 'The model to use for image generation',
        },
        {
          name: 'prompt',
          type: 'string',
          required: true,
          description: 'A text description of the desired image(s)',
        },
        {
          name: 'n',
          type: 'integer',
          required: false,
          description: 'The number of images to generate',
          default: 1,
        },
        {
          name: 'size',
          type: 'string',
          required: false,
          description: 'The size of the generated images',
          default: '1024x1024',
        },
        {
          name: 'response_format',
          type: 'string',
          required: false,
          description: 'The format in which the generated images are returned',
          default: 'url',
        },
        {
          name: 'user',
          type: 'string',
          required: false,
          description: 'A unique identifier representing your end-user',
        },
      ],
    },
    {
      method: 'GET',
      path: '/v1/models',
      description: 'Lists the currently available models.',
    },
    {
      method: 'GET',
      path: '/v1/images/generations/{image_id}',
      description: 'Retrieves a specific image generation.',
    },
  ];
}

/**
 * Generate response examples in OpenAI format
 */
export function getResponseExamples() {
  return {
    success: {
      object: 'list',
      data: [
        {
          url: 'https://dreamfast.com/generated/image_abc123.png',
          revised_prompt:
            'A beautiful landscape with mountains and a lake, photorealistic style',
        },
      ],
      created: 1677652288,
    },
    error: {
      error: {
        message: 'Invalid model specified',
        type: 'invalid_request_error',
        code: 'invalid_model',
      },
    },
  };
}

/**
 * Generate authentication examples
 */
export function getAuthExamples() {
  return {
    header: 'Authorization: Bearer $DREAMFAST_API_KEY',
    javascript: `import DreamFast from 'dreamfast';

const dreamfast = new DreamFast({
  apiKey: process.env.DREAMFAST_API_KEY,
});`,
    python: `import dreamfast

client = dreamfast.DreamFast(api_key="your-api-key-here")`,
    curl: `curl https://api.dreamfast.com/v1/models \\
  -H "Authorization: Bearer $DREAMFAST_API_KEY"`,
  };
}
