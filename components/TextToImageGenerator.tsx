'use client';

import CachedImage from '@/components/CachedImage';
import { getAllImages, parseModelImages } from '@/lib/types';
import { useSession } from '@/lib/useSession';
import {
  ChevronDown,
  Download,
  Heart,
  Image as ImageIcon,
  Loader2,
  Settings,
  Share2,
  Wand2,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Model {
  id: string;
  name: string;
  description: string;
  size_gb?: number;
  architecture?: string;
  images?: any; // Can be string (JSON), ModelImages object, or parsed ModelImages
  recommended_resolutions?: Array<{
    label: string;
    width: number;
    height: number;
  }>;
  recommended_cfg?: {
    min: number;
    max: number;
    default: number;
  };
  recommended_steps?: {
    min: number;
    max: number;
    default: number;
  };
  recommended_samplers?: string[];
}

interface GeneratedImage {
  id: string;
  prompt: string;
  negativePrompt: string;
  imageUrl: string;
  createdAt: string;
  likes: number;
  model: string;
}

const defaultModels = [
  {
    id: 'galmix',
    name: 'GalMix',
    description: 'Optimized Stable Diffusion model with fast streaming',
  },
  {
    id: 'GALDoll',
    name: 'GAL Doll',
    description: 'Specialized model for character generation',
  },
  {
    id: 'galdream',
    name: 'GAL Dream',
    description: 'Artistic style model for dreamy imagery',
  },
  {
    id: 'GALFreak',
    name: 'GAL Freak',
    description: 'Unique style model for creative generation',
  },
];

const triggerWords = ['masterpiece', 'best quality'];

const aspectRatios = [
  { label: '1:1 Square', value: '1:1', width: 512, height: 512 },
  { label: '4:3 Landscape', value: '4:3', width: 683, height: 512 },
  { label: '3:4 Portrait', value: '3:4', width: 512, height: 683 },
  { label: '16:9 Wide', value: '16:9', width: 910, height: 512 },
  { label: '9:16 Tall', value: '9:16', width: 512, height: 910 },
];

const samplingMethods = [
  'Euler a',
  'Euler',
  'DPM++ 2M',
  'DPM++ SDE',
  'DDIM',
  'LMS',
];

export default function TextToImageGenerator() {
  const { session, status } = useSession();
  const searchParams = useSearchParams();
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('galmix');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(
    aspectRatios[0]
  );
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [samplingMethod, setSamplingMethod] = useState('Euler a');
  const [samplingSteps, setSamplingSteps] = useState(20);
  const [cfgScale, setCfgScale] = useState(7);
  const [seed, setSeed] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [availableModels, setAvailableModels] =
    useState<Model[]>(defaultModels);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [currentArchitecture, setCurrentArchitecture] =
    useState<string>('sd15');
  const [availableResolutions, setAvailableResolutions] =
    useState(aspectRatios);
  const [availableSamplers, setAvailableSamplers] = useState(samplingMethods);
  const [showModelModal, setShowModelModal] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  // Handle model parameter from URL
  useEffect(() => {
    const modelParam = searchParams.get('model');
    if (modelParam) {
      setSelectedModel(modelParam);
    }
  }, [searchParams]);

  // Fetch available models from API
  useEffect(() => {
    const fetchModels = async () => {
      try {
        // Use Next.js API route to get models from Django backend
        const modelsResponse = await fetch('/api/models');
        if (modelsResponse.ok) {
          const modelsData = await modelsResponse.json();
          if (modelsData.models && modelsData.models.length > 0) {
            const models: Model[] = modelsData.models.map((model: any) => ({
              id: model.id,
              name: model.name,
              description: `${model.baseModel ?? 'SD'} - ${model.modelType ?? 'Model'}`,
              architecture:
                model.architecture?.name ||
                (model.baseModel?.toLowerCase().includes('sdxl')
                  ? 'sdxl'
                  : 'sd15'),
              images: model.images, // This will be the parsed ModelImages object
              // Use Django model data if available, otherwise fallback to defaults
              recommended_resolutions: model.recommended_resolutions || [
                { label: '1:1 Square', width: 512, height: 512 },
                { label: '4:3 Landscape', width: 683, height: 512 },
                { label: '3:4 Portrait', width: 512, height: 683 },
              ],
              recommended_cfg: model.recommended_cfg || {
                min: 1,
                max: 20,
                default: 7,
              },
              recommended_steps: model.recommended_steps || {
                min: 1,
                max: 50,
                default: 20,
              },
              recommended_samplers: model.recommended_samplers || [
                'Euler a',
                'Euler',
                'DPM++ 2M',
                'DPM++ SDE',
                'DDIM',
                'LMS',
              ],
            }));
            setAvailableModels(models);
            // Set first model as selected if current selection doesn&apos;t exist
            if (!models.find(m => m.id === selectedModel)) {
              const modelParam = searchParams.get('model');
              const initialModel =
                modelParam && models.find(m => m.id === modelParam)
                  ? modelParam
                  : (models[0]?.id ?? 'galmix');
              setSelectedModel(initialModel);
            }
            return;
          }
        }

        // Fallback to default models if API fails
        console.warn('Failed to fetch models from API, using default models');
        setAvailableModels(defaultModels);
      } catch (error) {
        console.error('Failed to fetch available models:', error);
        // Keep default models on error
        setAvailableModels(defaultModels);
      } finally {
        setIsLoadingModels(false);
      }
    };

    fetchModels();
  }, [selectedModel, searchParams]);

  // Update settings when model changes
  useEffect(() => {
    const selectedModelData = availableModels.find(m => m.id === selectedModel);
    if (selectedModelData) {
      setCurrentArchitecture(selectedModelData.architecture ?? 'sd15');

      // Update available resolutions
      if (selectedModelData.recommended_resolutions) {
        const resolutionsWithValue =
          selectedModelData.recommended_resolutions.map(r => ({
            ...r,
            value: r.label.toLowerCase().replace(/\s+/g, '-'),
          }));
        setAvailableResolutions(resolutionsWithValue);
        // Set first resolution as default if current selection is not available
        const currentResExists = resolutionsWithValue.find(
          r => r.width === width && r.height === height
        );
        if (!currentResExists) {
          const firstRes = resolutionsWithValue[0];
          if (firstRes) {
            setWidth(firstRes.width);
            setHeight(firstRes.height);
            setSelectedAspectRatio(firstRes);
          }
        }
      } else {
        setAvailableResolutions(aspectRatios);
      }

      // Update available samplers
      if (selectedModelData.recommended_samplers) {
        setAvailableSamplers(selectedModelData.recommended_samplers);
        // Update current sampler if not available
        if (!selectedModelData.recommended_samplers.includes(samplingMethod)) {
          setSamplingMethod(
            selectedModelData.recommended_samplers[0] ?? 'Euler a'
          );
        }
      } else {
        setAvailableSamplers(samplingMethods);
      }

      // Update CFG scale to recommended default
      if (selectedModelData.recommended_cfg) {
        setCfgScale(selectedModelData.recommended_cfg.default);
      }

      // Update sampling steps to recommended default
      if (selectedModelData.recommended_steps) {
        setSamplingSteps(selectedModelData.recommended_steps.default);
      }
    }
  }, [selectedModel, availableModels, width, height, samplingMethod]);

  const addTriggerWords = () => {
    const wordsToAdd = triggerWords.join(', ');
    if (prompt.trim()) {
      setPrompt(`${wordsToAdd}, ${prompt}`);
    } else {
      setPrompt(wordsToAdd);
    }
  };

  const handleAspectRatioChange = (ratio: (typeof availableResolutions)[0]) => {
    setSelectedAspectRatio(ratio);
    setWidth(ratio.width);
    setHeight(ratio.height);
  };

  const renderGenerateButton = () => {
    // Debug session state
    console.warn('Session Debug:', { status, session, hasSession: !!session });

    if (status === 'loading') {
      return (
        <div className='w-full py-4 px-6 rounded-lg bg-gray-100 flex items-center justify-center space-x-2 mb-8'>
          <Loader2 className='w-5 h-5 animate-spin text-gray-500' />
          <span className='text-gray-500'>Loading...</span>
        </div>
      );
    }

    if (!session) {
      return (
        <div className='w-full py-4 px-6 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white mb-8'>
          <div className='text-center'>
            <p className='font-medium mb-2'>
              Sign in required to generate images
            </p>
            <p className='text-sm opacity-90 mb-3'>
              Create an account or sign in to start generating AI art
            </p>
            <p className='text-xs opacity-75 mb-2'>Status: {status}</p>
            <Link
              href='/auth/signin'
              className='inline-block bg-white text-amber-600 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors'
            >
              Sign In
            </Link>
          </div>
        </div>
      );
    }

    return (
      <button
        onClick={handleGenerate}
        disabled={!prompt.trim() || isGenerating}
        className={`w-full py-4 px-6 rounded-lg font-medium text-white transition-all flex items-center justify-center space-x-2 mb-8 ${
          !prompt.trim() || isGenerating
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
        }`}
      >
        {isGenerating ? (
          <>
            <Loader2 className='w-5 h-5 animate-spin' />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Wand2 className='w-5 h-5' />
            <span>Generate</span>
          </>
        )}
      </button>
    );
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      return;
    }

    if (!session) {
      // This should not happen due to UI state, but add as safety check
      console.warn('Attempted to generate image without authentication');
      return;
    }

    setIsGenerating(true);

    try {
      // Generate image using Next.js API route (which proxies to Django backend)
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include Django session cookies for authentication
        body: JSON.stringify({
          prompt,
          negativePrompt,
          model: selectedModel, // Pass the model ID directly for hot switching
          width,
          height,
          samplingMethod,
          samplingSteps,
          cfgScale,
          seed: seed ?? undefined,
          isPublic: true,
          useQueue: true, // Use the queue system
          priority: 2, // Normal priority
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to generate image';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error ?? errorData.message ?? errorMessage;
        } catch {
          // If we can't parse the error response, use the status text
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (data.jobId) {
        // Job was queued, start polling for completion
        console.log(`Job ${data.jobId} queued, polling for completion...`);
        pollJobStatus(data.jobId);
      } else if (data.image) {
        // Direct generation (fallback)
        const savedImage = data.image;
        const newImage = {
          id: savedImage.id,
          prompt: savedImage.prompt,
          negativePrompt: savedImage.negativePrompt,
          imageUrl: savedImage.imagePath,
          createdAt: 'Just now',
          likes: savedImage.likes ?? 0,
          model: savedImage.model,
        };
        setGeneratedImages([newImage, ...generatedImages]);
        setIsGenerating(false);
      }
    } catch (error) {
      console.error('Error generating image:', error);
      // Fallback to mock image if API fails
      const newImage = {
        id: Date.now().toString(),
        prompt,
        negativePrompt,
        imageUrl: `https://images.unsplash.com/photo-${Math.floor(Math.random() * 1000000)}?w=${width}&h=${height}&fit=crop&crop=center`,
        createdAt: 'Just now',
        likes: 0,
        model:
          availableModels.find(m => m.id === selectedModel)?.name ??
          selectedModel,
      };
      setGeneratedImages([newImage, ...generatedImages]);
      setIsGenerating(false);
    }
  };

  const pollJobStatus = async (jobId: string) => {
    try {
      const response = await fetch(`/api/jobs/${jobId}`);
      if (!response.ok) {
        throw new Error('Failed to check job status');
      }

      const job = await response.json();

      if (job.status === 'completed' && job.result?.success) {
        // Job completed successfully
        const newImage = {
          id: job.jobId,
          prompt: job.params.prompt,
          negativePrompt: job.params.negativePrompt,
          imageUrl: job.result.imagePath,
          createdAt: 'Just now',
          likes: 0,
          model: job.params.model,
        };
        setGeneratedImages([newImage, ...generatedImages]);
        setIsGenerating(false);
        console.log(`Job ${jobId} completed successfully`);
      } else if (job.status === 'failed') {
        // Job failed
        console.error(`Job ${jobId} failed:`, job.result?.error);
        setIsGenerating(false);
        // Could show an error message to user here
      } else if (job.status === 'cancelled') {
        // Job was cancelled
        console.log(`Job ${jobId} was cancelled`);
        setIsGenerating(false);
      } else {
        // Job still processing, continue polling
        setTimeout(() => pollJobStatus(jobId), 2000); // Poll every 2 seconds
      }
    } catch (error) {
      console.error('Error polling job status:', error);
      setIsGenerating(false);
    }
  };

  const handleLike = (imageId: string) => {
    setGeneratedImages(images =>
      images.map(img =>
        img.id === imageId ? { ...img, likes: img.likes + 1 } : img
      )
    );
  };

  // Get available tabs based on model architectures
  const getAvailableTabs = () => {
    const architectures = new Set(
      availableModels.map(model => model.architecture ?? 'sd15')
    );
    const tabs = [
      { id: 'all', label: 'All Models', count: availableModels.length },
    ];

    architectures.forEach(arch => {
      const count = availableModels.filter(
        model => (model.architecture ?? 'sd15') === arch
      ).length;
      tabs.push({
        id: arch,
        label: arch.toUpperCase(),
        count,
      });
    });

    return tabs;
  };

  // Filter models based on active tab
  const getFilteredModels = () => {
    if (activeTab === 'all') {
      return availableModels;
    }
    return availableModels.filter(
      model => (model.architecture ?? 'sd15') === activeTab
    );
  };

  // Get model thumbnail using existing image system
  const getModelThumbnail = (model: Model) => {
    if (!model.images) {
      return null; // Return null to trigger fallback
    }

    try {
      const parsedImages = parseModelImages(model.images);
      const allImages = getAllImages(parsedImages);
      return allImages[0] ?? null;
    } catch {
      return null;
    }
  };

  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='flex'>
        {/* Sidebar */}
        <div className='w-80 bg-white border-r border-gray-200/60 min-h-screen overflow-y-auto shadow-sm'>
          <div className='p-6 border-b border-gray-100'>
            <div className='flex items-center mb-2'>
              <div className='p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl mr-3 shadow-lg'>
                <Wand2 className='w-5 h-5 text-white' />
              </div>
              <div>
                <h1 className='text-lg font-bold text-gray-900'>
                  AI Generator
                </h1>
                <p className='text-xs text-gray-500'>Create stunning artwork</p>
              </div>
            </div>
          </div>
          <div className='p-6 space-y-8'>
            {/* Models Section */}
            <div>
              <div className='flex items-center mb-4'>
                <div className='w-2 h-2 bg-purple-500 rounded-full mr-2'></div>
                <h3 className='text-sm font-semibold text-gray-800 uppercase tracking-wide'>
                  AI Model
                </h3>
                {isLoadingModels && (
                  <div className='ml-2'>
                    <Loader2 className='w-3 h-3 animate-spin text-purple-500' />
                  </div>
                )}
              </div>
              <div className='space-y-3'>
                {(() => {
                  const currentModel = availableModels.find(
                    m => m.id === selectedModel
                  );
                  if (!currentModel) {
                    return (
                      <div className='p-4 text-center text-gray-500 text-sm'>
                        {isLoadingModels
                          ? 'Loading models...'
                          : 'No model selected'}
                      </div>
                    );
                  }

                  return (
                    <button
                      onClick={() => setShowModelModal(true)}
                      disabled={isLoadingModels}
                      className='w-full p-4 text-left rounded-xl border border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 shadow-md transition-all duration-200 hover:shadow-lg group'
                    >
                      <div className='flex items-start justify-between'>
                        <div className='flex-1'>
                          <div className='flex items-center gap-2 mb-1'>
                            <div className='font-medium text-gray-900 text-sm'>
                              {currentModel.name}
                            </div>
                            {currentModel.architecture && (
                              <span
                                className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                                  currentModel.architecture === 'sdxl'
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-green-100 text-green-700'
                                }`}
                              >
                                {currentModel.architecture.toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className='text-xs text-gray-500 leading-relaxed'>
                            {currentModel.description}
                          </div>
                        </div>
                        <div className='flex items-center ml-2 mt-1'>
                          <div className='w-2 h-2 bg-purple-500 rounded-full mr-2'></div>
                          <ChevronDown className='w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors' />
                        </div>
                      </div>
                    </button>
                  );
                })()}
              </div>
            </div>

            {/* Trigger Words Section */}
            <div>
              <div className='flex items-center justify-between mb-4'>
                <div className='flex items-center'>
                  <div className='w-2 h-2 bg-amber-500 rounded-full mr-2'></div>
                  <h3 className='text-sm font-semibold text-gray-800 uppercase tracking-wide'>
                    Trigger Words
                  </h3>
                </div>
                <button
                  onClick={addTriggerWords}
                  className='text-xs px-3 py-1.5 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-full hover:from-purple-200 hover:to-blue-200 transition-all duration-200 font-medium'
                >
                  Add All
                </button>
              </div>
              <div className='flex flex-wrap gap-2'>
                {triggerWords.map((word, index) => (
                  <span
                    key={index}
                    className='px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded-full hover:bg-gray-200 transition-colors cursor-default border border-gray-200'
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>

            {/* Settings Section */}
            <div>
              <div className='flex items-center mb-4'>
                <div className='w-2 h-2 bg-blue-500 rounded-full mr-2'></div>
                <h3 className='text-sm font-semibold text-gray-800 uppercase tracking-wide'>
                  Generation Settings
                </h3>
              </div>

              {/* Aspect Ratio */}
              <div className='mb-6'>
                <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                  Resolution{' '}
                  {currentArchitecture === 'sdxl' && (
                    <span className='text-blue-600'>(SDXL Optimized)</span>
                  )}
                </label>
                <select
                  value={selectedAspectRatio.label}
                  onChange={e => {
                    const ratio = availableResolutions.find(
                      r => r.label === e.target.value
                    );
                    if (ratio) {
                      handleAspectRatioChange(ratio);
                    }
                  }}
                  className='w-full p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-gray-50 hover:bg-white'
                >
                  {availableResolutions.map(ratio => (
                    <option key={ratio.label} value={ratio.label}>
                      {ratio.label} ({ratio.width}×{ratio.height})
                    </option>
                  ))}
                </select>
              </div>

              {/* Width and Height */}
              <div className='grid grid-cols-2 gap-4 mb-6'>
                <div>
                  <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                    Width
                  </label>
                  <input
                    type='number'
                    value={width}
                    onChange={e => setWidth(Number(e.target.value))}
                    className='w-full p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-gray-50 hover:bg-white'
                  />
                </div>
                <div>
                  <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                    Height
                  </label>
                  <input
                    type='number'
                    value={height}
                    onChange={e => setHeight(Number(e.target.value))}
                    className='w-full p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-gray-50 hover:bg-white'
                  />
                </div>
              </div>

              {/* Sampling Method */}
              <div className='mb-6'>
                <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                  Sampling Method{' '}
                  {currentArchitecture === 'sdxl' && (
                    <span className='text-blue-600'>(Euler Recommended)</span>
                  )}
                </label>
                <select
                  value={samplingMethod}
                  onChange={e => setSamplingMethod(e.target.value)}
                  className='w-full p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-gray-50 hover:bg-white'
                >
                  {availableSamplers.map(method => (
                    <option key={method} value={method}>
                      {method}
                    </option>
                  ))}
                </select>
              </div>

              {/* Advanced Toggle */}
              <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className='flex items-center justify-between w-full p-4 text-sm text-gray-700 hover:bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-all duration-200 group'
              >
                <span className='flex items-center'>
                  <div className='p-1.5 bg-gray-100 rounded-lg mr-3 group-hover:bg-gray-200 transition-colors'>
                    <Settings className='w-3.5 h-3.5' />
                  </div>
                  <span className='font-medium'>Advanced Settings</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${showAdvanced ? 'rotate-180' : ''}`}
                />
              </button>

              {/* Advanced Settings */}
              {showAdvanced && (
                <div className='mt-6 p-4 bg-gray-50/50 rounded-xl border border-gray-100'>
                  <div className='space-y-6'>
                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                        Sampling Steps{' '}
                        {currentArchitecture === 'sdxl' && (
                          <span className='text-blue-600'>
                            (28 Recommended)
                          </span>
                        )}
                      </label>
                      <div className='relative'>
                        {(() => {
                          const selectedModelData = availableModels.find(
                            m => m.id === selectedModel
                          );
                          const minSteps =
                            selectedModelData?.recommended_steps?.min ?? 1;
                          const maxSteps =
                            selectedModelData?.recommended_steps?.max ?? 50;
                          return (
                            <>
                              <input
                                type='range'
                                min={minSteps}
                                max={maxSteps}
                                value={samplingSteps}
                                onChange={e =>
                                  setSamplingSteps(Number(e.target.value))
                                }
                                className='w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider'
                              />
                              <div className='flex justify-between text-xs text-gray-500 mt-2'>
                                <span>{minSteps}</span>
                                <span className='px-2 py-1 bg-white rounded-md border text-gray-700 font-medium'>
                                  {samplingSteps}
                                </span>
                                <span>{maxSteps}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                        CFG Scale{' '}
                        {currentArchitecture === 'sdxl' && (
                          <span className='text-blue-600'>
                            (3-5.5 Recommended)
                          </span>
                        )}
                      </label>
                      <div className='relative'>
                        {(() => {
                          const selectedModelData = availableModels.find(
                            m => m.id === selectedModel
                          );
                          const minCfg =
                            selectedModelData?.recommended_cfg?.min ?? 1;
                          const maxCfg =
                            selectedModelData?.recommended_cfg?.max ?? 20;
                          return (
                            <>
                              <input
                                type='range'
                                min={minCfg}
                                max={maxCfg}
                                step='0.5'
                                value={cfgScale}
                                onChange={e =>
                                  setCfgScale(Number(e.target.value))
                                }
                                className='w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider'
                              />
                              <div className='flex justify-between text-xs text-gray-500 mt-2'>
                                <span>{minCfg}</span>
                                <span className='px-2 py-1 bg-white rounded-md border text-gray-700 font-medium'>
                                  {cfgScale}
                                </span>
                                <span>{maxCfg}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    <div>
                      <label className='block text-xs font-semibold text-gray-700 mb-3 uppercase tracking-wider'>
                        Seed
                      </label>
                      <input
                        type='text'
                        value={seed}
                        onChange={e => setSeed(e.target.value)}
                        placeholder='Empty for random'
                        className='w-full p-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-white'
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className='flex-1 p-6'>
          {/* Prompt Section */}
          <div className='mb-6'>
            <label className='block text-sm font-medium text-gray-700 mb-3'>
              Prompt
            </label>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder='Describe what you want to create... Be creative and detailed!'
              className='w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none'
            />
          </div>

          {/* Negative Prompt Section */}
          <div className='mb-6'>
            <label className='block text-sm font-medium text-gray-700 mb-3'>
              Negative Prompt
            </label>
            <textarea
              value={negativePrompt}
              onChange={e => setNegativePrompt(e.target.value)}
              placeholder='Describe what you want to avoid... (e.g., blurry, low quality, deformed, etc.)'
              className='w-full h-24 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none'
            />
          </div>

          {/* Generate Button */}
          {renderGenerateButton()}

          {/* Generated Images Gallery */}
          <div>
            <div className='flex items-center justify-between mb-6'>
              <div>
                <h2 className='text-2xl font-bold text-gray-900 mb-1'>
                  Generated Images
                </h2>
                <p className='text-gray-600'>Your AI-generated artwork</p>
              </div>
              <div className='flex items-center space-x-4'>
                <div className='flex items-center space-x-2 text-sm text-gray-500'>
                  <ImageIcon className='w-4 h-4' />
                  <span>{generatedImages.length} images</span>
                </div>
                <a
                  href='/gallery'
                  className='px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center space-x-2'
                >
                  <ImageIcon className='w-4 h-4' />
                  <span>View Gallery</span>
                </a>
              </div>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {generatedImages.map(image => (
                <div
                  key={image.id}
                  className='bg-white rounded-xl shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300'
                >
                  <div className='relative aspect-square'>
                    <Image
                      src={image.imageUrl}
                      alt={image.prompt}
                      fill
                      className='object-cover group-hover:scale-105 transition-transform duration-300'
                    />
                    <div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300' />
                    <div className='absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                      <div className='flex space-x-2'>
                        <button className='p-2 bg-white/90 rounded-full hover:bg-white transition-colors'>
                          <Download className='w-4 h-4 text-gray-700' />
                        </button>
                        <button className='p-2 bg-white/90 rounded-full hover:bg-white transition-colors'>
                          <Share2 className='w-4 h-4 text-gray-700' />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className='p-4'>
                    <p className='text-sm text-gray-800 line-clamp-2 mb-3'>
                      {image.prompt}
                    </p>

                    <div className='flex items-center justify-between text-xs text-gray-500 mb-3'>
                      <span className='bg-purple-100 text-purple-700 px-2 py-1 rounded-full'>
                        {image.model}
                      </span>
                      <span>{image.createdAt}</span>
                    </div>

                    <div className='flex items-center justify-between'>
                      <button
                        onClick={() => handleLike(image.id)}
                        className='flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors'
                      >
                        <Heart className='w-4 h-4' />
                        <span className='text-sm'>{image.likes}</span>
                      </button>

                      <button className='text-sm text-purple-600 hover:text-purple-700 font-medium'>
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Model Selection Modal */}
      {showModelModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
          <div className='bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden'>
            {/* Modal Header */}
            <div className='flex items-center justify-between p-6 border-b border-gray-200'>
              <div>
                <h2 className='text-xl font-bold text-gray-900'>
                  Select AI Model
                </h2>
                <p className='text-sm text-gray-500 mt-1'>
                  Choose from available models
                </p>
              </div>
              <button
                onClick={() => setShowModelModal(false)}
                className='p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors'
              >
                <X className='w-5 h-5' />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className='px-6 pt-4 border-b border-gray-200'>
              <div className='flex space-x-1'>
                {getAvailableTabs().map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-purple-100 text-purple-700 border border-purple-200'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                        activeTab === tab.id
                          ? 'bg-purple-200 text-purple-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Modal Content */}
            <div className='p-6 overflow-y-auto max-h-[50vh]'>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {getFilteredModels().map(model => (
                  <button
                    key={model.id}
                    onClick={() => {
                      setSelectedModel(model.id);
                      setShowModelModal(false);
                    }}
                    className={`p-4 text-left rounded-xl border transition-all duration-200 group ${
                      selectedModel === model.id
                        ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-blue-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className='flex flex-col h-full'>
                      {/* Thumbnail Image */}
                      <div className='relative w-full h-64 mb-3 rounded-lg overflow-hidden bg-gray-100'>
                        <CachedImage
                          src={getModelThumbnail(model) || undefined}
                          alt={`${model.name} thumbnail`}
                          fill
                          className='object-cover'
                          fallback='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iIzllYTNhOCIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkFJIE1vZGVsPC90ZXh0Pjwvc3ZnPg=='
                        />
                      </div>

                      <div className='flex items-start justify-between mb-2'>
                        <div className='flex items-center gap-2'>
                          <div className='font-medium text-gray-900 text-sm'>
                            {model.name}
                          </div>
                          {model.architecture && (
                            <span
                              className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                                model.architecture === 'sdxl'
                                  ? 'bg-blue-100 text-blue-700'
                                  : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {model.architecture.toUpperCase()}
                            </span>
                          )}
                        </div>
                        {selectedModel === model.id && (
                          <div className='w-2 h-2 bg-purple-500 rounded-full'></div>
                        )}
                      </div>
                      <div className='text-xs text-gray-500 leading-relaxed flex-1'>
                        {model.description}
                      </div>
                    </div>
                  </button>
                ))}
                {getFilteredModels().length === 0 && (
                  <div className='col-span-full p-8 text-center text-gray-500'>
                    <div className='text-sm'>
                      No models available in this category
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className='flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50'>
              <button
                onClick={() => setShowModelModal(false)}
                className='px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
