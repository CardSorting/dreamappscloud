import Link from 'next/link';
import { notFound } from 'next/navigation';

interface Model {
  id: string;
  name: string;
  slug: string;
  creator: string;
  category: string | null;
  modelType: string;
  baseModel: string;
  rating: number;
  ratingCount: number;
  tags: string[];
  trainedWords: string[];
  djangoModel?: {
    architecture?: {
      display_name: string;
    };
    memoryUsageMb?: number;
    loadingTimeSeconds?: number;
    recommendedResolutions?: Array<{
      width: number;
      height: number;
      label: string;
    }>;
    recommendedCfg?: { min: number; max: number; default: number };
    recommendedSteps?: { min: number; max: number; default: number };
    recommendedSamplers?: string[];
    defaultPrompts?: string[];
  };
}

// Fetch model data directly from Django backend (server-side)
async function getModel(slug: string) {
  try {
    console.log('🔍 Fetching model with slug:', slug);

    // Direct fetch from Django API
    const response = await fetch(
      `${process.env.DJANGO_API_URL ?? 'http://localhost:8000'}/api/v1/models/`,
      {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      }
    );

    if (!response.ok) {
      console.error('❌ Failed to fetch models from Django:', response.status);
      return null;
    }

    const data = await response.json();
    console.log('📦 Django response received:', {
      dataType: typeof data,
      isArray: Array.isArray(data),
      hasResults: !!data.results,
    });

    let models: Model[] = [];

    if (Array.isArray(data)) {
      // Direct array response
      models = data;
      console.log(
        '📋 Using direct array response, models count:',
        models.length
      );
    } else if (data.results && Array.isArray(data.results)) {
      // Paginated response
      models = data.results;
      console.log('📄 Using paginated response, models count:', models.length);
    } else {
      console.error('❌ Unexpected Django response format:', data);
      return null;
    }

    // Find the specific model by slug
    const model = models.find((m: Model) => m.slug === slug);
    console.log('🎯 Model search result:', {
      found: !!model,
      modelSlug: slug,
      availableSlugs: models.map(m => m.slug).slice(0, 3),
    });

    if (model) {
      // Improve creator display
      model.creator =
        model.creator === 'Unknown' || !model.creator
          ? 'DreamFast Community'
          : model.creator;
      console.log('✅ Model found and processed:', {
        name: model.name,
        creator: model.creator,
      });
    }
    return model ?? null;
  } catch (error) {
    console.error('❌ Error fetching model:', error);
    return null;
  }
}

