import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Code,
  Copy,
  Check,
  Zap,
  Settings,
  BookOpen,
  ExternalLink,
} from 'lucide-react';
import {
  generateApiDocumentation,
  generateApiDocMeta,
} from '@/lib/apiDocsGenerator';
import ApiDocumentation from '../../../../components/ApiDocumentation';

// Fetch model data from Django backend
async function getModel(id: string) {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/v1/models/`,
      {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch models');
    }

    const data = await response.json();
    const model = data.models?.find((m: any) => m.id === id);

    if (!model) {
      return null;
    }

    return model;
  } catch (error) {
    console.error('Error fetching model:', error);
    return null;
  }
}

interface ApiDocsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ApiDocsPage({ params }: ApiDocsPageProps) {
  try {
    const { id } = await params;
    const model = await getModel(id);

    if (!model) {
      notFound();
    }

    // Generate API documentation content
    const apiDocContent = generateApiDocumentation(model);

    return (
      <div className='min-h-screen bg-gradient-to-br from-gray-50 to-white'>
        {/* Breadcrumb Navigation */}
        <div className='bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10'>
          <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
            <div className='flex items-center justify-between'>
              {/* Breadcrumb */}
              <nav className='flex items-center space-x-2 text-sm'>
                <Link
                  href='/'
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  Home
                </Link>
                <span className='text-gray-400'>/</span>
                <Link
                  href='/ai-models'
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  AI Models
                </Link>
                <span className='text-gray-400'>/</span>
                <Link
                  href={`/ai-models/${model.id}`}
                  className='text-gray-600 hover:text-gray-900 transition-colors duration-200 font-medium'
                >
                  {model.name}
                </Link>
                <span className='text-gray-400'>/</span>
                <span className='text-gray-900 font-semibold'>
                  API Documentation
                </span>
              </nav>

              {/* Back Button */}
              <Link
                href={`/ai-models/${model.id}`}
                className='inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-all duration-200 text-sm font-medium group'
              >
                <ArrowLeft className='w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200' />
                <span>Back to Model</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Page Header */}
        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='text-center mb-12'>
            <div className='inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6'>
              <Code className='w-8 h-8 text-white' />
            </div>
            <h1 className='text-4xl font-bold text-gray-900 mb-4'>
              API Documentation
            </h1>
            <h2 className='text-2xl font-semibold text-blue-600 mb-4'>
              {model.name}
            </h2>
            <p className='text-lg text-gray-600 max-w-3xl mx-auto'>
              Complete API reference and code examples for generating images
              with the <strong>{model.name}</strong> model.
            </p>
          </div>

          {/* API Documentation Component */}
          <ApiDocumentation content={apiDocContent} />
        </div>
      </div>
    );
  } catch (error) {
    notFound();
  }
}

export async function generateMetadata({ params }: ApiDocsPageProps) {
  try {
    const { id } = await params;
    const model = await getModel(id);

    if (!model) {
      return {
        title: 'API Documentation | DreamFast',
        description: 'Complete API reference for AI model image generation.',
      };
    }

    // Generate SEO-optimized meta information
    const meta = generateApiDocMeta(model);

    return meta;
  } catch (error) {
    return {
      title: 'API Documentation | DreamFast',
      description: 'Complete API reference for AI model image generation.',
    };
  }
}
