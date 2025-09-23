'use client';

import { useSession } from '@/lib/useSession';
import {
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function SignInPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [systemStatus, setSystemStatus] = useState<
    'checking' | 'ready' | 'error'
  >('checking');

  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') ?? '/';
  const { signIn, user, status } = useSession();

  // Check system status and admin setup requirements
  useEffect(() => {
    const checkSystemStatus = async () => {
      try {
        setSystemStatus('checking');

        // Check Django backend health
        const healthResponse = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/v1/health/`
        );

        if (!healthResponse.ok) {
          setSystemStatus('error');
          setError(
            'Django backend is not available. Please check if the server is running.'
          );
          return;
        }

        // Check if admin setup is needed
        const setupResponse = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/setup/check/`
        );

        if (setupResponse.ok) {
          const setupData = await setupResponse.json();
          if (setupData.needsSetup) {
            setNeedsAdminSetup(true);
            // If trying to access admin and setup is needed, redirect to setup
            if (callbackUrl.startsWith('/admin')) {
              router.push('/admin-setup');
              return;
            }
          }
        }

        setSystemStatus('ready');
      } catch (error) {
        console.error('System status check failed:', error);
        setSystemStatus('error');
        setError(
          'Unable to connect to Django backend. Please check your connection.'
        );
      }
    };

    checkSystemStatus();
  }, [callbackUrl, router]);

  // Redirect if already authenticated
  useEffect(() => {
    if (status === 'authenticated' && user) {
      // Check admin access for authenticated users
      const checkAdminAccess = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/auth/check-admin-access/`,
            {
              credentials: 'include',
            }
          );

          if (response.ok) {
            const data = await response.json();
            if (data.hasAdminAccess && callbackUrl.startsWith('/admin')) {
              router.push(callbackUrl);
            } else if (data.hasAdminAccess && callbackUrl === '/') {
              router.push('/admin');
            } else {
              router.push(callbackUrl);
            }
          } else {
            router.push(callbackUrl);
          }
        } catch (error) {
          console.warn('Could not check admin access:', error);
          router.push(callbackUrl);
        }
      };

      checkAdminAccess();
    }
  }, [status, user, callbackUrl, router]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    // Validate inputs
    if (!username.trim()) {
      setError('Username is required');
      setIsLoading(false);
      return;
    }

    if (!password.trim()) {
      setError('Password is required');
      setIsLoading(false);
      return;
    }

    try {
      const result = await signIn(username.trim(), password);

      if (result.success) {
        setSuccess('Sign in successful! Redirecting...');

        // Check admin access after successful sign in
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/auth/check-admin-access/`,
            {
              credentials: 'include',
            }
          );

          if (response.ok) {
            const data = await response.json();
            if (data.hasAdminAccess && callbackUrl.startsWith('/admin')) {
              router.push(callbackUrl);
            } else if (data.hasAdminAccess && callbackUrl === '/') {
              router.push('/admin');
            } else {
              router.push(callbackUrl);
            }
          } else {
            router.push(callbackUrl);
          }
        } catch (error) {
          console.warn('Could not check admin access:', error);
          router.push(callbackUrl);
        }
      } else {
        setError(
          result.error ?? 'Sign in failed. Please check your credentials.'
        );
      }
    } catch (error) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Sign in error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = () => {
    setUsername('demo');
    setPassword('demo123');
    setError('');
    setSuccess('Demo credentials filled. Click "Sign In" to continue.');
  };

  if (systemStatus === 'checking') {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <Loader2 className='h-8 w-8 animate-spin mx-auto text-blue-600 mb-4' />
          <p className='text-gray-600'>Checking system status...</p>
        </div>
      </div>
    );
  }

  if (systemStatus === 'error') {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
        <div className='bg-white rounded-xl shadow-lg w-full max-w-md p-6'>
          <div className='text-center'>
            <AlertCircle className='h-12 w-12 text-red-500 mx-auto mb-4' />
            <h1 className='text-xl font-bold text-gray-900 mb-2'>
              System Unavailable
            </h1>
            <p className='text-gray-600 mb-4'>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className='bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8'>
      <div className='bg-white rounded-2xl shadow-xl w-full max-w-md'>
        {/* Header */}
        <div className='px-8 pt-8 pb-6'>
          <div className='text-center'>
            <div className='mx-auto h-12 w-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mb-4'>
              <User className='h-6 w-6 text-white' />
            </div>
            <h1 className='text-2xl font-bold text-gray-900'>Welcome back</h1>
            <p className='text-gray-600 mt-2'>
              Sign in to your DreamBees Art account
            </p>
          </div>
        </div>

        {/* Form */}
        <div className='px-8 pb-8'>
          {error && (
            <div className='mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start'>
              <AlertCircle className='h-5 w-5 mr-2 mt-0.5 flex-shrink-0' />
              <span className='text-sm'>{error}</span>
            </div>
          )}

          {success && (
            <div className='mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-start'>
              <CheckCircle className='h-5 w-5 mr-2 mt-0.5 flex-shrink-0' />
              <span className='text-sm'>{success}</span>
            </div>
          )}

          <form onSubmit={handleSignIn} className='space-y-6'>
            {/* Username Field */}
            <div>
              <label
                htmlFor='username'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Username
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <User className='h-5 w-5 text-gray-400' />
                </div>
                <input
                  id='username'
                  type='text'
                  placeholder='Enter your username'
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  className='block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor='password'
                className='block text-sm font-medium text-gray-700 mb-2'
              >
                Password
              </label>
              <div className='relative'>
                <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                  <Lock className='h-5 w-5 text-gray-400' />
                </div>
                <input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  placeholder='Enter your password'
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className='block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors'
                />
                <button
                  type='button'
                  className='absolute inset-y-0 right-0 pr-3 flex items-center'
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className='h-5 w-5 text-gray-400 hover:text-gray-600' />
                  ) : (
                    <Eye className='h-5 w-5 text-gray-400 hover:text-gray-600' />
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type='submit'
              disabled={isLoading}
              className='w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center'
            >
              {isLoading ? (
                <>
                  <Loader2 className='h-5 w-5 animate-spin mr-2' />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Demo Credentials */}
          <div className='mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200'>
            <h3 className='text-sm font-medium text-blue-900 mb-2'>
              Demo Account
            </h3>
            <p className='text-sm text-blue-800 mb-3'>
              Use these credentials to test the system:
            </p>
            <div className='text-sm text-blue-700 space-y-1'>
              <div>
                <strong>Username:</strong> demo
              </div>
              <div>
                <strong>Password:</strong> demo123
              </div>
            </div>
            <button
              onClick={handleDemoSignIn}
              className='mt-3 text-sm text-blue-600 hover:text-blue-500 font-medium'
            >
              Fill demo credentials →
            </button>
          </div>

          {/* Admin Setup Notice */}
          {needsAdminSetup && (
            <div className='mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200'>
              <h3 className='text-sm font-medium text-amber-900 mb-2'>
                Admin Setup Required
              </h3>
              <p className='text-sm text-amber-800 mb-3'>
                The system needs to be configured with an admin user before
                accessing the admin panel.
              </p>
              <Link
                href='/admin-setup'
                className='text-sm text-amber-600 hover:text-amber-500 font-medium'
              >
                Go to Admin Setup →
              </Link>
            </div>
          )}

          {/* Sign Up Link */}
          <div className='mt-6 text-center'>
            <p className='text-sm text-gray-600'>
              Don&apos;t have an account?{' '}
              <Link
                href='/auth/signup'
                className='font-medium text-blue-600 hover:text-blue-500 transition-colors'
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
