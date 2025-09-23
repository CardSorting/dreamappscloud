'use client';

import { ApiDocContent } from '@/lib/apiDocsGenerator';
import { useSession } from '@/lib/useSession';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Check,
  Clock,
  Code,
  Copy,
  FileText,
  Key,
  Lightbulb,
  LogIn,
  Plus,
  Settings,
  Shield,
  Terminal,
  Users,
  X,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface ApiDocumentationProps {
  content: ApiDocContent;
}

type LanguageTab = 'javascript' | 'python' | 'curl';

export default function ApiDocumentation({ content }: ApiDocumentationProps) {
  const { session } = useSession();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeLanguage, setActiveLanguage] =
    useState<LanguageTab>('javascript');
  const [showApiKeyForm, setShowApiKeyForm] = useState(false);
  const [apiKeyName, setApiKeyName] = useState('');
  const [generatedApiKey, setGeneratedApiKey] = useState<string | null>(null);
  const [isCreatingApiKey, setIsCreatingApiKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);
  const [apiKeySuccess, setApiKeySuccess] = useState(false);

  // Destructure the generated content
  const {
    model,
    examples,
    parameters,
    features,
    triggerWords,
    modelSpecificTips,
  } = content;

  const copyToClipboard = async (code: string, id: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(id);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const createApiKey = async () => {
    if (!apiKeyName.trim()) {
      setApiKeyError('API key name is required');
      return;
    }

    setIsCreatingApiKey(true);
    setApiKeyError(null);

    try {
      const response = await fetch('/api/v1/api-keys/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: apiKeyName.trim(),
          can_generate_images: true,
          can_manage_models: false,
          can_access_admin: false,
          requests_per_hour: 100,
          requests_per_day: 1000,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create API key');
      }

      setGeneratedApiKey(data.key);
      setApiKeySuccess(true);
      setShowApiKeyForm(false);

      // Update the examples with the new API key
      updateExamplesWithApiKey(data.key);

      // Reset form
      setApiKeyName('');
    } catch (error) {
      setApiKeyError(
        error instanceof Error ? error.message : 'Failed to create API key'
      );
    } finally {
      setIsCreatingApiKey(false);
    }
  };

  const updateExamplesWithApiKey = (newApiKey: string) => {
    // This will trigger a re-render with the new API key
    setGeneratedApiKey(newApiKey);
  };

  // Use generated examples
  const {
    generateImage,
    listModels,
    checkStatus,
    createApiKey: createApiKeyExample,
    javascript,
    python,
  } = examples;

  const CodeBlock = ({
    code,
    language,
    id,
    title,
    aiPrompt,
  }: {
    code: string;
    language: string;
    id: string;
    title?: string;
    aiPrompt?: string;
  }) => (
    <div className='relative'>
      {title && (
        <div className='flex items-center justify-between mb-3'>
          <h4 className='text-sm font-medium text-gray-700'>{title}</h4>
        </div>
      )}
      <pre className='bg-gray-900 text-gray-100 p-6 rounded-lg overflow-x-auto text-sm border'>
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <button
        onClick={() => copyToClipboard(code, id)}
        className='absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors'
      >
        {copiedCode === id ? (
          <Check className='w-4 h-4' />
        ) : (
          <Copy className='w-4 h-4' />
        )}
      </button>
      {aiPrompt && (
        <div className='mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg'>
          <div className='flex items-start space-x-2'>
            <Bot className='w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0' />
            <div className='flex-1'>
              <p className='text-xs text-blue-800 font-medium mb-1'>
                AI Assistant Prompt:
              </p>
              <p className='text-xs text-blue-700'>{aiPrompt}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const LanguageSelector = () => (
    <div className='flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6'>
      {[
        { key: 'javascript', label: 'JavaScript', icon: FileText },
        { key: 'python', label: 'Python', icon: Code },
        { key: 'curl', label: 'cURL', icon: Terminal },
      ].map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => setActiveLanguage(key as LanguageTab)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
            activeLanguage === key
              ? 'bg-white text-gray-900 shadow-sm'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }`}
        >
          <Icon className='w-4 h-4' />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );

  const ApiKeyGenerator = () => (
    <div className='bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200 mb-6'>
      <div className='flex items-center justify-between mb-4'>
        <div className='flex items-center space-x-3'>
          <Key className='w-6 h-6 text-blue-600' />
          <h3 className='text-lg font-semibold text-gray-900'>
            API Key Generator
          </h3>
        </div>
        {!session ? (
          <Link
            href='/auth/signin'
            className='inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium'
          >
            <LogIn className='w-4 h-4' />
            <span>Sign In to Generate</span>
          </Link>
        ) : (
          !showApiKeyForm &&
          !generatedApiKey && (
            <button
              onClick={() => setShowApiKeyForm(true)}
              className='inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium'
            >
              <Plus className='w-4 h-4' />
              <span>Generate API Key</span>
            </button>
          )
        )}
      </div>

      {apiKeySuccess && generatedApiKey && (
        <div className='bg-green-50 border border-green-200 rounded-lg p-4 mb-4'>
          <div className='flex items-start justify-between'>
            <div className='flex-1'>
              <div className='flex items-center space-x-2 mb-2'>
                <Check className='w-5 h-5 text-green-600' />
                <h4 className='font-semibold text-green-900'>
                  API Key Generated Successfully!
                </h4>
              </div>
              <p className='text-green-800 text-sm mb-3'>
                Your API key has been created. Copy it now - it won't be shown
                again.
              </p>
              <div className='flex items-center space-x-2'>
                <code className='bg-green-100 px-3 py-2 rounded text-sm font-mono text-green-800 flex-1'>
                  {generatedApiKey}
                </code>
                <button
                  onClick={() =>
                    copyToClipboard(generatedApiKey, 'generated-api-key')
                  }
                  className='p-2 text-green-600 hover:text-green-800 bg-green-100 hover:bg-green-200 rounded-lg transition-colors'
                >
                  {copiedCode === 'generated-api-key' ? (
                    <Check className='w-4 h-4' />
                  ) : (
                    <Copy className='w-4 h-4' />
                  )}
                </button>
              </div>
            </div>
            <button
              onClick={() => {
                setApiKeySuccess(false);
                setGeneratedApiKey(null);
              }}
              className='ml-4 p-1 text-green-600 hover:text-green-800 transition-colors'
            >
              <X className='w-4 h-4' />
            </button>
          </div>
        </div>
      )}

      {session && showApiKeyForm && (
        <div className='bg-white rounded-lg p-4 border border-blue-200'>
          <h4 className='font-medium text-gray-900 mb-3'>Create New API Key</h4>
          <div className='space-y-3'>
            <div>
              <label
                htmlFor='apiKeyName'
                className='block text-sm font-medium text-gray-700 mb-1'
              >
                API Key Name
              </label>
              <input
                type='text'
                id='apiKeyName'
                value={apiKeyName}
                onChange={e => setApiKeyName(e.target.value)}
                placeholder={`e.g., ${model.name} Integration`}
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm'
              />
            </div>
            {apiKeyError && (
              <div className='flex items-center space-x-2 text-red-600 text-sm'>
                <AlertCircle className='w-4 h-4' />
                <span>{apiKeyError}</span>
              </div>
            )}
            <div className='flex items-center space-x-3'>
              <button
                onClick={createApiKey}
                disabled={isCreatingApiKey || !apiKeyName.trim()}
                className='inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium'
              >
                {isCreatingApiKey ? (
                  <>
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <Plus className='w-4 h-4' />
                    <span>Create API Key</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setShowApiKeyForm(false);
                  setApiKeyName('');
                  setApiKeyError(null);
                }}
                className='px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm font-medium'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {!showApiKeyForm && !generatedApiKey && (
        <div className='text-gray-600 text-sm'>
          {!session ? (
            <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
              <div className='flex items-center space-x-2 mb-2'>
                <AlertCircle className='w-4 h-4 text-yellow-600' />
                <span className='font-medium text-yellow-800'>
                  Authentication Required
                </span>
              </div>
              <p className='text-yellow-700'>
                You need to sign in to generate API keys for the {model.name}{' '}
                model.
              </p>
            </div>
          ) : (
            <p>
              Generate an API key to authenticate your requests to the{' '}
              {model.name} model.
            </p>
          )}
        </div>
      )}
    </div>
  );

  const getLanguageSpecificExample = () => {
    const {
      generateImage,
      listModels,
      checkStatus,
      createApiKey: createApiKeyExample,
      javascript,
      python,
    } = examples;

    // Use generated API key if available, otherwise extract from example
    let apiKey: string = generatedApiKey || '';
    if (!apiKey) {
      const apiKeyMatch = examples.generateImage.match(/Authorization: (.+)/);
      apiKey = apiKeyMatch?.[1] || 'sk-abc12345-def67890ghijklmnop';
    }

    switch (activeLanguage) {
      case 'javascript':
        return {
          generateImage: javascript,
          listModels: `const response = await fetch('${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/models/', {
  headers: {
    'Authorization': 'Token ${apiKey}'
  }
});
const models = await response.json();
console.log(models);`,
          checkStatus: `const response = await fetch('${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/tasks/YOUR_TASK_ID/', {
  headers: {
    'Authorization': 'Token ${apiKey}'
  }
});
const status = await response.json();
console.log(status);`,
          createApiKey: `const response = await fetch('${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/api-keys/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Token YOUR_SESSION_TOKEN'
  },
  body: JSON.stringify({
    name: "My API Key for ${model.name}",
    can_generate_images: true,
    can_manage_models: false,
    can_access_admin: false,
    requests_per_hour: 100,
    requests_per_day: 1000
  })
});
const apiKey = await response.json();
console.log(apiKey);`,
        };
      case 'python':
        return {
          generateImage: python,
          listModels: `import requests

url = "${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/models/"
headers = {
    "Authorization": "Token ${apiKey}"
}

response = requests.get(url, headers=headers)
models = response.json()
print(models)`,
          checkStatus: `import requests

url = "${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/tasks/YOUR_TASK_ID/"
headers = {
    "Authorization": "Token ${apiKey}"
}

response = requests.get(url, headers=headers)
status = response.json()
print(status)`,
          createApiKey: `import requests

url = "${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/api-keys/"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Token YOUR_SESSION_TOKEN"
}
data = {
    "name": "My API Key for ${model.name}",
    "can_generate_images": True,
    "can_manage_models": False,
    "can_access_admin": False,
    "requests_per_hour": 100,
    "requests_per_day": 1000
}

response = requests.post(url, json=data, headers=headers)
api_key = response.json()
print(api_key)`,
        };
      case 'curl':
        return {
          generateImage,
          listModels,
          checkStatus,
          createApiKey: createApiKeyExample,
        };
      default:
        return examples;
    }
  };

  return (
    <div className='max-w-5xl mx-auto space-y-8'>
      {/* Model Overview */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-start space-x-6'>
          <div className='w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0'>
            <span className='text-white text-2xl'>🤖</span>
          </div>
          <div className='flex-1'>
            <h2 className='text-2xl font-bold text-gray-900 mb-2'>
              {model.name}
            </h2>
            <p className='text-gray-600 mb-4'>{model.description}</p>
            <div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
              <div className='flex items-center space-x-2'>
                <span className='text-gray-500'>Creator:</span>
                <span className='font-medium'>{model.creator}</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span className='text-gray-500'>Category:</span>
                <span className='font-medium'>{model.category}</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span className='text-gray-500'>Type:</span>
                <span className='font-medium'>{model.modelType}</span>
              </div>
              <div className='flex items-center space-x-2'>
                <span className='text-gray-500'>Base:</span>
                <span className='font-medium'>{model.baseModel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Start */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Zap className='w-6 h-6 text-yellow-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Quick Start</h2>
        </div>

        {/* API Key Generator */}
        <ApiKeyGenerator />

        {/* Language Selector */}
        <LanguageSelector />

        <div className='space-y-6'>
          <div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
            <h3 className='font-semibold text-blue-900 mb-2'>
              1. Get Your API Key
            </h3>
            <p className='text-blue-800 text-sm mb-3'>
              {generatedApiKey
                ? "Great! You've generated an API key. Use it in the examples below."
                : "First, you'll need to create an API key to authenticate your requests. Use the generator above or the code example below."}
            </p>
            {!generatedApiKey && (
              <CodeBlock
                code={getLanguageSpecificExample().createApiKey}
                language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
                id='create-api-key'
                title='Create API Key'
                aiPrompt={`Copy this code to your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} project and run it to create an API key for the ${model.name} model.`}
              />
            )}
          </div>

          <div className='bg-green-50 border border-green-200 rounded-lg p-4'>
            <h3 className='font-semibold text-green-900 mb-2'>
              2. Generate an Image
            </h3>
            <p className='text-green-800 text-sm mb-3'>
              {generatedApiKey
                ? `Use your generated API key to generate images with the ${model.name} model.`
                : `Use your API key to generate images with the ${model.name} model.`}
            </p>
            <CodeBlock
              code={getLanguageSpecificExample().generateImage}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='generate-image'
              title='Generate Image'
              aiPrompt={`Copy this code to generate images using the ${model.name} model. ${generatedApiKey ? 'Your API key is already included.' : 'Replace the API key with your actual key and modify the prompt as needed.'}`}
            />
          </div>
        </div>
      </div>

      {/* Code Examples */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Code className='w-6 h-6 text-purple-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Complete Code Examples
          </h2>
        </div>

        {/* Language Selector */}
        <LanguageSelector />

        <div className='space-y-6'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              Image Generation Example
            </h3>
            <CodeBlock
              code={getLanguageSpecificExample().generateImage}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='complete-generate-example'
              title={`${activeLanguage.charAt(0).toUpperCase() + activeLanguage.slice(1)} Example`}
              aiPrompt={`This is a complete working example for ${activeLanguage === 'curl' ? 'terminal/command line' : activeLanguage}. Copy and paste this code, replace the API key with your actual key, and run it to generate images with the ${model.name} model.`}
            />
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 mb-3'>
                List Available Models
              </h3>
              <CodeBlock
                code={getLanguageSpecificExample().listModels}
                language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
                id='list-models-example'
                title='List Models'
                aiPrompt={`Copy this code to list all available AI models in your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} application.`}
              />
            </div>
            <div>
              <h3 className='text-lg font-semibold text-gray-900 mb-3'>
                Check Service Status
              </h3>
              <CodeBlock
                code={getLanguageSpecificExample().checkStatus}
                language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
                id='check-status-example'
                title='Check Status'
                aiPrompt={`Copy this code to check the service status and queue health in your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} application.`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Settings className='w-6 h-6 text-indigo-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            API Endpoints Reference
          </h2>
        </div>

        {/* Language Selector */}
        <LanguageSelector />

        <div className='space-y-6'>
          <div className='border border-gray-200 rounded-lg p-6'>
            <div className='flex items-center space-x-3 mb-4'>
              <span className='px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full'>
                POST
              </span>
              <code className='text-lg font-mono'>/api/v1/generate/</code>
            </div>
            <p className='text-gray-600 mb-4'>
              Generate images using AI models with queue-based processing.
            </p>
            <CodeBlock
              code={getLanguageSpecificExample().generateImage}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='endpoint-generate'
              title={`${activeLanguage.charAt(0).toUpperCase() + activeLanguage.slice(1)} Implementation`}
              aiPrompt={`Copy this code to implement the POST /api/generate-image endpoint in your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} application.`}
            />
          </div>

          <div className='border border-gray-200 rounded-lg p-6'>
            <div className='flex items-center space-x-3 mb-4'>
              <span className='px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full'>
                GET
              </span>
              <code className='text-lg font-mono'>/api/v1/models/</code>
            </div>
            <p className='text-gray-600 mb-4'>
              List all available AI models with filtering options.
            </p>
            <CodeBlock
              code={getLanguageSpecificExample().listModels}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='endpoint-models'
              title={`${activeLanguage.charAt(0).toUpperCase() + activeLanguage.slice(1)} Implementation`}
              aiPrompt={`Copy this code to implement the GET /api/models endpoint in your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} application.`}
            />
          </div>

          <div className='border border-gray-200 rounded-lg p-6'>
            <div className='flex items-center space-x-3 mb-4'>
              <span className='px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full'>
                GET
              </span>
              <code className='text-lg font-mono'>
                /api/v1/tasks/&lt;task_id&gt;/
              </code>
            </div>
            <p className='text-gray-600 mb-4'>
              Check the status of a generation task.
            </p>
            <CodeBlock
              code={getLanguageSpecificExample().checkStatus}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='endpoint-status'
              title={`${activeLanguage.charAt(0).toUpperCase() + activeLanguage.slice(1)} Implementation`}
              aiPrompt={`Copy this code to implement the GET /api/generate-image status endpoint in your ${activeLanguage === 'curl' ? 'terminal' : activeLanguage} application.`}
            />
          </div>
        </div>
      </div>

      {/* AI Assistant Integration */}
      <div className='bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl shadow-sm border border-purple-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Bot className='w-6 h-6 text-purple-600' />
          <h2 className='text-2xl font-bold text-gray-900'>
            AI Assistant Integration
          </h2>
        </div>

        <div className='bg-white rounded-xl p-6 border border-purple-100'>
          <h3 className='text-lg font-semibold text-gray-900 mb-4'>
            Copy-Paste Ready Prompts
          </h3>
          <p className='text-gray-600 mb-6'>
            Use these pre-formatted prompts with your AI assistant to quickly
            implement the {model.name} API integration.
          </p>

          <div className='space-y-4'>
            <div className='bg-gray-50 rounded-lg p-4 border'>
              <h4 className='font-medium text-gray-900 mb-2'>
                ChatGPT/Claude Prompt:
              </h4>
              <div className='relative'>
                <pre className='bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm'>
                  <code>{`I need to integrate the ${model.name} AI model API into my ${activeLanguage === 'curl' ? 'command line script' : activeLanguage} project. Here's the API documentation:

