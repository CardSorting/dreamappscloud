import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Code, Copy, Check, Zap, Settings, BookOpen, ExternalLink } from 'lucide-react'
import { getApp } from '@/lib/api'
import { generateApiDocumentation, generateApiDocMeta } from '@/lib/apiDocsGenerator'
import ApiDocumentation from '../../../../components/ApiDocumentation'

interface ApiDocsPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ApiDocsPage({ params }: ApiDocsPageProps) {
  try {
    const { id } = await params
    const { app } = await getApp(id)
    
    // Generate API documentation content
    const apiDocContent = generateApiDocumentation(app)
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
        {/* Breadcrumb Navigation */}
        <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              {/* Breadcrumb */}
              <nav className="flex items-center space-x-2 text-sm">
                <Link 
                  href="/" 
                  className="text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
                >
                  Home
                </Link>
                <span className="text-gray-400">/</span>
                <Link 
                  href={`/categories/${app.category.toLowerCase().replace(/\s+/g, '-')}`}
                  className="text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
                >
                  {app.category}
                </Link>
                <span className="text-gray-400">/</span>
                <Link 
                  href={`/ai-models/${app.id}`}
                  className="text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium"
                >
                  {app.name}
                </Link>
                <span className="text-gray-400">/</span>
                <span className="text-gray-900 font-semibold">API Documentation</span>
              </nav>
              
              {/* Back Button */}
              <Link 
                href={`/ai-models/${app.id}`} 
                className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-all duration-200 text-sm font-medium group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200" />
                <span>Back to Model</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Page Header */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6">
              <Code className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              API Documentation
            </h1>
            <h2 className="text-2xl font-semibold text-blue-600 mb-4">
              {app.name}
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Complete API reference and code examples for generating images with the <strong>{app.name}</strong> model.
            </p>
          </div>

          {/* API Documentation Component */}
          <ApiDocumentation content={apiDocContent} />
        </div>
      </div>
    )
  } catch (error) {
    notFound()
  }
}

export async function generateMetadata({ params }: ApiDocsPageProps) {
  try {
    const { id } = await params
    const { app } = await getApp(id)
    
    // Generate SEO-optimized meta information
    const meta = generateApiDocMeta(app)
    
    return meta
  } catch (error) {
    return {
      title: 'API Documentation | DreamApps Cloud',
      description: 'Complete API reference for AI model image generation.',
    }
  }
}
