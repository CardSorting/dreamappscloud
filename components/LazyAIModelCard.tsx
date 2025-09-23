'use client';

import { useEffect, useRef, useState } from 'react';
import AIModelCard from './AIModelCard';
import { AIModelCardSkeleton } from './LoadingSkeleton';

interface LazyAIModelCardProps {
  model: {
    id: string;
    slug: string;
    name: string;
    creator: string;
    category: string;
    rating: number;
    ratingCount: number;
    favoriteCount: number;
    images: string[];
    description: string;
    version: string;
    tags: string[];
    modelType: string;
    trainedWords: string[];
    baseModel: string;
    nsfw: boolean;
  };
  variant?: 'default' | 'compact' | 'featured';
}

export default function LazyAIModelCard({
  model,
  variant = 'default',
}: LazyAIModelCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          setIsVisible(true);
          // Add a small delay to show skeleton briefly
          setTimeout(() => {
            setHasLoaded(true);
          }, 300);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px', // Start loading when card is 50px away from viewport
      }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <div ref={cardRef} className='h-full'>
      {!hasLoaded ? (
        <AIModelCardSkeleton />
      ) : (
        <AIModelCard model={model} variant={variant} />
      )}
    </div>
  );
}
