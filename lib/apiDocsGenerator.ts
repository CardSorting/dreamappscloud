import { AIModel } from '@/db/schema'

// Type for the model data as it comes from the API
export interface ModelData {
  id: string
  name: string
  category: string
  creator: string
  description: string
  trainedWords?: string[]
  modelType: string
  baseModel: string
  [key: string]: any // Allow additional properties
}

export interface ApiDocContent {
  model: {
    id: string
    name: string
    category: string
    creator: string
    description: string
    trainedWords?: string[]
    modelType: string
    baseModel: string
  }
  examples: {
    generateImage: string
    listModels: string
    checkStatus: string
    createApiKey: string
    javascript: string
    python: string
  }
  parameters: {
    required: Array<{
      name: string
      type: string
      description: string
      example: string
    }>
    optional: Array<{
      name: string
      type: string
      description: string
      default: string
      example: string
    }>
  }
  features: string[]
  triggerWords: string[]
  modelSpecificTips: string[]
}

/**
 * Generate comprehensive API documentation content for a model
 */
export function generateApiDocumentation(model: ModelData): ApiDocContent {
  const modelName = model.name
  const modelType = model.modelType
  const baseModel = model.baseModel
  const trainedWords = typeof model.trainedWords === 'string' 
    ? JSON.parse(model.trainedWords || '[]') 
    : model.trainedWords || []
  
  // Generate model-specific examples
  const examples = generateExamples(modelName, trainedWords)
  
  // Generate parameters based on model type
  const parameters = generateParameters(modelName, modelType, baseModel)
  
  // Generate model-specific features
  const features = generateFeatures(modelType, baseModel)
  
  // Generate model-specific tips
  const modelSpecificTips = generateModelSpecificTips(modelName, modelType, baseModel, trainedWords)
  
  // Get trigger words (limit to 10 for display)
  const triggerWords = trainedWords.slice(0, 10)

  return {
    model: {
      id: model.id,
      name: modelName,
      category: model.category,
      creator: model.creator,
      description: model.description,
      trainedWords: trainedWords,
      modelType,
      baseModel
    },
    examples,
    parameters,
    features,
    triggerWords,
    modelSpecificTips
  }
}

/**
 * Generate code examples for the model
 */
function generateExamples(modelName: string, trainedWords: string[]): ApiDocContent['examples'] {
  const samplePrompt = generateSamplePrompt(trainedWords)
  const apiKey = 'sk-abc12345-def67890ghijklmnop'
  
  const generateImageExample = `curl -X POST http://localhost:3000/api/generate-image \\
  -H "Content-Type: application/json" \\
  -H "Authorization: ${apiKey}" \\
  -d '{
    "prompt": "${samplePrompt}",
    "negativePrompt": "blurry, low quality, distorted, bad anatomy",
    "model": "${modelName}",
    "width": 512,
    "height": 512,
    "samplingMethod": "Euler a",
    "samplingSteps": 20,
    "cfgScale": 7,
    "seed": 42,
    "useQueue": true
  }'`

  const listModelsExample = `curl -X GET http://localhost:3000/api/models \\
  -H "Content-Type: application/json" \\
  -H "Authorization: ${apiKey}"`

  const checkStatusExample = `curl -X GET http://localhost:3000/api/generate-image \\
  -H "Content-Type: application/json" \\
  -H "Authorization: ${apiKey}"`

  const createApiKeyExample = `curl -X POST http://localhost:3000/api/api-keys \\
  -H "Content-Type: application/json" \\
  -H "Cookie: your-session-cookie" \\
  -d '{
    "name": "My API Key for ${modelName}",
    "expiresAt": "2024-12-31T23:59:59Z"
  }'`

  const javascriptExample = `// Using fetch API with ${modelName}
const response = await fetch('http://localhost:3000/api/generate-image', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': '${apiKey}'
  },
  body: JSON.stringify({
    prompt: "${samplePrompt}",
    negativePrompt: "blurry, low quality, distorted, bad anatomy",
    model: "${modelName}",
    width: 512,
    height: 512,
    samplingMethod: "Euler a",
    samplingSteps: 20,
    cfgScale: 7,
    seed: 42,
    useQueue: true
  })
});

const result = await response.json();
console.log(result);`

  const pythonExample = `import requests

url = "http://localhost:3000/api/generate-image"
headers = {
    "Content-Type": "application/json",
    "Authorization": "${apiKey}"
}
data = {
    "prompt": "${samplePrompt}",
    "negativePrompt": "blurry, low quality, distorted, bad anatomy",
    "model": "${modelName}",
    "width": 512,
    "height": 512,
    "samplingMethod": "Euler a",
    "samplingSteps": 20,
    "cfgScale": 7,
    "seed": 42,
    "useQueue": True
}

response = requests.post(url, json=data, headers=headers)
result = response.json()
print(result)`

  return {
    generateImage: generateImageExample,
    listModels: listModelsExample,
    checkStatus: checkStatusExample,
    createApiKey: createApiKeyExample,
    javascript: javascriptExample,
    python: pythonExample
  }
}

