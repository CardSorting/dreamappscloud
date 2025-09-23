'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import CachedImage from './CachedImage';
import { ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import VideoPlayer from './VideoPlayer';

const isVideoUrl = (url?: string) => {
  if (!url ?? !url.trim()) {
    return false;
  }

  const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv'];
  const lowercaseUrl = url.toLowerCase();

  return videoExtensions.some(ext => lowercaseUrl.includes(ext));
};

interface ScreenshotCarouselProps {
  screenshots: string[];
  appName: string;
}

export default function ScreenshotCarousel({
  screenshots,
  appName,
}: ScreenshotCarouselProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
  };

  const nextLightbox = () => {
    setLightboxIndex(prev => (prev + 1) % screenshots.length);
  };

  const prevLightbox = () => {
    setLightboxIndex(
      prev => (prev - 1 + screenshots.length) % screenshots.length
    );
  };

  const nextCarousel = () => {
    if (carouselRef.current) {
      const scrollAmount = carouselRef.current.clientWidth;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const prevCarousel = () => {
    if (carouselRef.current) {
      const scrollAmount = carouselRef.current.clientWidth;
      carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    }
  };

  if (screenshots.length === 0) return null;

  return (
    <>
      {/* Thumbnail Carousel */}
      <div className='bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6'>
        <div className='flex items-center justify-between mb-4'>
          <h2 className='text-xl font-bold text-gray-900 flex items-center'>
            <div className='w-1 h-6 bg-emerald-500 rounded-full mr-3'></div>
            Screenshots
          </h2>
          <div className='flex items-center space-x-2'>
            <button
              onClick={prevCarousel}
              className='p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200'
            >
              <ChevronLeft className='w-5 h-5' />
            </button>
            <button
              onClick={nextCarousel}
              className='p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200'
            >
              <ChevronRight className='w-5 h-5' />
            </button>
          </div>
        </div>

        <div className='relative'>
          <div
            ref={carouselRef}
            className='flex space-x-4 overflow-x-auto scrollbar-hide pb-2'
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {screenshots.map((screenshot, index) => (
              <div
                key={index}
                className='relative w-32 h-56 sm:w-40 sm:h-72 lg:w-48 lg:h-80 rounded-2xl overflow-hidden flex-shrink-0 cursor-pointer group shadow-lg hover:shadow-xl transition-all duration-300'
                onClick={() => openLightbox(index)}
              >
                {isVideoUrl(screenshot) ? (
                  <VideoPlayer
                    src={screenshot}
                    alt={`${appName} screenshot ${index + 1}`}
                    className='w-full h-full group-hover:scale-105 transition-transform duration-300'
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                ) : (
                  <CachedImage
                    src={screenshot}
                    alt={`${appName} screenshot ${index + 1}`}
                    fill
                    className='object-cover group-hover:scale-105 transition-transform duration-300'
                  />
                )}

                {/* Hover Overlay */}
                <div className='absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center'>
                  <div className='opacity-0 group-hover:opacity-100 transition-opacity duration-300'>
                    <div className='bg-white/90 backdrop-blur-sm rounded-full p-3'>
                      <Maximize2 className='w-6 h-6 text-gray-800' />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className='fixed top-16 left-0 right-0 bottom-0 bg-black/90 backdrop-blur-sm z-40 flex items-center justify-center p-4'>
          <div className='relative max-w-7xl max-h-full w-full flex flex-col items-center justify-center'>
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className='absolute top-2 right-2 z-10 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 transition-all duration-200'
            >
              <X className='w-6 h-6 text-white' />
            </button>

            {/* Main Image/Video */}
            <div className='relative'>
              {isVideoUrl(screenshots[lightboxIndex]) ? (
                <VideoPlayer
                  src={screenshots[lightboxIndex] ?? ''}
                  alt={`${appName} screenshot ${lightboxIndex + 1}`}
                  className='rounded-2xl shadow-2xl max-w-full max-h-[50vh] object-contain'
                  style={{
                    display: 'block',
                    margin: '0 auto',
                    maxHeight: '50vh',
                    maxWidth: '100%',
                  }}
                  autoPlay
                  loop
                  muted
                  playsInline
                  controls
                />
              ) : (
                <img
                  src={
                    screenshots[lightboxIndex] &&
                    screenshots[lightboxIndex].trim()
                      ? screenshots[lightboxIndex]
                      : '/placeholder-screenshot.png'
                  }
                  alt={`${appName} screenshot ${lightboxIndex + 1}`}
                  className='rounded-2xl shadow-2xl max-w-full max-h-[50vh] object-contain'
                  style={{ display: 'block', margin: '0 auto' }}
                  onError={e => {
                    e.currentTarget.src = '/placeholder-screenshot.png';
                  }}
                />
              )}

              {/* Navigation Arrows */}
              {screenshots.length > 1 && (
                <>
                  <button
                    onClick={prevLightbox}
                    className='absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 transition-all duration-200'
                  >
                    <ChevronLeft className='w-6 h-6 text-white' />
                  </button>
                  <button
                    onClick={nextLightbox}
                    className='absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full p-3 transition-all duration-200'
                  >
                    <ChevronRight className='w-6 h-6 text-white' />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {screenshots.length > 1 && (
              <div className='flex justify-center mt-6 space-x-3'>
                {screenshots.map((screenshot, index) => (
                  <button
                    key={index}
                    onClick={() => setLightboxIndex(index)}
                    className={`relative w-12 h-16 rounded-lg overflow-hidden transition-all duration-200 ${
                      index === lightboxIndex
                        ? 'ring-2 ring-white scale-110'
                        : 'hover:scale-105 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {isVideoUrl(screenshot) ? (
                      <video
                        src={screenshot}
                        className='w-full h-full object-cover'
                        autoPlay
                        loop
                        muted
                        playsInline
                      />
                    ) : (
                      <CachedImage
                        src={screenshot}
                        alt={`${appName} thumbnail ${index + 1}`}
                        fill
                        className='object-cover'
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Image Counter */}
            <div className='text-center mt-4'>
              <p className='text-white/80 text-sm'>
                {lightboxIndex + 1} of {screenshots.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
