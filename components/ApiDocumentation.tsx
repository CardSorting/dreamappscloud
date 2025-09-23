'use client';

import { ApiDocContent } from '@/lib/apiDocsGenerator';
import { useSession } from '@/lib/useSession';
import {
  AlertCircle,
  BookOpen,
  Check,
  Code,
  Copy,
  FileText,
  Lightbulb,
  LogIn,
  Plus,
  Shield,
  Terminal,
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

  const { model, examples, parameters, features, tips } = content;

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
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create API key');
      }

      setGeneratedApiKey(data.key);
      setApiKeySuccess(true);
      setShowApiKeyForm(false);
      setApiKeyName('');
    } catch (error) {
      setApiKeyError(
        error instanceof Error ? error.message : 'Failed to create API key'
      );
    } finally {
      setIsCreatingApiKey(false);
    }
  };

  const CodeBlock = ({
    code,
    language,
    id,
    title,
  }: {
    code: string;
    language: string;
    id: string;
    title?: string;
  }) => (
    <div className='relative'>
      {title && (
        <div className='flex items-center justify-between mb-3'>
          <h4 className='text-sm font-medium text-gray-700'>{title}</h4>
        </div>
      )}
      <pre className='bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm border'>
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <button
        onClick={() => copyToClipboard(code, id)}
        className='absolute top-3 right-3 p-2 text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors'
      >
        {copiedCode === id ? (
          <Check className='w-4 h-4' />
        ) : (
          <Copy className='w-4 h-4' />
        )}
      </button>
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

  const getLanguageSpecificExample = () => {
    switch (activeLanguage) {
      case 'javascript':
        return examples.javascript;
      case 'python':
        return examples.python;
      case 'curl':
        return examples.curl;
      default:
        return examples.javascript;
    }
  };

  return (
    <div className='max-w-4xl mx-auto space-y-8'>
      {/* Header */}
      <div className='text-center space-y-4'>
        <h1 className='text-4xl font-bold text-gray-900'>{model.name}</h1>
        <p className='text-xl text-gray-600 max-w-2xl mx-auto'>
          {model.description}
        </p>
        <div className='flex items-center justify-center space-x-6 text-sm text-gray-500'>
          <span>
            Model ID:{' '}
            <code className='bg-gray-100 px-2 py-1 rounded'>{model.id}</code>
          </span>
          <span>Category: {model.category}</span>
          <span>Architecture: {model.architecture}</span>
        </div>
      </div>

      {/* Quick Start */}
      <div className='bg-white rounded-lg border border-gray-200 p-6'>
        <div className='flex items-center space-x-3 mb-6'>
          <Zap className='w-6 h-6 text-green-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Quick Start</h2>
        </div>

        <div className='space-y-6'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              1. Get your API key
            </h3>
            <p className='text-gray-600 mb-4'>
              You'll need an API key to make requests to the DreamFast API.
            </p>
            {!session ? (
              <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                <div className='flex items-center space-x-2 mb-2'>
                  <AlertCircle className='w-5 h-5 text-yellow-600' />
                  <span className='font-medium text-yellow-800'>
                    Authentication Required
                  </span>
                </div>
                <p className='text-yellow-700 mb-3'>
                  You need to sign in to generate API keys.
                </p>
                <Link
                  href='/auth/signin'
                  className='inline-flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm font-medium'
                >
                  <LogIn className='w-4 h-4' />
                  <span>Sign In</span>
                </Link>
              </div>
            ) : (
              <div className='space-y-3'>
                {!showApiKeyForm && !generatedApiKey && (
                  <button
                    onClick={() => setShowApiKeyForm(true)}
                    className='inline-flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium'
                  >
                    <Plus className='w-4 h-4' />
                    <span>Generate API Key</span>
                  </button>
                )}

                {showApiKeyForm && (
                  <div className='bg-gray-50 rounded-lg p-4 border'>
                    <h4 className='font-medium text-gray-900 mb-3'>
                      Create API Key
                    </h4>
                    <div className='space-y-3'>
                      <input
                        type='text'
                        value={apiKeyName}
                        onChange={e => setApiKeyName(e.target.value)}
                        placeholder='My API Key'
                        className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm'
                      />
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
                          className='inline-flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium'
                        >
                          {isCreatingApiKey ? (
                            <>
                              <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
                              <span>Creating...</span>
                            </>
                          ) : (
                            <>
                              <Plus className='w-4 h-4' />
                              <span>Create Key</span>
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

                {apiKeySuccess && generatedApiKey && (
                  <div className='bg-green-50 border border-green-200 rounded-lg p-4'>
                    <div className='flex items-start justify-between'>
                      <div className='flex-1'>
                        <div className='flex items-center space-x-2 mb-2'>
                          <Check className='w-5 h-5 text-green-600' />
                          <h4 className='font-semibold text-green-900'>
                            API Key Created!
                          </h4>
                        </div>
                        <p className='text-green-800 text-sm mb-3'>
                          Your API key has been created. Copy it now - it won't
                          be shown again.
                        </p>
                        <div className='flex items-center space-x-2'>
                          <code className='bg-green-100 px-3 py-2 rounded text-sm font-mono text-green-800 flex-1'>
                            {generatedApiKey}
                          </code>
                          <button
                            onClick={() =>
                              copyToClipboard(
                                generatedApiKey,
                                'generated-api-key'
                              )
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
              </div>
            )}
          </div>

          <div>
            <h3 className='text-lg font-semibold text-gray-900 mb-3'>
              2. Make your first request
            </h3>
            <p className='text-gray-600 mb-4'>
              Use the {model.name} model to generate images with a simple API
              call.
            </p>
            <LanguageSelector />
            <CodeBlock
              code={getLanguageSpecificExample()}
              language={activeLanguage === 'curl' ? 'bash' : activeLanguage}
              id='quick-start-example'
              title={`${activeLanguage.charAt(0).toUpperCase() + activeLanguage.slice(1)} Example`}
            />
          </div>
        </div>
      </div>

      {/* API Reference */}
      <div className='bg-white rounded-lg border border-gray-200 p-6'>
        <div className='flex items-center space-x-3 mb-6'>
          <BookOpen className='w-6 h-6 text-blue-500' />
          <h2 className='text-2xl font-bold text-gray-900'>API Reference</h2>
        </div>

        <div className='space-y-8'>
          {/* Create Image */}
          <div>
            <div className='flex items-center space-x-3 mb-4'>
              <span className='px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full'>
                POST
              </span>
              <code className='text-lg font-mono'>/v1/images/generations</code>
            </div>
            <p className='text-gray-600 mb-4'>
              Creates an image given a prompt.
            </p>

            <div className='space-y-4'>
              <div>
                <h4 className='font-semibold text-gray-900 mb-2'>Parameters</h4>
                <div className='space-y-3'>
                  {parameters.required.map((param: any, index: number) => (
                    <div key={index} className='border-l-4 border-red-500 pl-4'>
                      <div className='flex items-center space-x-2 mb-1'>
                        <code className='bg-red-100 px-2 py-1 rounded text-sm font-mono'>
                          {param.name}
                        </code>
                        <span className='text-red-600 text-sm font-medium'>
                          required
                        </span>
                        <span className='text-gray-500 text-sm'>
                          ({param.type})
                        </span>
                      </div>
                      <p className='text-gray-700 text-sm mb-1'>
                        {param.description}
                      </p>
                      <code className='text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded'>
                        {param.example}
                      </code>
                    </div>
                  ))}

                  {parameters.optional.map((param: any, index: number) => (
                    <div
                      key={index}
                      className='border-l-4 border-blue-500 pl-4'
                    >
                      <div className='flex items-center space-x-2 mb-1'>
                        <code className='bg-blue-100 px-2 py-1 rounded text-sm font-mono'>
                          {param.name}
                        </code>
                        <span className='text-blue-600 text-sm font-medium'>
                          optional
                        </span>
                        <span className='text-gray-500 text-sm'>
                          ({param.type})
                        </span>
                      </div>
                      <p className='text-gray-700 text-sm mb-1'>
                        {param.description}
                      </p>
                      <div className='flex items-center space-x-4 text-xs'>
                        <span className='text-gray-600'>
                          Default:{' '}
                          <code className='bg-gray-100 px-1 rounded'>
                            {param.default}
                          </code>
                        </span>
                        <span className='text-gray-600'>
                          Example:{' '}
                          <code className='bg-gray-100 px-1 rounded'>
                            {param.example}
                          </code>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className='font-semibold text-gray-900 mb-2'>
                  Example Response
                </h4>
                <CodeBlock
                  code={`{
  "object": "list",
  "data": [
    {
      "url": "https://dreamfast.com/generated/image_abc123.png",
      "revised_prompt": "A beautiful landscape with mountains and a lake, photorealistic style"
    }
  ],
  "created": 1677652288
}`}
                  language='json'
                  id='response-example'
                />
              </div>
            </div>
          </div>

          {/* List Models */}
          <div>
            <div className='flex items-center space-x-3 mb-4'>
              <span className='px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full'>
                GET
              </span>
              <code className='text-lg font-mono'>/v1/models</code>
            </div>
            <p className='text-gray-600 mb-4'>
              Lists the currently available models.
            </p>
            <CodeBlock
              code={examples.list}
              language='bash'
              id='list-models-example'
            />
          </div>
        </div>
      </div>

      {/* Authentication */}
      <div className='bg-white rounded-lg border border-gray-200 p-6'>
        <div className='flex items-center space-x-3 mb-6'>
          <Shield className='w-6 h-6 text-purple-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Authentication</h2>
        </div>

        <div className='space-y-4'>
          <p className='text-gray-600'>
            The DreamFast API uses API keys to authenticate requests. You can
            view and manage your API keys in the DreamFast dashboard.
          </p>

          <div className='bg-gray-50 rounded-lg p-4'>
            <h4 className='font-semibold text-gray-900 mb-2'>
              Using your API key
            </h4>
            <p className='text-gray-600 text-sm mb-3'>
              Include your API key in requests by adding it to the request
              header:
            </p>
            <CodeBlock
              code='Authorization: Bearer $DREAMFAST_API_KEY'
              language='bash'
              id='auth-header'
            />
          </div>

          <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
            <div className='flex items-start space-x-2'>
              <AlertCircle className='w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0' />
              <div>
                <h4 className='font-semibold text-yellow-900 mb-1'>
                  Keep your API key secure
                </h4>
                <p className='text-yellow-800 text-sm'>
                  Never expose your API key in client-side code or public
                  repositories. Use environment variables to store your API key
                  securely.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Handling */}
      <div className='bg-white rounded-lg border border-gray-200 p-6'>
        <div className='flex items-center space-x-3 mb-6'>
          <AlertCircle className='w-6 h-6 text-red-500' />
          <h2 className='text-2xl font-bold text-gray-900'>Error Handling</h2>
        </div>

        <div className='space-y-4'>
          <p className='text-gray-600'>
            The DreamFast API uses conventional HTTP response codes to indicate
            the success or failure of an API request.
          </p>

          <div className='space-y-3'>
            <div className='border-l-4 border-green-500 pl-4'>
              <div className='flex items-center space-x-2 mb-1'>
                <code className='bg-green-100 px-2 py-1 rounded text-sm font-mono'>
                  200
                </code>
                <span className='text-green-600 text-sm font-medium'>OK</span>
              </div>
              <p className='text-gray-700 text-sm'>Request succeeded</p>
            </div>

            <div className='border-l-4 border-red-500 pl-4'>
              <div className='flex items-center space-x-2 mb-1'>
                <code className='bg-red-100 px-2 py-1 rounded text-sm font-mono'>
                  400
                </code>
                <span className='text-red-600 text-sm font-medium'>
                  Bad Request
                </span>
              </div>
              <p className='text-gray-700 text-sm'>
                Invalid request parameters
              </p>
            </div>

            <div className='border-l-4 border-red-500 pl-4'>
              <div className='flex items-center space-x-2 mb-1'>
                <code className='bg-red-100 px-2 py-1 rounded text-sm font-mono'>
                  401
                </code>
                <span className='text-red-600 text-sm font-medium'>
                  Unauthorized
                </span>
              </div>
              <p className='text-gray-700 text-sm'>
                Invalid or missing API key
              </p>
            </div>
          </div>

          <div>
            <h4 className='font-semibold text-gray-900 mb-2'>
              Error Response Format
            </h4>
            <CodeBlock
              code={`{
  "error": {
    "message": "Invalid model specified",
    "type": "invalid_request_error",
    "code": "invalid_model"
  }
}`}
              language='json'
              id='error-response'
            />
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className='bg-white rounded-lg border border-gray-200 p-6'>
        <div className='flex items-center space-x-3 mb-6'>
          <Lightbulb className='w-6 h-6 text-yellow-500' />
          <h2 className='text-2xl font-bold text-gray-900'>
            Tips & Best Practices
          </h2>
        </div>

        <div className='space-y-4'>
          {tips.map((tip: string, index: number) => (
            <div
              key={index}
              className='flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200'
            >
              <div className='w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0'></div>
              <p className='text-yellow-800'>{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