/**
 * Generate sample prompt using trained words
 */
function generateSamplePrompt(trainedWords: string[]): string {
  const basePrompt = "a beautiful landscape"
  
  if (trainedWords.length === 0) {
    return `${basePrompt}, masterpiece, best quality, high resolution`
  }
  
  // Use first few trained words in the prompt
  const relevantWords = trainedWords.slice(0, 3).join(', ')
  return `${basePrompt} with ${relevantWords}, masterpiece, best quality, high resolution`
}

/**
 * Generate parameters based on model characteristics
 */
function generateParameters(modelName: string, modelType: string, baseModel: string): ApiDocContent['parameters'] {
  const required = [
    {
      name: 'prompt',
      type: 'string',
      description: 'Text description of the image you want to generate',
      example: `"a beautiful landscape with ${modelName.toLowerCase()} style, masterpiece, best quality"`
    },
    {
      name: 'model',
      type: 'string',
      description: 'Model name to use for generation',
      example: `"${modelName}"`
    }
  ]

  const optional = [
    {
      name: 'negativePrompt',
      type: 'string',
      description: 'What to avoid in the generated image',
      default: 'null',
      example: '"blurry, low quality, distorted, bad anatomy"'
    },
    {
      name: 'width',
      type: 'integer',
      description: 'Image width in pixels',
      default: '512',
      example: '512'
    },
    {
      name: 'height',
      type: 'integer',
      description: 'Image height in pixels',
      default: '512',
      example: '512'
    },
    {
      name: 'samplingMethod',
      type: 'string',
      description: 'Sampling method for generation',
      default: '"Euler a"',
      example: '"Euler a"'
    },
    {
      name: 'samplingSteps',
      type: 'integer',
      description: 'Number of sampling steps (higher = better quality)',
      default: '20',
      example: '20'
    },
    {
      name: 'cfgScale',
      type: 'number',
      description: 'Prompt adherence scale (higher = more prompt adherence)',
      default: '7',
      example: '7'
    },
    {
      name: 'seed',
      type: 'integer',
      description: 'Random seed for reproducible results',
      default: 'null',
      example: '42'
    },
    {
      name: 'useQueue',
      type: 'boolean',
      description: 'Whether to use queue-based processing',
      default: 'true',
      example: 'true'
    }
  ]

  // Add model-specific parameters
  if (modelType.toLowerCase().includes('lora')) {
    optional.push({
      name: 'loraStrength',
      type: 'number',
      description: 'Strength of LoRA application (0.0 to 1.0)',
      default: '1.0',
      example: '1.0'
    })
  }

  if (baseModel.toLowerCase().includes('xl')) {
    optional.push({
      name: 'refiner',
      type: 'boolean',
      description: 'Use SDXL refiner for enhanced quality',
      default: 'false',
      example: 'true'
    })
  }

  return { required, optional }
}

/**
 * Generate model-specific features
 */
