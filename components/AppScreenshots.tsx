'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

interface AppScreenshotsProps {
  screenshots: string[]
  appName: string
}

export default function AppScreenshots({ screenshots, appName }: AppScreenshotsProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const nextScreenshot = () => {
    setSelectedIndex((prev) => (prev + 1) % screenshots.length)
  }

  const prevScreenshot = () => {
    setSelectedIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)
  }

  const openModal = (index: number) => {
    setSelectedIndex(index)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
  }

  return (
    <>
      <div className="w-full">
        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
          <div className="w-1 h-6 bg-emerald-500 rounded-full mr-3"></div>
          Screenshots
        </h2>
        
        {/* Main Screenshot */}
        <div className="relative mb-6">
          <div 
            className="relative aspect-[9/16] max-w-xs mx-auto sm:max-w-sm lg:max-w-md rounded-3xl overflow-hidden cursor-pointer group shadow-xl hover:shadow-2xl transition-all duration-300"
            onClick={() => openModal(selectedIndex)}
          >
            <Image
              src={screenshots[selectedIndex] && screenshots[selectedIndex].trim() ? screenshots[selectedIndex] : '/placeholder-screenshot.png'}
              alt={`${appName} screenshot ${selectedIndex + 1}`}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-200"
            />
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="bg-white bg-opacity-90 rounded-full p-2">
                  <svg className="w-6 h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Arrows */}
          {screenshots.length > 1 && (
            <>
              <button
                onClick={prevScreenshot}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition-all duration-200"
              >
                <ChevronLeft className="w-5 h-5 text-gray-800" />
              </button>
              <button
                onClick={nextScreenshot}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition-all duration-200"
              >
                <ChevronRight className="w-5 h-5 text-gray-800" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail Strip */}
        {screenshots.length > 1 && (
          <div className="flex space-x-4 overflow-x-auto pb-2 justify-center lg:justify-start">
            {screenshots.map((screenshot, index) => (
              <button
                key={index}
                onClick={() => setSelectedIndex(index)}
                className={`relative w-16 h-28 sm:w-20 sm:h-36 lg:w-24 lg:h-40 rounded-2xl overflow-hidden flex-shrink-0 transition-all duration-300 ${
                  index === selectedIndex
                    ? 'ring-3 ring-emerald-500 scale-110 shadow-lg'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
              >
                <Image
                  src={screenshot}
                  alt={`${appName} thumbnail ${index + 1}`}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-lg"
            >
              <X className="w-6 h-6 text-gray-800" />
            </button>

            <div className="relative">
              <Image
                src={screenshots[selectedIndex] && screenshots[selectedIndex].trim() ? screenshots[selectedIndex] : '/placeholder-screenshot.png'}
                alt={`${appName} screenshot ${selectedIndex + 1}`}
                width={800}
                height={600}
                className="rounded-lg"
              />

              {screenshots.length > 1 && (
                <>
                  <button
                    onClick={prevScreenshot}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-3 shadow-lg"
                  >
                    <ChevronLeft className="w-6 h-6 text-gray-800" />
                  </button>
                  <button
                    onClick={nextScreenshot}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-3 shadow-lg"
                  >
                    <ChevronRight className="w-6 h-6 text-gray-800" />
                  </button>
                </>
              )}
            </div>

            <div className="text-center mt-4">
              <p className="text-white text-sm">
                {selectedIndex + 1} of {screenshots.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
