'use client';

import Link from 'next/link';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center px-4'>
      <div className='max-w-md w-full text-center'>
        <div className='text-8xl mb-6'>📱</div>
        <h1 className='text-4xl font-bold text-gray-900 mb-4'>404</h1>
        <h2 className='text-xl font-semibold text-gray-700 mb-2'>
          App Not Found
        </h2>
        <p className='text-gray-600 mb-8'>
          Sorry, we couldn&apos;t find the app you're looking for. It might have
          been removed or the link might be incorrect.
        </p>

        <div className='space-y-4'>
          <Link
            href='/'
            className='btn-primary w-full flex items-center justify-center space-x-2'
          >
            <Home className='w-4 h-4' />
            <span>Go Home</span>
          </Link>

          <div className='flex space-x-4'>
            <Link
              href='/categories'
              className='btn-secondary flex-1 flex items-center justify-center space-x-2'
            >
              <Search className='w-4 h-4' />
              <span>Browse Apps</span>
            </Link>

            <button
              onClick={() => window.history.back()}
              className='btn-secondary flex-1 flex items-center justify-center space-x-2'
            >
              <ArrowLeft className='w-4 h-4' />
              <span>Go Back</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
