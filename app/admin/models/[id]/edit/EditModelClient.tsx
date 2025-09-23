'use client';

import {
  type AIModel,
  type ModelImages,
  getAllImages,
  parseModelImages,
  serializeModelImages,
} from '@/lib/types';
import {
  AlertCircle,
  ArrowLeft,
  Grid3X3,
  Image as ImageIcon,
  Images,
  Loader2,
  Monitor,
  Plus,
  Save,
  Upload,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

interface EditModelClientProps {
  modelId: string;
  canChangeModelType: boolean;
}

export default function EditModelClient({
  modelId,
  canChangeModelType,
}: EditModelClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [model, setModel] = useState<AIModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<AIModel>>({});
  const [activeImageTab, setActiveImageTab] = useState<
    'header' | 'carousel' | 'gallery'
  >('header');

  const fetchModel = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/models/${modelId}/`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Model not found');
        }
        if (response.status === 403) {
          throw new Error('You do not have permission to edit this model');
        }
        throw new Error('Failed to fetch model');
      }

      const data = await response.json();
      // Parse images from legacy format if needed
      const processedData = {
        ...data,
        images: parseModelImages(data.images),
      };
      setModel(processedData);
      setFormData(processedData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load model');
      console.error('Error fetching model:', err);
    } finally {
      setLoading(false);
    }
  }, [modelId]);

  useEffect(() => {
    fetchModel();
  }, [fetchModel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      // Serialize images for API
      const submitData = {
        ...formData,
        images: serializeModelImages(formData.images as ModelImages),
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/models/${modelId}/`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? 'Failed to update model');
      }

      const updatedModel = await response.json();
      setModel(updatedModel);
      router.push(`/admin/models/${modelId}`);
    } catch (err) {
      console.error('Error updating model:', err);
      alert(
        err instanceof Error
          ? err.message
          : 'Failed to update model. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof AIModel, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !formData.tags?.includes(tag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags ?? []), tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: (prev.tags ?? []).filter(tag => tag !== tagToRemove),
    }));
  };

  const addTrainedWord = (word: string) => {
    if (word.trim() && !formData.trainedWords?.includes(word.trim())) {
      setFormData(prev => ({
        ...prev,
        trainedWords: [...(prev.trainedWords ?? []), word.trim()],
      }));
    }
  };

  const removeTrainedWord = (wordToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      trainedWords: (prev.trainedWords ?? []).filter(
        word => word !== wordToRemove
      ),
    }));
  };

  const addImage = (
    imageUrl: string,
    imageType: 'header' | 'carousel' | 'gallery' = 'gallery'
  ) => {
    if (imageUrl.trim()) {
      setFormData(prev => {
        const currentImages = (prev.images as ModelImages) || {
          header: [],
          carousel: [],
          gallery: [],
        };
        const currentTypeImages = currentImages[imageType] ?? [];

        // Check if image already exists in any category
        const allImages = getAllImages(currentImages);
        if (allImages.includes(imageUrl.trim())) {
          return prev;
        }

        return {
          ...prev,
          images: {
            ...currentImages,
            [imageType]: [...currentTypeImages, imageUrl.trim()],
          },
        };
      });
    }
  };

  const removeImage = (
    imageToRemove: string,
    imageType: 'header' | 'carousel' | 'gallery'
  ) => {
    setFormData(prev => {
      const currentImages = (prev.images as ModelImages) || {
        header: [],
        carousel: [],
        gallery: [],
      };
      return {
        ...prev,
        images: {
          ...currentImages,
          [imageType]: (currentImages[imageType] ?? []).filter(
            image => image !== imageToRemove
          ),
        },
      };
    });
  };

  const moveImage = (
    imageUrl: string,
    fromType: 'header' | 'carousel' | 'gallery',
    toType: 'header' | 'carousel' | 'gallery'
  ) => {
    setFormData(prev => {
      const currentImages = (prev.images as ModelImages) || {
        header: [],
        carousel: [],
        gallery: [],
      };

      // Remove from source
      const updatedSource = {
        ...currentImages,
        [fromType]: (currentImages[fromType] ?? []).filter(
          image => image !== imageUrl
        ),
      };

      // Add to destination
      return {
        ...prev,
        images: {
          ...updatedSource,
          [toType]: [...(updatedSource[toType] ?? []), imageUrl],
        },
      };
    });
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      alert('File size must be less than 10MB');
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/upload-model-image/`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? 'Failed to upload image');
      }

      const result = await response.json();

      // Add the uploaded image to the active image type
      addImage(result.imageUrl, activeImageTab);

      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      alert(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <Loader2 className='w-8 h-8 animate-spin text-blue-600' />
        <span className='ml-2 text-gray-600'>Loading model...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className='text-center py-12'>
        <AlertCircle className='w-12 h-12 text-red-500 mx-auto mb-4' />
        <p className='text-red-600 mb-4'>{error}</p>
        <Link
          href='/admin/models'
          className='inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Models
        </Link>
      </div>
    );
  }

  if (!model) {
    return (
      <div className='text-center py-12'>
        <p className='text-gray-600'>Model not found</p>
        <Link
          href='/admin/models'
          className='inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mt-4'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Models
        </Link>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <Link
          href={`/admin/models/${modelId}`}
          className='inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Model Details
        </Link>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Main Content */}
          <div className='lg:col-span-2 space-y-6'>
            {/* Basic Information */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
                Basic Information
              </h2>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Model Name *
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.name ?? ''}
                    onChange={e => handleInputChange('name', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Creator *
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.creator ?? ''}
                    onChange={e => handleInputChange('creator', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Model Type *
                    {!canChangeModelType && (
                      <span className='ml-2 text-xs text-amber-600 dark:text-amber-400'>
                        (Read-only for admin users)
                      </span>
                    )}
                  </label>
                  <select
                    required
                    disabled={!canChangeModelType}
                    value={formData.modelType ?? ''}
                    onChange={e =>
                      handleInputChange('modelType', e.target.value)
                    }
                    className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white ${
                      canChangeModelType
                        ? 'bg-white dark:bg-gray-700'
                        : 'bg-gray-100 dark:bg-gray-600 cursor-not-allowed opacity-60'
                    }`}
                  >
                    <option value='Checkpoint'>Checkpoint</option>
                    <option value='LORA'>LoRA</option>
                  </select>
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Base Model *
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.baseModel ?? ''}
                    onChange={e =>
                      handleInputChange('baseModel', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Version
                  </label>
                  <input
                    type='text'
                    value={formData.version ?? ''}
                    onChange={e => handleInputChange('version', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Model Path
                    {!canChangeModelType && (
                      <span className='ml-2 text-xs text-amber-600 dark:text-amber-400'>
                        (Read-only for admin users)
                      </span>
                    )}
                  </label>
                  <textarea
                    readOnly={!canChangeModelType}
                    value={formData.modelPath ?? ''}
                    onChange={
                      canChangeModelType
                        ? e => handleInputChange('modelPath', e.target.value)
                        : undefined
                    }
                    rows={3}
                    className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white resize-none ${
                      canChangeModelType
                        ? 'bg-white dark:bg-gray-700'
                        : 'bg-gray-100 dark:bg-gray-600 cursor-text select-text'
                    }`}
                    style={{
                      wordBreak: 'break-all',
                      whiteSpace: 'pre-wrap',
                      fontFamily: 'monospace',
                      fontSize: '0.875rem',
                    }}
                  />
                </div>
              </div>

              <div className='mt-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description ?? ''}
                  onChange={e =>
                    handleInputChange('description', e.target.value)
                  }
                  rows={3}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
              </div>

              <div className='mt-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Long Description
                </label>
                <textarea
                  value={formData.longDescription ?? ''}
                  onChange={e =>
                    handleInputChange('longDescription', e.target.value)
                  }
                  rows={5}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
              </div>
            </div>

            {/* Tags */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
                Tags
              </h2>

              <div className='space-y-4'>
                <div className='flex flex-wrap gap-2'>
                  {(formData.tags ?? []).map((tag, index) => (
                    <span
                      key={index}
                      className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    >
                      {tag}
                      <button
                        type='button'
                        onClick={() => removeTag(tag)}
                        className='ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                      >
                        <X className='w-3 h-3' />
                      </button>
                    </span>
                  ))}
                </div>

                <div className='flex gap-2'>
                  <input
                    type='text'
                    placeholder='Add new tag'
                    onKeyPress={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                    className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                  <button
                    type='button'
                    onClick={e => {
                      const input = e.currentTarget
                        .previousElementSibling as HTMLInputElement;
                      addTag(input.value);
                      input.value = '';
                    }}
                    className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                  >
                    <Plus className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </div>

            {/* Trained Words */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
                Trained Words
              </h2>

              <div className='space-y-4'>
                <div className='flex flex-wrap gap-2'>
                  {(formData.trainedWords ?? []).map((word, index) => (
                    <span
                      key={index}
                      className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    >
                      {word}
                      <button
                        type='button'
                        onClick={() => removeTrainedWord(word)}
                        className='ml-2 text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200'
                      >
                        <X className='w-3 h-3' />
                      </button>
                    </span>
                  ))}
                </div>

                <div className='flex gap-2'>
                  <input
                    type='text'
                    placeholder='Add new trained word'
                    onKeyPress={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTrainedWord(e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                    className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                  <button
                    type='button'
                    onClick={e => {
                      const input = e.currentTarget
                        .previousElementSibling as HTMLInputElement;
                      addTrainedWord(input.value);
                      input.value = '';
                    }}
                    className='px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors'
                  >
                    <Plus className='w-4 h-4' />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className='space-y-6'>
            {/* Model Images */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
                Model Images
              </h2>

              {/* Image Type Tabs */}
              <div className='flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-1'>
                <button
                  type='button'
                  onClick={() => setActiveImageTab('header')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeImageTab === 'header'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Monitor className='w-4 h-4' />
                  Header
                </button>
                <button
                  type='button'
                  onClick={() => setActiveImageTab('carousel')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeImageTab === 'carousel'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Grid3X3 className='w-4 h-4' />
                  Carousel
                </button>
                <button
                  type='button'
                  onClick={() => setActiveImageTab('gallery')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeImageTab === 'gallery'
                      ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Images className='w-4 h-4' />
                  Gallery
                </button>
              </div>

              {/* Active Tab Content */}
              <div className='space-y-4'>
                {/* Image Grid */}
                <div className='grid grid-cols-2 gap-2'>
                  {(
                    (formData.images as ModelImages)?.[activeImageTab] || []
                  ).map((image, index) => (
                    <div key={index} className='relative group'>
                      <img
                        src={image}
                        alt={`${activeImageTab} image ${index + 1}`}
                        className='w-full h-24 object-cover rounded-lg'
                      />
                      <button
                        type='button'
                        onClick={() => removeImage(image, activeImageTab)}
                        className='absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                      >
                        <X className='w-3 h-3' />
                      </button>
                      {/* Move buttons for other tabs */}
                      <div className='absolute top-1 left-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                        {activeImageTab !== 'header' && (
                          <button
                            type='button'
                            onClick={() =>
                              moveImage(image, activeImageTab, 'header')
                            }
                            className='p-1 bg-blue-600 text-white rounded-full'
                            title='Move to Header'
                          >
                            <Monitor className='w-3 h-3' />
                          </button>
                        )}
                        {activeImageTab !== 'carousel' && (
                          <button
                            type='button'
                            onClick={() =>
                              moveImage(image, activeImageTab, 'carousel')
                            }
                            className='p-1 bg-green-600 text-white rounded-full'
                            title='Move to Carousel'
                          >
                            <Grid3X3 className='w-3 h-3' />
                          </button>
                        )}
                        {activeImageTab !== 'gallery' && (
                          <button
                            type='button'
                            onClick={() =>
                              moveImage(image, activeImageTab, 'gallery')
                            }
                            className='p-1 bg-purple-600 text-white rounded-full'
                            title='Move to Gallery'
                          >
                            <Images className='w-3 h-3' />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Upload Section */}
                <div className='space-y-3'>
                  <div className='flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400'>
                    <ImageIcon className='w-4 h-4' />
                    <span>Add {activeImageTab} images to your model</span>
                  </div>

                  {/* File Upload */}
                  <div className='flex gap-2'>
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept='image/*'
                      onChange={handleImageUpload}
                      className='hidden'
                    />
                    <button
                      type='button'
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className='flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                      {uploading ? (
                        <>
                          <Loader2 className='w-4 h-4 animate-spin' />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className='w-4 h-4' />
                          Upload Image
                        </>
                      )}
                    </button>
                  </div>

                  {/* URL Input */}
                  <div className='flex gap-2'>
                    <input
                      type='url'
                      placeholder={`Or add ${activeImageTab} image URL`}
                      onKeyPress={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addImage(e.currentTarget.value, activeImageTab);
                          e.currentTarget.value = '';
                        }
                      }}
                      className='flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    />
                    <button
                      type='button'
                      onClick={e => {
                        const input = e.currentTarget
                          .previousElementSibling as HTMLInputElement;
                        addImage(input.value, activeImageTab);
                        input.value = '';
                      }}
                      className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                    >
                      <Plus className='w-4 h-4' />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Flags */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
                Status Flags
              </h2>

              <div className='space-y-3'>
                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.isFeatured ?? false}
                    onChange={e =>
                      handleInputChange('isFeatured', e.target.checked)
                    }
                    className='mr-3'
                  />
                  <span className='text-gray-900 dark:text-white'>
                    Featured
                  </span>
                </label>

                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.isEditorChoice ?? false}
                    onChange={e =>
                      handleInputChange('isEditorChoice', e.target.checked)
                    }
                    className='mr-3'
                  />
                  <span className='text-gray-900 dark:text-white'>
                    Editor&apos;s Choice
                  </span>
                </label>

                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.isTrending ?? false}
                    onChange={e =>
                      handleInputChange('isTrending', e.target.checked)
                    }
                    className='mr-3'
                  />
                  <span className='text-gray-900 dark:text-white'>
                    Trending
                  </span>
                </label>

                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.isNewRelease ?? false}
                    onChange={e =>
                      handleInputChange('isNewRelease', e.target.checked)
                    }
                    className='mr-3'
                  />
                  <span className='text-gray-900 dark:text-white'>
                    New Release
                  </span>
                </label>

                <label className='flex items-center'>
                  <input
                    type='checkbox'
                    checked={formData.nsfw ?? false}
                    onChange={e => handleInputChange('nsfw', e.target.checked)}
                    className='mr-3'
                  />
                  <span className='text-gray-900 dark:text-white'>NSFW</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <button
                type='submit'
                disabled={saving}
                className='w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
              >
                {saving ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    Updating Model...
                  </>
                ) : (
                  <>
                    <Save className='w-4 h-4 mr-2' />
                    Update Model
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
