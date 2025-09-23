'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { djangoRbacClient } from '@/lib/djangoRbacClient';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Loader2,
  Shield,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface SetupStatus {
  needsSetup: boolean;
  message: string;
  superAdmins?: number;
}

export default function AdminAuthPage() {
  const [setupStatus, setSetupStatus] = useState<SetupStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const router = useRouter();

  useEffect(() => {
    checkSetupStatus();
    // Trigger fade-in animation after component mounts
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const checkSetupStatus = async () => {
    try {
      // Add a small delay for smoother transition
      await new Promise(resolve => setTimeout(resolve, 500));
      // Call Django RBAC API instead of local API
      const response = await djangoRbacClient.checkSystemSetup();

      if (response.success && response.data) {
        setSetupStatus({
          needsSetup: response.data.needsSetup,
          message: response.data.needsSetup
            ? 'System needs setup'
            : 'System is ready',
          superAdmins: response.data.needsSetup ? 0 : 1, // Assume 1 if not needed
        });
      } else {
        throw new Error(response.error ?? 'Failed to check setup status');
      }
    } catch (error: unknown) {
      setError(
        error instanceof Error ? error.message : 'Failed to check setup status'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateSuperAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setIsCreating(false);
      return;
    }

    try {
      // Call Django RBAC API instead of local API
      const response = await djangoRbacClient.createSuperAdmin({
        username: formData.name,
        email: formData.email,
        password: formData.password,
      });

      if (response.success && response.data) {
        setSuccess(
          'Super admin created successfully! Redirecting to sign in...'
        );
        setTimeout(() => {
          router.push('/auth/signin');
        }, 1500);
      } else {
        setError(response.error ?? 'Failed to create super admin');
      }
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : 'Network error. Please try again.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100'>
        <div
          className={`text-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
        >
          <div className='relative'>
            <div className='animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto'></div>
            <div className='absolute inset-0 flex items-center justify-center'>
              <Shield className='h-6 w-6 text-blue-600 animate-pulse' />
            </div>
          </div>
          <div className='mt-6 space-y-2'>
            <p className='text-lg font-medium text-gray-700'>
              Initializing Admin Setup
            </p>
            <p className='text-sm text-gray-500'>Checking system status...</p>
            <div className='flex justify-center space-x-1 mt-4'>
              <div className='w-2 h-2 bg-blue-600 rounded-full animate-bounce'></div>
              <div
                className='w-2 h-2 bg-blue-600 rounded-full animate-bounce'
                style={{ animationDelay: '0.1s' }}
              ></div>
              <div
                className='w-2 h-2 bg-blue-600 rounded-full animate-bounce'
                style={{ animationDelay: '0.2s' }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!setupStatus?.needsSetup) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8'>
        <Card
          className={`w-full max-w-md transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}
        >
          <CardHeader className='space-y-1'>
            <div className='flex items-center justify-center'>
              <div className='relative'>
                <CheckCircle className='h-12 w-12 text-green-500 animate-pulse' />
                <div className='absolute inset-0 rounded-full bg-green-100 animate-ping opacity-20'></div>
              </div>
            </div>
            <CardTitle className='text-2xl font-bold text-center bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent'>
              Admin System Ready
            </CardTitle>
            <CardDescription className='text-center text-gray-600'>
              The admin system is already set up and ready to use
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Alert className='border-green-200 bg-green-50 animate-fade-in'>
              <CheckCircle className='h-4 w-4 text-green-600' />
              <AlertDescription className='text-green-800'>
                {setupStatus?.superAdmins} super admin(s) already exist in the
                system.
              </AlertDescription>
            </Alert>

            <div className='space-y-3'>
              <Button
                asChild
                className='w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 transition-all duration-200 transform hover:scale-105'
              >
                <Link
                  href='/auth/signin'
                  className='flex items-center justify-center'
                >
                  <Sparkles className='mr-2 h-4 w-4' />
                  Sign in to Admin Panel
                </Link>
              </Button>
              <Button
                variant='outline'
                asChild
                className='w-full hover:bg-gray-50 transition-all duration-200'
              >
                <Link href='/' className='flex items-center justify-center'>
                  <ArrowLeft className='mr-2 h-4 w-4' />
                  Back to Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8'>
      <Card
        className={`w-full max-w-md transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'}`}
      >
        <CardHeader className='space-y-1'>
          <div className='flex items-center justify-center'>
            <div className='relative'>
              <Shield className='h-12 w-12 text-blue-500 animate-pulse' />
              <div className='absolute inset-0 rounded-full bg-blue-100 animate-ping opacity-20'></div>
            </div>
          </div>
          <CardTitle className='text-2xl font-bold text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'>
            Admin Setup Required
          </CardTitle>
          <CardDescription className='text-center text-gray-600'>
            Create the first super admin account to access the admin panel
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Alert className='border-blue-200 bg-blue-50 animate-fade-in'>
            <AlertTriangle className='h-4 w-4 text-blue-600' />
            <AlertDescription className='text-blue-800'>
              No admin users exist yet. Create the first super admin to get
              started.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant='destructive' className='animate-fade-in'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className='border-green-200 bg-green-50 animate-fade-in'>
              <CheckCircle className='h-4 w-4 text-green-600' />
              <AlertDescription className='text-green-800'>
                {success}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleCreateSuperAdmin} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='name'>Full Name</Label>
              <Input
                id='name'
                type='text'
                placeholder='Super Admin'
                value={formData.name}
                onChange={e =>
                  setFormData(prev => ({ ...prev, name: e.target.value }))
                }
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email Address</Label>
              <Input
                id='email'
                type='email'
                placeholder='admin@example.com'
                value={formData.email}
                onChange={e =>
                  setFormData(prev => ({ ...prev, email: e.target.value }))
                }
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='password'>Password</Label>
              <Input
                id='password'
                type='password'
                placeholder='Enter a strong password'
                value={formData.password}
                onChange={e =>
                  setFormData(prev => ({ ...prev, password: e.target.value }))
                }
                required
                minLength={8}
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='confirmPassword'>Confirm Password</Label>
              <Input
                id='confirmPassword'
                type='password'
                placeholder='Confirm your password'
                value={formData.confirmPassword}
                onChange={e =>
                  setFormData(prev => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                required
                minLength={8}
              />
            </div>
            <Button
              type='submit'
              className='w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:opacity-70'
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  Creating Super Admin...
                </>
              ) : (
                <>
                  <UserPlus className='mr-2 h-4 w-4' />
                  Create Super Admin
                </>
              )}
            </Button>
          </form>

          <Separator />

          <div className='text-center'>
            <Button
              variant='outline'
              asChild
              className='w-full hover:bg-gray-50 transition-all duration-200'
            >
              <Link href='/' className='flex items-center justify-center'>
                <ArrowLeft className='mr-2 h-4 w-4' />
                Back to Home
              </Link>
            </Button>
          </div>

          <div className='text-xs text-gray-500 bg-gray-50 p-3 rounded-md'>
            <strong>Security Note:</strong> This super admin account will have
            full access to the entire system including user management, system
            settings, and all administrative functions.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
