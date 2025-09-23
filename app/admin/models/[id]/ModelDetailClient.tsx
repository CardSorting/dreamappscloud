'use client';

import {
  getAllImages,
  parseModelImages,
  type AIModel,
  type ModelImages,
} from '@/lib/types';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle,
  Edit,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import NextImage from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

interface ModelDetailClientProps {
  modelId: string;
}

export default function ModelDetailClient({ modelId }: ModelDetailClientProps) {
  const router = useRouter();
  const [model, setModel] = useState<AIModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editForm, setEditForm] = useState<Partial<AIModel>>({});

  const fetchModel = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/models/${modelId}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Model not found');
        }
        if (response.status === 403) {
          throw new Error('You do not have permission to view this model');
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
      setEditForm(processedData);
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

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/admin/models/${modelId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) {
        throw new Error('Failed to update model');
      }

      const updatedModel = await response.json();
      setModel(updatedModel);
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating model:', err);
      alert('Failed to update model. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (
      !confirm(
        'Are you sure you want to delete this model? This action cannot be undone.'
      )
    ) {
      return;
    }

    try {
      setDeleting(true);
      const response = await fetch(`/api/admin/models/${modelId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete model');
      }

      router.push('/admin/models');
    } catch (err) {
      console.error('Error deleting model:', err);
      alert('Failed to delete model. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleCancel = () => {
    setEditForm(model ?? {});
    setIsEditing(false);
  };

  const addTag = (tag: string) => {
    if (tag.trim() && !editForm.tags?.includes(tag.trim())) {
      setEditForm(prev => ({
        ...prev,
        tags: [...(prev.tags ?? []), tag.trim()],
      }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditForm(prev => ({
      ...prev,
      tags: (prev.tags ?? []).filter(tag => tag !== tagToRemove),
    }));
  };

  const addTrainedWord = (word: string) => {
    if (word.trim() && !editForm.trainedWords?.includes(word.trim())) {
      setEditForm(prev => ({
        ...prev,
        trainedWords: [...(prev.trainedWords ?? []), word.trim()],
      }));
    }
  };

  const removeTrainedWord = (wordToRemove: string) => {
    setEditForm(prev => ({
      ...prev,
      trainedWords: (prev.trainedWords ?? []).filter(
        word => word !== wordToRemove
      ),
    }));
  };

  const addImage = (imageUrl: string) => {
    if (imageUrl.trim()) {
      setEditForm(prev => {
        const currentImages = (prev.images as ModelImages) || {
          header: [],
          carousel: [],
          gallery: [],
        };
        const allImages = getAllImages(currentImages);

        if (allImages.includes(imageUrl.trim())) {
          return prev;
        }

        return {
          ...prev,
          images: {
            ...currentImages,
            gallery: [...currentImages.gallery, imageUrl.trim()],
          },
        };
      });
    }
  };

  const removeImage = (imageToRemove: string) => {
    setEditForm(prev => {
      const currentImages = (prev.images as ModelImages) || {
        header: [],
        carousel: [],
        gallery: [],
      };

      // Find and remove from the appropriate category
      const updatedImages = { ...currentImages };
      if (updatedImages.header.includes(imageToRemove)) {
        updatedImages.header = updatedImages.header.filter(
          (img: string) => img !== imageToRemove
        );
      } else if (updatedImages.carousel.includes(imageToRemove)) {
        updatedImages.carousel = updatedImages.carousel.filter(
          (img: string) => img !== imageToRemove
        );
      } else if (updatedImages.gallery.includes(imageToRemove)) {
        updatedImages.gallery = updatedImages.gallery.filter(
          (img: string) => img !== imageToRemove
        );
      }

      return {
        ...prev,
        images: updatedImages,
      };
    });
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
          href='/admin/models'
          className='inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors'
        >
          <ArrowLeft className='w-4 h-4 mr-2' />
          Back to Models
        </Link>

        <div className='flex items-center gap-3'>
          {!isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className='inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
              >
                <Edit className='w-4 h-4 mr-2' />
                Edit Model
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className='inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50'
              >
                {deleting ? (
                  <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                ) : (
                  <Trash2 className='w-4 h-4 mr-2' />
                )}
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleCancel}
                className='inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors'
              >
                <X className='w-4 h-4 mr-2' />
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className='inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50'
              >
                {saving ? (
                  <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                ) : (
                  <Save className='w-4 h-4 mr-2' />
                )}
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Model Information */}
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
                  Model Name
                </label>
                {isEditing ? (
                  <input
                    type='text'
                    value={editForm.name ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({ ...prev, name: e.target.value }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                ) : (
                  <p className='text-gray-900 dark:text-white'>{model.name}</p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Creator
                </label>
                {isEditing ? (
                  <input
                    type='text'
                    value={editForm.creator ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        creator: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                ) : (
                  <p className='text-gray-900 dark:text-white'>
                    {model.creator}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Model Type
                </label>
                {isEditing ? (
                  <select
                    value={editForm.modelType ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        modelType: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  >
                    <option value='Checkpoint'>Checkpoint</option>
                    <option value='LORA'>LoRA</option>
                  </select>
                ) : (
                  <p className='text-gray-900 dark:text-white'>
                    {model.modelType}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Base Model
                </label>
                {isEditing ? (
                  <input
                    type='text'
                    value={editForm.baseModel ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        baseModel: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                ) : (
                  <p className='text-gray-900 dark:text-white'>
                    {model.baseModel}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Version
                </label>
                {isEditing ? (
                  <input
                    type='text'
                    value={editForm.version ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        version: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                ) : (
                  <p className='text-gray-900 dark:text-white'>
                    {model.version}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                  Model Path
                </label>
                {isEditing ? (
                  <input
                    type='text'
                    value={editForm.modelPath ?? ''}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        modelPath: e.target.value,
                      }))
                    }
                    className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                  />
                ) : (
                  <p className='text-gray-900 dark:text-white'>
                    {model.modelPath ?? 'Not specified'}
                  </p>
                )}
              </div>
            </div>

            <div className='mt-4'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Description
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.description ?? ''}
                  onChange={e =>
                    setEditForm(prev => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  rows={3}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
              ) : (
                <p className='text-gray-900 dark:text-white'>
                  {model.description}
                </p>
              )}
            </div>

            <div className='mt-4'>
              <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Long Description
              </label>
              {isEditing ? (
                <textarea
                  value={editForm.longDescription ?? ''}
                  onChange={e =>
                    setEditForm(prev => ({
                      ...prev,
                      longDescription: e.target.value,
                    }))
                  }
                  rows={5}
                  className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white'
                />
              ) : (
                <p className='text-gray-900 dark:text-white whitespace-pre-wrap'>
                  {model.longDescription}
                </p>
              )}
            </div>
          </div>

          {/* Tags */}
          <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
              Tags
            </h2>

            {isEditing ? (
              <div className='space-y-4'>
                <div className='flex flex-wrap gap-2'>
                  {(editForm.tags ?? []).map((tag, index) => (
                    <span
                      key={index}
                      className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    >
                      {tag}
                      <button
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
            ) : (
              <div className='flex flex-wrap gap-2'>
                {model.tags.map((tag, index) => (
                  <span
                    key={index}
                    className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Trained Words */}
          <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
              Trained Words
            </h2>

            {isEditing ? (
              <div className='space-y-4'>
                <div className='flex flex-wrap gap-2'>
                  {(editForm.trainedWords ?? []).map((word, index) => (
                    <span
                      key={index}
                      className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    >
                      {word}
                      <button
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
            ) : (
              <div className='flex flex-wrap gap-2'>
                {model.trainedWords.map((word, index) => (
                  <span
                    key={index}
                    className='inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  >
                    {word}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className='space-y-6'>
          {/* Model Image */}
          <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
              Model Images
            </h2>

            {isEditing ? (
              <div className='space-y-4'>
                <div className='grid grid-cols-2 gap-2'>
                  {getAllImages(
                    editForm.images ?? {
                      header: [],
                      carousel: [],
                      gallery: [],
                    }
                  ).map((image, index) => (
                    <div key={index} className='relative group'>
                      <NextImage
                        src={image}
                        alt={`Model ${index + 1}`}
                        width={96}
                        height={96}
                        className='w-full h-24 object-cover rounded-lg'
                      />
                      <button
                        onClick={() => removeImage(image)}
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
            ) : (
              <div className='grid grid-cols-2 gap-2'>
                {getAllImages(
                  model.images ?? { header: [], carousel: [], gallery: [] }
                ).map((image, index) => (
                  <NextImage
                    key={index}
                    src={image}
                    alt={`Model ${index + 1}`}
                    width={96}
                    height={96}
                    className='w-full h-24 object-cover rounded-lg'
                  />
                ))}
              </div>
            )}
          </div>

          {/* Status Flags */}
          <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
              Status Flags
            </h2>

            <div className='space-y-3'>
              <label className='flex items-center'>
                {isEditing ? (
                  <input
                    type='checkbox'
                    checked={editForm.isFeatured ?? false}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                    className='mr-3'
                  />
                ) : (
                  <div className='mr-3'>
                    {model.isFeatured ? (
                      <CheckCircle className='w-5 h-5 text-green-500' />
                    ) : (
                      <X className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                )}
                <Star className='w-4 h-4 mr-2 text-yellow-500' />
                <span className='text-gray-900 dark:text-white'>Featured</span>
              </label>

              <label className='flex items-center'>
                {isEditing ? (
                  <input
                    type='checkbox'
                    checked={editForm.isEditorChoice ?? false}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        isEditorChoice: e.target.checked,
                      }))
                    }
                    className='mr-3'
                  />
                ) : (
                  <div className='mr-3'>
                    {model.isEditorChoice ? (
                      <CheckCircle className='w-5 h-5 text-green-500' />
                    ) : (
                      <X className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                )}
                <Award className='w-4 h-4 mr-2 text-green-500' />
                <span className='text-gray-900 dark:text-white'>
                  Editor&apos;s Choice
                </span>
              </label>

              <label className='flex items-center'>
                {isEditing ? (
                  <input
                    type='checkbox'
                    checked={editForm.isTrending ?? false}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        isTrending: e.target.checked,
                      }))
                    }
                    className='mr-3'
                  />
                ) : (
                  <div className='mr-3'>
                    {model.isTrending ? (
                      <CheckCircle className='w-5 h-5 text-green-500' />
                    ) : (
                      <X className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                )}
                <TrendingUp className='w-4 h-4 mr-2 text-red-500' />
                <span className='text-gray-900 dark:text-white'>Trending</span>
              </label>

              <label className='flex items-center'>
                {isEditing ? (
                  <input
                    type='checkbox'
                    checked={editForm.isNewRelease ?? false}
                    onChange={e =>
                      setEditForm(prev => ({
                        ...prev,
                        isNewRelease: e.target.checked,
                      }))
                    }
                    className='mr-3'
                  />
                ) : (
                  <div className='mr-3'>
                    {model.isNewRelease ? (
                      <CheckCircle className='w-5 h-5 text-green-500' />
                    ) : (
                      <X className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                )}
                <Sparkles className='w-4 h-4 mr-2 text-blue-500' />
                <span className='text-gray-900 dark:text-white'>
                  New Release
                </span>
              </label>

              <label className='flex items-center'>
                {isEditing ? (
                  <input
                    type='checkbox'
                    checked={editForm.nsfw ?? false}
                    onChange={e =>
                      setEditForm(prev => ({ ...prev, nsfw: e.target.checked }))
                    }
                    className='mr-3'
                  />
                ) : (
                  <div className='mr-3'>
                    {model.nsfw ? (
                      <CheckCircle className='w-5 h-5 text-red-500' />
                    ) : (
                      <X className='w-5 h-5 text-gray-400' />
                    )}
                  </div>
                )}
                <AlertCircle className='w-4 h-4 mr-2 text-red-500' />
                <span className='text-gray-900 dark:text-white'>NSFW</span>
              </label>
            </div>
          </div>

          {/* Statistics */}
          <div className='bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
            <h2 className='text-xl font-semibold text-gray-900 dark:text-white mb-4'>
              Statistics
            </h2>

            <div className='space-y-3'>
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>Rating</span>
                <span className='text-gray-900 dark:text-white'>
                  ⭐ {model.rating.toFixed(1)} ({model.ratingCount})
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Favorites
                </span>
                <span className='text-gray-900 dark:text-white'>
                  ❤️ {model.favoriteCount}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Comments
                </span>
                <span className='text-gray-900 dark:text-white'>
                  💬 {model.commentCount}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Created
                </span>
                <span className='text-gray-900 dark:text-white'>
                  {new Date(model.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-gray-600 dark:text-gray-400'>
                  Updated
                </span>
                <span className='text-gray-900 dark:text-white'>
                  {new Date(model.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
