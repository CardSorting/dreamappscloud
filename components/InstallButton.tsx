'use client';

import { DjangoAIModel } from '@/lib/djangoSchema';
import { AlertCircle, Check, Download } from 'lucide-react';
import { useState } from 'react';
import AppInstallation from './AppInstallation';

interface InstallButtonProps {
  app: DjangoAIModel;
  onInstall?: (appId: string) => void;
  onUninstall?: (appId: string) => void;
  isInstalled?: boolean;
  isDownloading?: boolean;
}

export default function InstallButton({
  app,
  onInstall,
  onUninstall,
  isInstalled = false,
  isDownloading = false,
}: InstallButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [showInstallation, setShowInstallation] = useState(false);
  const [installProgress, setInstallProgress] = useState(0);
  const [isInstalling, setIsInstalling] = useState(false);

  const handleInstall = async () => {
    setShowInstallation(true);
  };

  const handleUninstall = () => {
    setShowConfirm(true);
  };

  const confirmUninstall = () => {
    setShowConfirm(false);
    onUninstall?.(app.id);
  };

  if (isInstalling) {
    return (
      <div className='flex items-center space-x-2'>
        <div className='w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin'></div>
        <span className='text-sm text-primary-600'>
          Installing... {Math.round(installProgress)}%
        </span>
      </div>
    );
  }

  if (isInstalled) {
    return (
      <>
        <button
          onClick={handleUninstall}
          className='btn-secondary flex items-center space-x-2'
        >
          <Check className='w-4 h-4' />
          <span>Installed</span>
        </button>

        {showConfirm && (
          <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
            <div className='bg-white rounded-lg p-6 max-w-md w-full'>
              <div className='flex items-center space-x-3 mb-4'>
                <div className='w-10 h-10 bg-red-100 rounded-full flex items-center justify-center'>
                  <AlertCircle className='w-5 h-5 text-red-600' />
                </div>
                <div>
                  <h3 className='text-lg font-semibold text-gray-900'>
                    Uninstall App
                  </h3>
                  <p className='text-sm text-gray-600'>
                    Are you sure you want to uninstall {app.name}?
                  </p>
                </div>
              </div>
              <div className='flex space-x-3'>
                <button
                  onClick={confirmUninstall}
                  className='flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors'
                >
                  Uninstall
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className='flex-1 btn-secondary'
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <button
        onClick={handleInstall}
        className='btn-primary flex items-center space-x-2'
      >
        <Download className='w-4 h-4' />
        <span>Download</span>
      </button>

      {showInstallation && (
        <AppInstallation
          app={app}
          onClose={() => {
            setShowInstallation(false);
            onInstall?.(app.id);
          }}
        />
      )}
    </>
  );
}