Model: ${model.name}
Category: ${model.category}
Creator: ${model.creator}
Description: ${model.description}

API Endpoint: ${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/generate/
Authentication: API Key required

Sample request for ${activeLanguage}:
${getLanguageSpecificExample().generateImage}

Please help me:
1. Set up the authentication
2. Handle the response properly
3. Add error handling
4. Optimize for production use`}</code>
                </pre>
                <button
                  onClick={() =>
                    copyToClipboard(
                      `I need to integrate the ${model.name} AI model API into my ${activeLanguage === 'curl' ? 'command line script' : activeLanguage} project. Here's the API documentation:

Model: ${model.name}
Category: ${model.category}
Creator: ${model.creator}
Description: ${model.description}

API Endpoint: ${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/v1/generate/
Authentication: API Key required

Sample request for ${activeLanguage}:
${getLanguageSpecificExample().generateImage}

Please help me:
1. Set up the authentication
2. Handle the response properly
3. Add error handling
4. Optimize for production use`,
                      'ai-prompt'
                    )
                  }
                  className='absolute top-3 right-3 p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors'
                >
                  {copiedCode === 'ai-prompt' ? (
                    <Check className='w-4 h-4' />
                  ) : (
                    <Copy className='w-4 h-4' />
                  )}
                </button>
              </div>
            </div>

            <div className='bg-blue-50 rounded-lg p-4 border border-blue-200'>
              <h4 className='font-medium text-blue-900 mb-2'>
                Quick Implementation Guide:
              </h4>
              <ul className='text-blue-800 text-sm space-y-1'>
                <li>
                  • Copy the prompt above and paste it into your AI assistant
                </li>
                <li>• The AI will provide complete, production-ready code</li>
                <li>• Customize the parameters based on your specific needs</li>
                <li>• Test with the provided examples before deploying</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Model-Specific Features */}
      {triggerWords.length > 0 && (
        <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
          <div className='flex items-center space-x-3 mb-6'>
            <span className='text-2xl'>⚡</span>
            <h2 className='text-2xl font-bold text-gray-900'>Trigger Words</h2>
          </div>
          <p className='text-gray-600 mb-4'>
            Include these keywords in your prompts for better results with the{' '}
            {model.name} model:
          </p>
          <div className='flex flex-wrap gap-2'>
            {triggerWords.map((word: string, index: number) => (
              <span
                key={index}
                className='px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 text-sm rounded-full font-medium border border-green-200'
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Model Features */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Settings className='w-6 h-6 text-indigo-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Model Features</h2>
        </div>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {features.map((feature: string, index: number) => (
            <div
              key={index}
              className='flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100'
            >
              <div className='w-2 h-2 bg-blue-500 rounded-full'></div>
              <span className='text-blue-800 font-medium'>{feature}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Model-Specific Tips */}
      {modelSpecificTips.length > 0 && (
        <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
          <div className='flex items-center space-x-3 mb-6'>
            <Lightbulb className='w-6 h-6 text-yellow-500' />
            <h2 className='text-2xl font-bold text-gray-900'>
              Model-Specific Tips
            </h2>
          </div>
          <div className='space-y-4'>
            {modelSpecificTips.map((tip: string, index: number) => (
              <div
                key={index}
                className='flex items-start space-x-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200'
              >
                <div className='w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0'></div>
                <p className='text-yellow-800'>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Parameters Reference */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <BookOpen className='w-6 h-6 text-teal-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Parameters Reference
          </h2>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-4'>
              Required Parameters
            </h3>
            <div className='space-y-3'>
              {parameters.required.map((param: any, index: number) => (
                <div
                  key={index}
                  className='p-4 bg-red-50 border border-red-200 rounded-lg'
                >
                  <div className='flex items-center space-x-2 mb-2'>
                    <code className='bg-red-100 px-2 py-1 rounded text-sm font-mono'>
                      {param.name}
                    </code>
                    <span className='text-red-600 text-sm font-medium'>
                      Required
                    </span>
                    <span className='text-red-500 text-xs font-mono'>
                      ({param.type})
                    </span>
                  </div>
                  <p className='text-red-800 text-sm mb-2'>
                    {param.description}
                  </p>
                  <code className='text-xs text-red-600 bg-red-100 px-2 py-1 rounded'>
                    {param.example}
                  </code>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-4'>
              Optional Parameters
            </h3>
            <div className='space-y-3'>
              {parameters.optional.map((param: any, index: number) => (
                <div
                  key={index}
                  className='p-4 bg-blue-50 border border-blue-200 rounded-lg'
                >
                  <div className='flex items-center space-x-2 mb-2'>
                    <code className='bg-blue-100 px-2 py-1 rounded text-sm font-mono'>
                      {param.name}
                    </code>
                    <span className='text-blue-600 text-sm font-medium'>
                      Optional
                    </span>
                    <span className='text-blue-500 text-xs font-mono'>
                      ({param.type})
                    </span>
                  </div>
                  <p className='text-blue-800 text-sm mb-1'>
                    {param.description}
                  </p>
                  <div className='flex items-center space-x-4 text-xs'>
                    <span className='text-blue-600'>
                      Default:{' '}
                      <code className='bg-blue-100 px-1 rounded'>
                        {param.default}
                      </code>
                    </span>
                    <span className='text-blue-600'>
                      Example:{' '}
                      <code className='bg-blue-100 px-1 rounded'>
                        {param.example}
                      </code>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Authentication & Security */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Shield className='w-6 h-6 text-red-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Authentication & Security
          </h2>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='space-y-4'>
            <div className='p-4 bg-yellow-50 border border-yellow-200 rounded-lg'>
              <div className='flex items-center space-x-2 mb-2'>
                <Key className='w-5 h-5 text-yellow-600' />
                <h3 className='font-semibold text-yellow-900'>
                  API Token Authentication
                </h3>
              </div>
              <p className='text-yellow-800 text-sm'>
                All requests require a valid API token in the Authorization
                header:
              </p>
              <code className='block mt-2 p-2 bg-yellow-100 rounded text-xs'>
                Authorization: Token your-api-token-here
              </code>
            </div>
          </div>

          <div className='space-y-4'>
            <div className='p-4 bg-green-50 border border-green-200 rounded-lg'>
              <div className='flex items-center space-x-2 mb-2'>
                <Clock className='w-5 h-5 text-green-600' />
                <h3 className='font-semibold text-green-900'>Queue System</h3>
              </div>
              <p className='text-green-800 text-sm'>
                Requests are processed in a queue for optimal resource
                management. You&apos;ll receive a job ID for tracking.
              </p>
            </div>
          </div>
        </div>

        <div className='mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg'>
          <h3 className='font-semibold text-gray-900 mb-2'>
            Security Best Practices
          </h3>
          <ul className='text-gray-700 text-sm space-y-1'>
            <li>• Keep your API tokens secure and never share them publicly</li>
            <li>• API tokens are shown only once when created</li>
            <li>
              • Use environment variables to store API tokens in production
            </li>
            <li>• Monitor your API token usage and revoke unused tokens</li>
            <li>
              • Use Django's built-in token authentication for secure access
            </li>
          </ul>
        </div>
      </div>

      {/* Response Examples */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-200 p-8'>
        <div className='flex items-center space-x-3 mb-6'>
          <Users className='w-6 h-6 text-green-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Response Examples
          </h2>
        </div>

        <div className='space-y-6'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              Successful Generation (Queue)
            </h3>
            <CodeBlock
              code={`{
  "task_id": "uuid-here",
  "status": "queued",
  "message": "Image generation task added to queue",
  "estimated_wait_time": "2-5 minutes",
  "queue_position": 3,
  "created_at": "2024-01-01T00:00:00Z"
}`}
              language='json'
              id='response-queued'
            />
          </div>

          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              Successful Generation (Direct)
            </h3>
            <CodeBlock
              code={`{
  "task": {
    "id": "uuid-here",
    "user": "user-id",
    "prompt": "beautiful landscape",
    "model_name": "${model.name}",
    "image_path": "/media/generated/image.png",
    "width": 512,
    "height": 512,
    "status": "completed",
    "created_at": "2024-01-01T00:00:00Z",
    "completed_at": "2024-01-01T00:02:30Z"
  },
  "message": "Image generated successfully",
  "stats": {
    "generation_time": "2.5s",
    "memory_usage": "581MB"
  }
}`}
              language='json'
              id='response-success'
            />
          </div>

          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              Error Response
            </h3>
            <CodeBlock
              code={`{
  "error": "Model 'InvalidModel' not found. Available models: DreamAni, DreamFur, DreamWeb",
  "detail": "The specified model does not exist or is not active.",
  "available_models": ["DreamAni", "DreamFur", "DreamWeb"]
}`}
              language='json'
              id='response-error'
            />
          </div>
        </div>
      </div>
    </div>
  );
}
