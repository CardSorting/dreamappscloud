import AIModelsClient from '@/app/ai-models/AIModelsClient';
import { AIModelsPageSkeleton } from '@/components/LoadingSkeleton';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'AI Models - DreamFast',
  description:
    'Discover AI models for image generation powered by Django backend with Stable Diffusion, SDXL, and V-prediction architectures.',
  keywords:
    'AI models, Stable Diffusion, SDXL, V-prediction, LORA, Checkpoint, Django backend, image generation',
};

export default function AIModelsPage() {
  return (
    <div className='min-h-screen bg-gray-50'>
      <div className='bg-gradient-to-r from-purple-600 to-blue-600 text-white'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
          <div className='text-center'>
            <h1 className='text-4xl font-bold mb-4'>AI Models</h1>
            <p className='text-xl text-purple-100 max-w-3xl mx-auto'>
              Discover AI models powered by for image generation, style
              transfer, and creative applications. Featuring Stable Diffusion,
              SDXL, and V-prediction architectures with Waifu2x enhancement.
            </p>
          </div>
        </div>
      </div>

      <Suspense fallback={<AIModelsPageSkeleton />}>
        <AIModelsClient />
      </Suspense>
    </div>
  );
}
