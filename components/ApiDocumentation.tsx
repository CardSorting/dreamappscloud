'use client'

import { useState } from 'react'
import { Copy, Check, Code, Zap, Settings, BookOpen, Key, Shield, Clock, Users } from 'lucide-react'

interface ApiDocumentationProps {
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
}

export default function ApiDocumentation({ model }: ApiDocumentationProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const copyToClipboard = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(id)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const generateImageExample = `curl -X POST http://localhost:3000/api/generate-image \\
  -H "Content-Type: application/json" \\
  -H "Authorization: sk-abc12345-def67890ghijklmnop" \\
  -d '{
    "prompt": "a beautiful landscape with ${model.trainedWords?.[0] || 'mountains'} in the background, masterpiece, best quality",
    "negativePrompt": "blurry, low quality, distorted",
    "model": "${model.name}",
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
  -H "Authorization: sk-abc12345-def67890ghijklmnop"`

  const checkStatusExample = `curl -X GET http://localhost:3000/api/generate-image \\
  -H "Content-Type: application/json" \\
  -H "Authorization: sk-abc12345-def67890ghijklmnop"`

  const createApiKeyExample = `curl -X POST http://localhost:3000/api/api-keys \\
  -H "Content-Type: application/json" \\
  -H "Cookie: your-session-cookie" \\
  -d '{
    "name": "My API Key",
    "expiresAt": "2024-12-31T23:59:59Z"
  }'`

  const javascriptExample = `// Using fetch API
const response = await fetch('http://localhost:3000/api/generate-image', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'sk-abc12345-def67890ghijklmnop'
  },
  body: JSON.stringify({
    prompt: "a beautiful landscape with ${model.trainedWords?.[0] || 'mountains'}, masterpiece, best quality",
    negativePrompt: "blurry, low quality, distorted",
    model: "${model.name}",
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
    "Authorization": "sk-abc12345-def67890ghijklmnop"
}
data = {
    "prompt": "a beautiful landscape with ${model.trainedWords?.[0] || 'mountains'}, masterpiece, best quality",
    "negativePrompt": "blurry, low quality, distorted",
    "model": "${model.name}",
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

  const CodeBlock = ({ code, language, id, title }: { code: string, language: string, id: string, title?: string }) => (
    <div className="relative">
      {title && (
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-700">{title}</h4>
        </div>
      )}
      <pre className="bg-gray-900 text-gray-100 p-6 rounded-lg overflow-x-auto text-sm border">
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <button
        onClick={() => copyToClipboard(code, id)}
        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
      >
        {copiedCode === id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Model Overview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-start space-x-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl">🤖</span>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{model.name}</h2>
            <p className="text-gray-600 mb-4">{model.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">Creator:</span>
                <span className="font-medium">{model.creator}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">Category:</span>
                <span className="font-medium">{model.category}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">Type:</span>
                <span className="font-medium">{model.modelType}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">Base:</span>
                <span className="font-medium">{model.baseModel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Zap className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">Quick Start</h2>
        </div>
        
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">1. Get Your API Key</h3>
            <p className="text-blue-800 text-sm mb-3">
              First, you&apos;ll need to create an API key to authenticate your requests.
            </p>
            <CodeBlock 
              code={createApiKeyExample} 
              language="bash" 
              id="create-api-key"
              title="Create API Key"
            />
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">2. Generate an Image</h3>
            <p className="text-green-800 text-sm mb-3">
              Use your API key to generate images with the {model.name} model.
            </p>
            <CodeBlock 
              code={generateImageExample} 
              language="bash" 
              id="generate-image"
              title="Generate Image"
            />
          </div>
        </div>
      </div>

      {/* Code Examples */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Code className="w-6 h-6 text-purple-500" />
          <h2 className="text-2xl font-bold text-gray-900">Code Examples</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <CodeBlock 
              code={javascriptExample} 
              language="javascript" 
              id="js-example"
              title="JavaScript"
            />
          </div>
          <div>
            <CodeBlock 
              code={pythonExample} 
              language="python" 
              id="python-example"
              title="Python"
            />
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Settings className="w-6 h-6 text-indigo-500" />
          <h2 className="text-2xl font-bold text-gray-900">API Endpoints</h2>
        </div>

        <div className="space-y-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">POST</span>
              <code className="text-lg font-mono">/api/generate-image</code>
            </div>
            <p className="text-gray-600 mb-4">Generate images using AI models with queue-based processing.</p>
            <CodeBlock 
              code={generateImageExample} 
              language="bash" 
              id="endpoint-generate"
            />
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">GET</span>
              <code className="text-lg font-mono">/api/models</code>
            </div>
            <p className="text-gray-600 mb-4">List all available AI models with filtering options.</p>
            <CodeBlock 
              code={listModelsExample} 
              language="bash" 
              id="endpoint-models"
            />
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-4">
              <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">GET</span>
              <code className="text-lg font-mono">/api/generate-image</code>
            </div>
            <p className="text-gray-600 mb-4">Check service status and queue health.</p>
            <CodeBlock 
              code={checkStatusExample} 
              language="bash" 
              id="endpoint-status"
            />
          </div>
        </div>
      </div>

      {/* Model-Specific Features */}
      {model.trainedWords && model.trainedWords.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center space-x-3 mb-6">
            <span className="text-2xl">⚡</span>
            <h2 className="text-2xl font-bold text-gray-900">Trigger Words</h2>
          </div>
          <p className="text-gray-600 mb-4">
            Include these keywords in your prompts for better results with the {model.name} model:
          </p>
          <div className="flex flex-wrap gap-2">
            {model.trainedWords.slice(0, 10).map((word, index) => (
              <span key={index} className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-sm rounded-full font-medium border border-green-200">
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Parameters Reference */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <BookOpen className="w-6 h-6 text-teal-500" />
          <h2 className="text-2xl font-bold text-gray-900">Parameters Reference</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Parameters</h3>
            <div className="space-y-3">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-red-100 px-2 py-1 rounded text-sm font-mono">prompt</code>
                  <span className="text-red-600 text-sm font-medium">Required</span>
                </div>
                <p className="text-red-800 text-sm">Text description of the image you want to generate</p>
              </div>
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-red-100 px-2 py-1 rounded text-sm font-mono">model</code>
                  <span className="text-red-600 text-sm font-medium">Required</span>
                </div>
                <p className="text-red-800 text-sm">Model name: &quot;{model.name}&quot;</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Optional Parameters</h3>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">negativePrompt</code>
                  <span className="text-blue-600 text-sm font-medium">Optional</span>
                </div>
                <p className="text-blue-800 text-sm">What to avoid in the generated image</p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">width/height</code>
                  <span className="text-blue-600 text-sm font-medium">Optional</span>
                </div>
                <p className="text-blue-800 text-sm">Image dimensions (default: 512x512)</p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">samplingSteps</code>
                  <span className="text-blue-600 text-sm font-medium">Optional</span>
                </div>
                <p className="text-blue-800 text-sm">Quality level (default: 20, higher = better quality)</p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">cfgScale</code>
                  <span className="text-blue-600 text-sm font-medium">Optional</span>
                </div>
                <p className="text-blue-800 text-sm">Prompt adherence (default: 7)</p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">seed</code>
                  <span className="text-blue-600 text-sm font-medium">Optional</span>
                </div>
                <p className="text-blue-800 text-sm">For reproducible results</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Authentication & Security */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Shield className="w-6 h-6 text-red-500" />
          <h2 className="text-2xl font-bold text-gray-900">Authentication & Security</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Key className="w-5 h-5 text-yellow-600" />
                <h3 className="font-semibold text-yellow-900">API Key Authentication</h3>
              </div>
              <p className="text-yellow-800 text-sm">
                All requests require a valid API key in the Authorization header:
              </p>
              <code className="block mt-2 p-2 bg-yellow-100 rounded text-xs">
                Authorization: sk-abc12345-def67890ghijklmnop
              </code>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-green-900">Queue System</h3>
              </div>
              <p className="text-green-800 text-sm">
                Requests are processed in a queue for optimal resource management. 
                You&apos;ll receive a job ID for tracking.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Security Best Practices</h3>
          <ul className="text-gray-700 text-sm space-y-1">
            <li>• Keep your API keys secure and never share them publicly</li>
            <li>• API keys are shown only once when created</li>
            <li>• Use environment variables to store API keys in production</li>
            <li>• Monitor your API key usage and revoke unused keys</li>
          </ul>
        </div>
      </div>

      {/* Response Examples */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Users className="w-6 h-6 text-green-500" />
          <h2 className="text-2xl font-bold text-gray-900">Response Examples</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Successful Generation (Queue)</h3>
            <CodeBlock 
              code={`{
  "jobId": "uuid-here",
  "status": "queued",
  "message": "Image generation job added to queue",
  "estimatedWaitTime": "2-5 minutes",
  "queuePosition": 3
}`}
              language="json"
              id="response-queued"
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Successful Generation (Direct)</h3>
            <CodeBlock 
              code={`{
  "image": {
    "id": "uuid-here",
    "userId": "user-id",
    "prompt": "beautiful landscape",
    "model": "${model.name}",
    "imagePath": "/generated/image.png",
    "width": 512,
    "height": 512,
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "message": "Image generated successfully",
  "stats": {
    "generationTime": "2.5s",
    "memoryUsage": "581MB"
  }
}`}
              language="json"
              id="response-success"
            />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Error Response</h3>
            <CodeBlock 
              code={`{
  "error": "Model 'InvalidModel' not found. Available models: DreamAni, DreamFur, DreamWeb"
}`}
              language="json"
              id="response-error"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
