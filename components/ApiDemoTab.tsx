'use client'

import { useState } from 'react'
import { Copy, Check, Code, Zap, Settings, BookOpen } from 'lucide-react'

interface ApiDemoTabProps {
  model: {
    id: string
    name: string
    category: string
    trainedWords?: string[]
  }
}

export default function ApiDemoTab({ model }: ApiDemoTabProps) {
  const [activeTab, setActiveTab] = useState('generate')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const tabs = [
    { id: 'generate', label: 'Generate Image', icon: Zap },
    { id: 'models', label: 'List Models', icon: Settings },
    { id: 'status', label: 'Check Status', icon: Code },
    { id: 'docs', label: 'Documentation', icon: BookOpen }
  ]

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

  const CodeBlock = ({ code, language, id }: { code: string, language: string, id: string }) => (
    <div className="relative">
      <pre className="bg-gray-900 text-gray-100 p-6 rounded-lg overflow-x-auto text-sm">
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto scrollbar-hide" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200
                    ${activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 mr-2 ${
                    activeTab === tab.id ? 'text-indigo-500' : 'text-gray-400'
                  }`} />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'generate' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate Image with {model.name}</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">cURL Example</h4>
                  <CodeBlock code={generateImageExample} language="bash" id="curl-generate" />
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">JavaScript Example</h4>
                  <CodeBlock code={javascriptExample} language="javascript" id="js-generate" />
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Python Example</h4>
                  <CodeBlock code={pythonExample} language="python" id="python-generate" />
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="text-sm font-semibold text-blue-900 mb-2">Parameters</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-blue-800">Required:</div>
                    <ul className="text-blue-700 mt-1 space-y-1">
                      <li><code className="bg-blue-100 px-1 rounded">prompt</code> - Text description</li>
                      <li><code className="bg-blue-100 px-1 rounded">model</code> - Model name: &quot;{model.name}&quot;</li>
                    </ul>
                  </div>
                  <div>
                    <div className="font-medium text-blue-800">Optional:</div>
                    <ul className="text-blue-700 mt-1 space-y-1">
                      <li><code className="bg-blue-100 px-1 rounded">negativePrompt</code> - What to avoid</li>
                      <li><code className="bg-blue-100 px-1 rounded">width/height</code> - Image dimensions</li>
                      <li><code className="bg-blue-100 px-1 rounded">samplingSteps</code> - Quality (default: 20)</li>
                      <li><code className="bg-blue-100 px-1 rounded">cfgScale</code> - Prompt adherence (default: 7)</li>
                      <li><code className="bg-blue-100 px-1 rounded">seed</code> - For reproducible results</li>
                    </ul>
                  </div>
                </div>
              </div>

              {model.trainedWords && model.trainedWords.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="text-sm font-semibold text-green-900 mb-2">Recommended Trigger Words</h4>
                  <div className="flex flex-wrap gap-2">
                    {model.trainedWords.slice(0, 6).map((word, index) => (
                      <span key={index} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                        {word}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-green-700 mt-2">
                    Include these keywords in your prompt for better results with this model.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">List Available Models</h3>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">cURL Example</h4>
                <CodeBlock code={listModelsExample} language="bash" id="curl-models" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'status' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Check Service Status</h3>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">cURL Example</h4>
                <CodeBlock code={checkStatusExample} language="bash" id="curl-status" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'docs' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">API Documentation</h3>
              
              <div className="space-y-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Authentication</h4>
                  <p className="text-sm text-gray-600">
                    All API requests require authentication using API keys. Include your API key in the Authorization header:
                  </p>
                  <code className="block mt-2 p-2 bg-gray-200 rounded text-sm">
                    Authorization: sk-abc12345-def67890ghijklmnop
                  </code>
                  <p className="text-xs text-gray-500 mt-2">
                    API keys start with &quot;sk-&quot; and can be generated in your user profile settings.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Response Format</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    Successful image generation returns a job ID for queue-based processing:
                  </p>
                  <pre className="text-xs bg-gray-200 p-2 rounded overflow-x-auto">
{`{
  "jobId": "uuid-here",
  "status": "queued",
  "message": "Image generation job added to queue",
  "estimatedWaitTime": "2-5 minutes",
  "queuePosition": 3
}`}
                  </pre>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Model-Specific Features</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• <strong>DreamFur:</strong> Automatically injects furry-specific prompts</li>
                    <li>• <strong>All Models:</strong> Support hot-swapping without restart</li>
                    <li>• <strong>Queue System:</strong> Handles multiple concurrent requests</li>
                    <li>• <strong>Streaming:</strong> Optimized for fast generation</li>
                  </ul>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">API Key Management</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    Generate and manage your API keys:
                  </p>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div><strong>Create:</strong> POST /api/api-keys</div>
                    <div><strong>List:</strong> GET /api/api-keys</div>
                    <div><strong>Delete:</strong> DELETE /api/api-keys/{`{id}`}</div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    API keys are shown only once when created. Keep them secure and never share them publicly.
                  </p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Rate Limits</h4>
                  <p className="text-sm text-gray-600">
                    No strict rate limits, but requests are queued for optimal resource management. 
                    Priority jobs may be processed faster.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