interface ModelDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ModelDetailPage({
  params,
}: ModelDetailPageProps) {
  try {
    const { id: slug } = await params;
    console.log('🎬 ModelDetailPage rendering for slug:', slug);
    const model = await getModel(slug);

    if (!model) {
      console.log('❌ Model not found, calling notFound()');
      notFound();
    }

    console.log('✅ Model found, rendering page for:', model.name);

    const formatFileSize = (sizeGB: number) => {
      if (sizeGB >= 1) {
        return `${sizeGB.toFixed(1)} GB`;
      }
      return `${(sizeGB * 1024).toFixed(0)} MB`;
    };

    return (
      <div className='min-h-screen bg-gradient-to-br from-gray-50 to-white'>
        {/* Header Section */}
        <div className='bg-white border-b border-gray-200'>
          <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6'>
            {/* Breadcrumb */}
            <nav className='flex items-center space-x-2 text-sm mb-4'>
              <Link
                href='/'
                className='text-gray-500 hover:text-gray-700 transition-colors'
              >
                Home
              </Link>
              <span className='text-gray-400'>/</span>
              <Link
                href='/ai-models'
                className='text-gray-500 hover:text-gray-700 transition-colors'
              >
                AI Models
              </Link>
              <span className='text-gray-400'>/</span>
              <span className='text-gray-900 font-medium'>{model.name}</span>
            </nav>

            {/* Model Header */}
            <div className='flex items-start space-x-6'>
              {/* Model Icon */}
              <div className='w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg'>
                <span className='text-3xl text-white'>🤖</span>
              </div>

              {/* Model Info */}
              <div className='flex-1 min-w-0'>
                <h1 className='text-3xl font-bold text-gray-900 mb-2 truncate'>
                  {model.name}
                </h1>
                <p className='text-lg text-gray-600 mb-4'>by {model.creator}</p>

                {/* Category */}
                <div className='flex items-center space-x-4 mb-4'>
                  <span className='text-gray-500'>{model.category}</span>
                </div>

                {/* Action Buttons */}
                <div className='flex items-center space-x-3'>
                  <Link
                    href={`/?model=${model.slug}`}
                    className='px-6 py-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-200 hover:shadow-lg'
                  >
                    Use This Model
                  </Link>
                  <button className='p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200'>
                    <span className='text-lg'>🔗</span>
                  </button>
                  <button className='p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all duration-200'>
                    <span className='text-lg'>❤️</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className='max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
            {/* Left Column - Model Details */}
            <div className='lg:col-span-2 space-y-6'>
              {/* Model Information */}
              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                <h2 className='text-xl font-bold text-gray-900 mb-4'>
                  Model Information
                </h2>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                      <span className='text-blue-600 text-lg'>🖥️</span>
                    </div>
                    <div>
                      <p className='text-sm text-gray-500'>Architecture</p>
                      <p className='font-semibold text-gray-900'>
                        {model.djangoModel?.architecture?.display_name ??
                          model.baseModel}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center space-x-3'>
                    <div className='w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center'>
                      <span className='text-green-600 text-lg'>💾</span>
                    </div>
                    <div>
                      <p className='text-sm text-gray-500'>File Size</p>
                      <p className='font-semibold text-gray-900'>
                        {formatFileSize(
                          model.djangoModel?.memoryUsageMb
                            ? model.djangoModel.memoryUsageMb / 1024
                            : 2.1
                        )}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center space-x-3'>
                    <div className='w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center'>
                      <span className='text-orange-600 text-lg'>🏷️</span>
                    </div>
                    <div>
                      <p className='text-sm text-gray-500'>Model Type</p>
                      <p className='font-semibold text-gray-900'>
                        {model.modelType}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tags */}
              {model.tags && model.tags.length > 0 && (
                <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                  <h2 className='text-xl font-bold text-gray-900 mb-4'>Tags</h2>
                  <div className='flex flex-wrap gap-2'>
                    {model.tags.map((tag, index) => (
                      <Link
                        key={index}
                        href={`/ai-models?search=${encodeURIComponent(tag)}`}
                        className='px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors'
                      >
                        {tag.charAt(0).toUpperCase() + tag.slice(1)}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Trained Words */}
              {model.trainedWords && model.trainedWords.length > 0 && (
                <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                  <h2 className='text-xl font-bold text-gray-900 mb-4'>
                    Trigger Words
                  </h2>
                  <p className='text-gray-600 mb-4 text-sm'>
                    Use these trigger words in your prompts to get the best
                    results from this model.
                  </p>
                  <div className='flex flex-wrap gap-2'>
                    {model.trainedWords.map((word, index) => (
                      <span
                        key={index}
                        className='px-3 py-2 bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 border border-purple-200 rounded-lg text-sm font-medium cursor-pointer hover:from-purple-100 hover:to-blue-100 transition-all duration-200'
                        title={`Click to copy: ${word}`}
                        role='button'
                        tabIndex={0}
                        onClick={() => {
                          navigator.clipboard.writeText(word);
                          // You could add a toast notification here
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigator.clipboard.writeText(word);
                          }
                        }}
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                  <p className='text-xs text-gray-500 mt-3'>
                    💡 Click on any trigger word to copy it to your clipboard
                  </p>
                </div>
              )}

              {/* Default Prompts */}
              {model.djangoModel?.defaultPrompts &&
                model.djangoModel.defaultPrompts.length > 0 && (
                  <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                    <h2 className='text-xl font-bold text-gray-900 mb-4'>
                      Example Prompts
                    </h2>
                    <p className='text-gray-600 text-sm mb-4'>
                      Suggested prompts to get started with this model
                    </p>
                    <div className='space-y-3'>
                      {model.djangoModel.defaultPrompts
                        .slice(0, 3)
                        .map((prompt, index) => (
                          <div
                            key={index}
                            className='p-4 bg-purple-50 rounded-lg border border-purple-200'
                          >
                            <div className='flex items-start space-x-3'>
                              <div className='w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5'>
                                <span className='text-white text-xs font-bold'>
                                  {index + 1}
                                </span>
                              </div>
                              <p className='text-gray-800 text-sm leading-relaxed'>
                                {prompt}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
            </div>

            {/* Right Column - Quick Info */}
            <div className='space-y-6'>
              {/* Quick Stats */}
              <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                <h3 className='text-lg font-bold text-gray-900 mb-4'>
                  Quick Stats
                </h3>
                <div className='space-y-4'>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Category</span>
                    <span className='font-semibold text-gray-900'>
                      {model.category}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Type</span>
                    <span className='font-semibold text-gray-900'>
                      {model.modelType}
                    </span>
                  </div>
                  <div className='flex justify-between items-center'>
                    <span className='text-gray-600'>Creator</span>
                    <span className='font-semibold text-gray-900'>
                      {model.creator}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recommended Settings */}
              {model.djangoModel?.recommendedResolutions && (
                <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                  <h3 className='text-lg font-bold text-gray-900 mb-4'>
                    Recommended Settings
                  </h3>
                  <div className='space-y-4'>
                    <div>
                      <h4 className='font-medium text-gray-900 mb-2'>
                        Resolutions
                      </h4>
                      <div className='flex flex-wrap gap-2'>
                        {model.djangoModel.recommendedResolutions
                          .slice(0, 4)
                          .map((res, index) => (
                            <span
                              key={index}
                              className='px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm'
                            >
                              {res.width}×{res.height}
                            </span>
                          ))}
                      </div>
                    </div>
                    {model.djangoModel?.recommendedCfg && (
                      <div>
                        <h4 className='font-medium text-gray-900 mb-2'>
                          CFG Scale
                        </h4>
                        <p className='text-sm text-gray-600'>
                          {model.djangoModel.recommendedCfg.min} -{' '}
                          {model.djangoModel.recommendedCfg.max}
                          <span className='text-gray-400 ml-1'>
                            (default: {model.djangoModel.recommendedCfg.default}
                            )
                          </span>
                        </p>
                      </div>
                    )}
                    {model.djangoModel?.recommendedSteps && (
                      <div>
                        <h4 className='font-medium text-gray-900 mb-2'>
                          Steps
                        </h4>
                        <p className='text-sm text-gray-600'>
                          {model.djangoModel.recommendedSteps.min} -{' '}
                          {model.djangoModel.recommendedSteps.max}
                          <span className='text-gray-400 ml-1'>
                            (default:{' '}
                            {model.djangoModel.recommendedSteps.default})
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('❌ Error in ModelDetailPage:', error);
    notFound();
  }
}