function generateFeatures(modelType: string, baseModel: string): string[] {
  const features = [
    'Hot-swappable model loading',
    'Queue-based job processing',
    'Real-time generation monitoring',
    'Optimized streaming pipeline'
  ]

  if (modelType.toLowerCase().includes('lora')) {
    features.push('LoRA weight control')
    features.push('Style transfer capabilities')
  }

  if (baseModel.toLowerCase().includes('xl')) {
    features.push('SDXL high-resolution support')
    features.push('Advanced prompt understanding')
    features.push('Refiner integration')
  }

  if (modelType.toLowerCase().includes('checkpoint')) {
    features.push('Full model fine-tuning')
    features.push('Complete style adaptation')
  }

  return features
}

/**
 * Generate model-specific tips and recommendations
 */
function generateModelSpecificTips(
  modelName: string, 
  modelType: string, 
  baseModel: string, 
  trainedWords: string[]
): string[] {
  const tips = []

  // Model type specific tips
  if (modelType.toLowerCase().includes('lora')) {
    tips.push(`This is a LoRA (Low-Rank Adaptation) model that specializes in specific styles or concepts.`)
    tips.push(`LoRA models work best when combined with trigger words from the trained words list.`)
    tips.push(`You can control the LoRA strength using the loraStrength parameter (0.0 to 1.0).`)
  } else if (modelType.toLowerCase().includes('checkpoint')) {
    tips.push(`This is a full checkpoint model with complete fine-tuning capabilities.`)
    tips.push(`Checkpoint models provide consistent style and quality across all generations.`)
  }

  // Base model specific tips
  if (baseModel.toLowerCase().includes('xl')) {
    tips.push(`SDXL models support higher resolutions (up to 1024x1024) with better quality.`)
    tips.push(`Consider using the refiner parameter for enhanced detail and quality.`)
    tips.push(`SDXL models have improved prompt understanding and composition.`)
  }

  // Trained words specific tips
  if (trainedWords.length > 0) {
    tips.push(`Include trigger words from the trained words list for optimal results.`)
    tips.push(`Combine multiple trigger words for complex style compositions.`)
    tips.push(`Trigger words work best when placed early in the prompt.`)
  }

  // Model name specific tips
  if (modelName.toLowerCase().includes('fur') || modelName.toLowerCase().includes('furry')) {
    tips.push(`This model is specifically trained for anthropomorphic and furry art styles.`)
    tips.push(`Use animal-related keywords and descriptors for best results.`)
  } else if (modelName.toLowerCase().includes('anime') || modelName.toLowerCase().includes('manga')) {
    tips.push(`This model excels at anime and manga-style illustrations.`)
    tips.push(`Use anime-specific terms like "anime style", "manga", or character descriptions.`)
  } else if (modelName.toLowerCase().includes('realistic') || modelName.toLowerCase().includes('photo')) {
    tips.push(`This model is optimized for photorealistic and realistic art styles.`)
    tips.push(`Use photography terms like "photograph", "realistic", or camera settings.`)
  }

  // General tips
  tips.push(`Use descriptive prompts with specific details for better results.`)
  tips.push(`Experiment with different sampling methods and steps for various effects.`)
  tips.push(`Higher cfgScale values make the model follow prompts more closely.`)

  return tips
}

/**
 * Generate SEO-friendly meta information for the API docs
 */
export function generateApiDocMeta(model: ModelData) {
  const modelName = model.name
  const category = model.category
  
  return {
    title: `${modelName} API Documentation | DreamApps Cloud`,
    description: `Complete API reference and code examples for generating images with the ${modelName} ${category} AI model. Includes JavaScript, Python, and cURL examples.`,
    keywords: [
      `${modelName} API`,
      `${category} API`,
      'AI model API',
      'image generation API',
      'DreamApps Cloud',
      'Stable Diffusion API',
      'AI art API'
    ],
    openGraph: {
      title: `${modelName} API Documentation`,
      description: `Generate images with ${modelName} - Complete API reference with examples`,
      type: 'website'
    }
  }
}
