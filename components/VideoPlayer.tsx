'use client';

import { useVideoCache } from '@/lib/useVideoCache';
import { useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
  alt: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  playsInline?: boolean;
  controls?: boolean;
  poster?: string;
  style?: React.CSSProperties;
}

export default function VideoPlayer({
  src,
  alt,
  className = '',
  autoPlay = false,
  loop = true,
  muted = true,
  playsInline = true,
  controls = false,
  poster,
  style,
}: VideoPlayerProps) {
  const { videoSrc, isLoading, error } = useVideoCache(src);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isMuted, setIsMuted] = useState(muted);
  const [videoRef, setVideoRef] = useState<HTMLVideoElement | null>(null);

  const handlePlayPause = () => {
    if (videoRef) {
      if (isPlaying) {
        videoRef.pause();
      } else {
        videoRef.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef) {
      videoRef.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (isLoading) {
    return (
      <div
        className={`${className} bg-gray-200 animate-pulse flex items-center justify-center`}
      >
        <div className='text-gray-500 text-sm'>Loading video...</div>
      </div>
    );
  }

  if (error ?? !videoSrc) {
    return (
      <div
        className={`${className} bg-gray-200 flex items-center justify-center`}
      >
        <div className='text-gray-500 text-sm'>Video unavailable</div>
      </div>
    );
  }

  return (
    <div className={`relative group ${className}`}>
      <video
        ref={setVideoRef}
        src={videoSrc}
        className='w-full h-full object-cover'
        style={style}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline={playsInline}
        controls={controls}
        poster={poster}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={() => {
          if (autoPlay && videoRef) {
            videoRef.play().catch(console.error);
          }
        }}
      />

      {/* Custom controls overlay (only show if controls is false) */}
      {!controls && (
        <div className='absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-black/20'>
          <div className='flex items-center space-x-2'>
            <button
              onClick={handlePlayPause}
              className='p-2 bg-white/80 hover:bg-white rounded-full transition-colors duration-200'
            >
              {isPlaying ? (
                <Pause className='w-4 h-4 text-gray-800' />
              ) : (
                <Play className='w-4 h-4 text-gray-800' />
              )}
            </button>

            <button
              onClick={handleMuteToggle}
              className='p-2 bg-white/80 hover:bg-white rounded-full transition-colors duration-200'
            >
              {isMuted ? (
                <VolumeX className='w-4 h-4 text-gray-800' />
              ) : (
                <Volume2 className='w-4 h-4 text-gray-800' />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
