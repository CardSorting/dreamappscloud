'use client';

import { serializeModelImages, type ModelImages } from '@/lib/types';
import { ArrowLeft, Loader2, Plus, Save, X } from 'lucide-react';
import NextImage from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface NewModelForm {
  name: string;
  creator: string;
  category: string;
  modelType: string;
  baseModel: string;
  description: string;
  longDescription: string;
  version: string;
  modelPath: string;
  trainedWords: string[];
  tags: string[];
  images: ModelImages;
  nsfw: boolean;
  isFeatured: boolean;
  isEditorChoice: boolean;
  isTrending: boolean;
  isNewRelease: boolean;
  releaseDate: string;
}

export default function NewModelClient() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<NewModelForm>({
    name: '',
    creator: '',
    category: 'General',
    modelType: 'Checkpoint',
    baseModel: '',
    description: '',
    longDescription: '',
    version: '1.0',
    modelPath: '',
    trainedWords: [],
    tags: [],
    images: { header: [], carousel: [], gallery: [] },
    nsfw: false,
    isFeatured: false,
    isEditorChoice: false,
    isTrending: false,
    isNewRelease: false,
    releaseDate: new Date().toISOString().split('T')[0] || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSaving(true);
      // Serialize images for API
      const submitData = {
        ...formData,
        images: serializeModelImages(formData.images),
      };

      const response = await fetch('/api/admin/models', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? 'Failed to create model');
      }

      const newModel = await response.json();
      router.push(`/admin/models/${newModel.id}`);
    } catch (err) {
      console.error('Error creating model:', err);
      alert(
        err instanceof Error
          ? err.message
          : 'Failed to create model. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof NewModelForm, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !formData.tags.includes(tag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const addTrainedWord = (word: string) => {
    if (word.trim() && !formData.trainedWords.includes(word.trim())) {
      setFormData(prev => ({
        ...prev,
        trainedWords: [...prev.trainedWords, word.trim()],
      }));
    }
  };

  const removeTrainedWord = (wordToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      trainedWords: prev.trainedWords.filter(word => word !== wordToRemove),
    }));
  };

  const addImage = (
    imageUrl: string,
    imageType: 'header' | 'carousel' | 'gallery' = 'gallery'
  ) => {
    if (imageUrl.trim()) {
      setFormData(prev => {
        const currentImages = prev.images;
        const currentTypeImages = currentImages[imageType] ?? [];

        // Check if image already exists in any category
        const allImages = [
          ...currentImages.header,
          ...currentImages.carousel,
          ...currentImages.gallery,
        ];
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
    imageType: 'header' | 'carousel' | 'gallery' = 'gallery'
  ) => {
    setFormData(prev => ({
      ...prev,
      images: {
        ...prev.images,
        [imageType]: prev.images[imageType].filter(
          image => image !== imageToRemove
        ),
      },
    }));
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <Link
          href='/admin/models'
          className='inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Models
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
                    value={formData.name}
                    onChange={e => handleInputChange('name', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    placeholder='Enter model name'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Creator *
                  </label>
                  <input
                    type='text'
                    required
                    value={formData.creator}
                    onChange={e => handleInputChange('creator', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    placeholder='Enter creator name'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Model Type *
                  </label>
                  <select
                    required
                    value={formData.modelType}
                    onChange={e =>
                      handleInputChange('modelType', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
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
                    value={formData.baseModel}
                    onChange={e =>
                      handleInputChange('baseModel', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    placeholder='e.g., Stable Diffusion, SDXL'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Version
                  </label>
                  <input
                    type='text'
                    value={formData.version}
                    onChange={e => handleInputChange('version', e.target.value)}
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    placeholder='e.g., 1.0'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Model Path
                  </label>
                  <input
                    type='text'
                    value={formData.modelPath}
                    onChange={e =>
                      handleInputChange('modelPath', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                    placeholder='Local path to model file'
                  />
                </div>

                <div>
                  <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                    Release Date
                  </label>
                  <input
                    type='date'
                    value={formData.releaseDate}
                    onChange={e =>
                      handleInputChange('releaseDate', e.target.value)
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                </div>
              </div>

              <div className='mt-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Description *
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={e =>
                    handleInputChange('description', e.target.value)
                  }
                  rows={3}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  placeholder='Brief description of the model'
                />
              </div>

              <div className='mt-4'>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Long Description
                </label>
                <textarea
                  value={formData.longDescription}
                  onChange={e =>
                    handleInputChange('longDescription', e.target.value)
                  }
                  rows={5}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  placeholder='Detailed description of the model'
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
                  {formData.tags.map((tag, index) => (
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
                  {formData.trainedWords.map((word, index) => (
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

              <div className='space-y-4'>
                <div className='grid grid-cols-2 gap-2'>
                  {[
                    ...formData.images.header,
                    ...formData.images.carousel,
                    ...formData.images.gallery,
                  ].map((image, index) => (
                    <div key={index} className='relative group'>
                      <NextImage
                        src={image}
                        alt={`Model ${index + 1}`}
                        width={96}
                        height={96}
                        className='w-full h-24 object-cover rounded-lg'
                      />
                      <button
                        type='button'
                        onClick={() => {
                          // Determine which category this image belongs to
                          if (formData.images.header.includes(image)) {
                            removeImage(image, 'header');
                          } else if (formData.images.carousel.includes(image)) {
                            removeImage(image, 'carousel');
                          } else {
                            removeImage(image, 'gallery');
                          }
                        }}
                        className='absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity'
                      >
                        <X className='w-3 h-3' />
                      </button>
                    </div>
                  ))}
                </div>

                <div className='flex gap-2'>
                  <input
                    type='url'
                    placeholder='Add image URL'
                    onKeyPress={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addImage(e.currentTarget.value);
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
                      addImage(input.value);
                      input.value = '';
                    }}
                    className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
                  >
                    <Plus className='w-4 h-4' />
                  </button>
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
                    checked={formData.isFeatured}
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
                    checked={formData.isEditorChoice}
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
                    checked={formData.isTrending}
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
                    checked={formData.isNewRelease}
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
                    checked={formData.nsfw}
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
                    Creating Model...
                  </>
                ) : (
                  <>
                    <Save className='w-4 h-4 mr-2' />
                    Create Model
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
