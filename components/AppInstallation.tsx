'use client';

import { DjangoAIModel } from '@/lib/djangoSchema';
import { Check, Download, Laptop, Smartphone, Tablet, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface AppInstallationProps {
  app: DjangoAIModel;
  onClose: () => void;
}

export default function AppInstallation({
  app,
  onClose,
}: AppInstallationProps) {
  const [step, setStep] = useState<
    'device' | 'download' | 'install' | 'complete'
  >('device');
  const [selectedDevice, setSelectedDevice] = useState<
    'phone' | 'tablet' | 'desktop'
  >('phone');
  const [progress, setProgress] = useState(0);
  const [isInstalling, setIsInstalling] = useState(false);

  const devices = [
    {
      id: 'phone',
      name: 'iPhone 15 Pro',
      icon: Smartphone,
      size: '6.1"',
      storage: '128GB',
    },
    {
      id: 'tablet',
      name: 'iPad Pro',
      icon: Tablet,
      size: '12.9"',
      storage: '256GB',
    },
    {
      id: 'desktop',
      name: 'MacBook Pro',
      icon: Laptop,
      size: '14"',
      storage: '512GB',
    },
  ];

  const selectedDeviceInfo = devices.find(d => d.id === selectedDevice);

  useEffect(() => {
    if (step === 'download' || step === 'install') {
      setIsInstalling(true);
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsInstalling(false);
            if (step === 'download') {
              setStep('install');
              setProgress(0);
            } else {
              setStep('complete');
            }
            return 100;
          }
          return prev + Math.random() * 15;
        });
      }, 200);
    }
  }, [step]);

  const handleStartInstallation = () => {
    setStep('download');
  };

  const getStepTitle = () => {
    switch (step) {
      case 'device':
        return 'Select Device';
      case 'download':
        return 'Downloading...';
      case 'install':
        return 'Installing...';
      case 'complete':
        return 'Installation Complete';
      default:
        return '';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'device':
        return 'Choose the device where you want to install this app';
      case 'download':
        return `Downloading ${app.name} to your ${selectedDeviceInfo?.name}`;
      case 'install':
        return `Installing ${app.name} on your ${selectedDeviceInfo?.name}`;
      case 'complete':
        return `${app.name} has been successfully installed on your ${selectedDeviceInfo?.name}`;
      default:
        return '';
    }
  };

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto'>
        <div className='p-6'>
          {/* Header */}
          <div className='flex items-center justify-between mb-6'>
            <div>
              <h2 className='text-xl font-bold text-gray-900'>
                {getStepTitle()}
              </h2>
              <p className='text-sm text-gray-600 mt-1'>
                {getStepDescription()}
              </p>
            </div>
            <button
              onClick={onClose}
              className='p-2 text-gray-400 hover:text-gray-600 transition-colors'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          {/* App Info */}
          <div className='flex items-center space-x-4 p-4 bg-gray-50 rounded-lg mb-6'>
            <div className='relative w-16 h-16 rounded-xl overflow-hidden'>
              <img
                src={
                  app.images && app.images[0] && app.images[0].trim()
                    ? app.images[0]
                    : '/placeholder-icon.png'
                }
                alt={app.name}
                className='w-full h-full object-cover'
              />
            </div>
            <div className='flex-1'>
              <h3 className='font-semibold text-gray-900'>{app.name}</h3>
              <p className='text-sm text-gray-600'>{app.creator}</p>
              <p className='text-sm text-gray-500'>{app.size}</p>
            </div>
            <div className='text-right'>
              <span className='text-green-600 font-semibold'>Free</span>
            </div>
          </div>

          {/* Device Selection */}
          {step === 'device' && (
            <div className='space-y-4'>
              <h3 className='font-semibold text-gray-900'>Available Devices</h3>
              {devices.map(device => {
                const Icon = device.icon;
                return (
                  <button
                    key={device.id}
                    onClick={() => setSelectedDevice(device.id as any)}
                    className={`w-full p-4 border rounded-lg text-left transition-colors ${
                      selectedDevice === device.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className='flex items-center space-x-3'>
                      <Icon className='w-6 h-6 text-gray-600' />
                      <div className='flex-1'>
                        <div className='font-medium text-gray-900'>
                          {device.name}
                        </div>
                        <div className='text-sm text-gray-600'>
                          {device.size} • {device.storage}
                        </div>
                      </div>
                      {selectedDevice === device.id && (
                        <div className='w-5 h-5 bg-primary-600 rounded-full flex items-center justify-center'>
                          <Check className='w-3 h-3 text-white' />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Download/Install Progress */}
          {(step === 'download' || step === 'install') && (
            <div className='space-y-6'>
              <div className='text-center'>
                <div className='w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                  {isInstalling ? (
                    <div className='w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin'></div>
                  ) : (
                    <Download className='w-8 h-8 text-primary-600' />
                  )}
                </div>
                <h3 className='font-semibold text-gray-900 mb-2'>
                  {step === 'download' ? 'Downloading...' : 'Installing...'}
                </h3>
                <p className='text-sm text-gray-600'>
                  {step === 'download'
                    ? `Downloading ${app.name} to your ${selectedDeviceInfo?.name}`
                    : `Installing ${app.name} on your ${selectedDeviceInfo?.name}`}
                </p>
              </div>

              <div className='space-y-2'>
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-600'>Progress</span>
                  <span className='text-gray-900'>{Math.round(progress)}%</span>
                </div>
                <div className='w-full bg-gray-200 rounded-full h-2'>
                  <div
                    className='bg-primary-600 h-2 rounded-full transition-all duration-300'
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <div className='text-center text-sm text-gray-500'>
                {step === 'download'
                  ? 'This may take a few minutes depending on your connection'
                  : 'Almost done! Setting up the app...'}
              </div>
            </div>
          )}

          {/* Installation Complete */}
          {step === 'complete' && (
            <div className='text-center space-y-6'>
              <div className='w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto'>
                <Check className='w-8 h-8 text-green-600' />
              </div>
              <div>
                <h3 className='font-semibold text-gray-900 mb-2'>
                  Installation Complete!
                </h3>
                <p className='text-sm text-gray-600'>
                  {app.name} has been successfully installed on your{' '}
                  {selectedDeviceInfo?.name}
                </p>
              </div>
              <div className='space-y-3'>
                <button onClick={onClose} className='w-full btn-primary'>
                  Open App
                </button>
                <button onClick={onClose} className='w-full btn-secondary'>
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          {step === 'device' && (
            <div className='flex space-x-3 mt-6'>
              <button onClick={onClose} className='flex-1 btn-secondary'>
                Cancel
              </button>
              <button
                onClick={handleStartInstallation}
                className='flex-1 btn-primary'
              >
                Install
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
