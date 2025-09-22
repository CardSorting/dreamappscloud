'use client'

import { useState } from 'react'
import { Copy, Check, Code, Zap, Settings, BookOpen, Key, Shield, Clock, Users, Lightbulb } from 'lucide-react'
import { ApiDocContent } from '@/lib/apiDocsGenerator'

interface ApiDocumentationProps {
  content: ApiDocContent
}

export default function ApiDocumentation({ content }: ApiDocumentationProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  
  // Destructure the generated content
  const { model, examples, parameters, features, triggerWords, modelSpecificTips } = content

  const copyToClipboard = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(id)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  // Use generated examples
  const { generateImage, listModels, checkStatus, createApiKey, javascript, python } = examples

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
              code={createApiKey} 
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
              code={generateImage} 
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
              code={javascript} 
              language="javascript" 
              id="js-example"
              title="JavaScript"
            />
          </div>
          <div>
            <CodeBlock 
              code={python} 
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
              code={generateImage} 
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
              code={listModels} 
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
              code={checkStatus} 
              language="bash" 
              id="endpoint-status"
            />
          </div>
        </div>
      </div>

      {/* Model-Specific Features */}
      {triggerWords.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center space-x-3 mb-6">
            <span className="text-2xl">⚡</span>
            <h2 className="text-2xl font-bold text-gray-900">Trigger Words</h2>
          </div>
          <p className="text-gray-600 mb-4">
            Include these keywords in your prompts for better results with the {model.name} model:
          </p>
          <div className="flex flex-wrap gap-2">
            {triggerWords.map((word, index) => (
              <span key={index} className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-sm rounded-full font-medium border border-green-200">
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Model Features */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <div className="flex items-center space-x-3 mb-6">
          <Settings className="w-6 h-6 text-indigo-500" />
          <h2 className="text-2xl font-bold text-gray-900">Model Features</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-blue-800 font-medium">{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Model-Specific Tips */}
      {modelSpecificTips.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <div className="flex items-center space-x-3 mb-6">
            <Lightbulb className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold text-gray-900">Model-Specific Tips</h2>
          </div>
          <div className="space-y-4">
            {modelSpecificTips.map((tip, index) => (
              <div key={index} className="flex items-start space-x-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-yellow-800">{tip}</p>
              </div>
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
              {parameters.required.map((param, index) => (
                <div key={index} className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <code className="bg-red-100 px-2 py-1 rounded text-sm font-mono">{param.name}</code>
                    <span className="text-red-600 text-sm font-medium">Required</span>
                    <span className="text-red-500 text-xs font-mono">({param.type})</span>
                  </div>
                  <p className="text-red-800 text-sm mb-2">{param.description}</p>
                  <code className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">{param.example}</code>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Optional Parameters</h3>
            <div className="space-y-3">
              {parameters.optional.map((param, index) => (
                <div key={index} className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <code className="bg-blue-100 px-2 py-1 rounded text-sm font-mono">{param.name}</code>
                    <span className="text-blue-600 text-sm font-medium">Optional</span>
                    <span className="text-blue-500 text-xs font-mono">({param.type})</span>
                  </div>
                  <p className="text-blue-800 text-sm mb-1">{param.description}</p>
                  <div className="flex items-center space-x-4 text-xs">
                    <span className="text-blue-600">Default: <code className="bg-blue-100 px-1 rounded">{param.default}</code></span>
                    <span className="text-blue-600">Example: <code className="bg-blue-100 px-1 rounded">{param.example}</code></span>
                  </div>
                </div>
              ))}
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
