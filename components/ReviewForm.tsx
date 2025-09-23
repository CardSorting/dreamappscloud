'use client';

import { useState } from 'react';
import { Star, Send } from 'lucide-react';

interface ReviewFormProps {
  onSubmit?: (review: {
    rating: number;
    title: string;
    content: string;
  }) => void;
}

export default function ReviewForm({ onSubmit }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0 ?? (!title.trim() || !content.trim())) return;

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      onSubmit?.({ rating, title, content });
      setRating(0);
      setTitle('');
      setContent('');
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className='card p-6'>
      <h3 className='text-lg font-bold text-gray-900 mb-4'>Write a Review</h3>

      <form onSubmit={handleSubmit} className='space-y-4'>
        {/* Rating */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Rating
          </label>
          <div className='flex items-center space-x-1'>
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type='button'
                onClick={() => setRating(star)}
                className='focus:outline-none'
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300 hover:text-yellow-400'
                  } transition-colors`}
                />
              </button>
            ))}
            {rating > 0 && (
              <span className='ml-2 text-sm text-gray-600'>
                {rating} star{rating !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Review Title
          </label>
          <input
            type='text'
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder='Summarize your experience'
            className='w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent'
            required
          />
        </div>

        {/* Content */}
        <div>
          <label className='block text-sm font-medium text-gray-700 mb-2'>
            Review
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder='Tell others about your experience with this app...'
            rows={4}
            className='w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent'
            required
          />
        </div>

        {/* Submit Button */}
        <div className='flex justify-end'>
          <button
            type='submit'
            disabled={
              rating === 0 ?? (!title.trim() || !content.trim() || isSubmitting)
            }
            className='btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            {isSubmitting ? (
              <>
                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className='w-4 h-4' />
                <span>Submit Review</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
