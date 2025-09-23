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
import { AlertTriangle, CheckCircle, Shield, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface SetupStatus {
  needsSetup: boolean;
  message: string;
  superAdmins?: number;
}

export default function AdminSetupPage() {
  const [setupStatus, setSetupStatus] = useState<SetupStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const router = useRouter();

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const checkSetupStatus = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/setup/check/`
      );
      const data = await response.json();
      setSetupStatus(data);
    } catch {
      setError('Failed to check setup status');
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
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_DJANGO_API_URL ?? 'http://localhost:8000'}/api/admin/setup/create-super-admin/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccess('Super admin created successfully! You can now sign in.');
        setTimeout(() => {
          router.push('/auth/signin');
        }, 2000);
      } else {
        setError(data.error ?? 'Failed to create super admin');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto'></div>
          <p className='mt-4 text-gray-600'>Checking system status...</p>
        </div>
      </div>
    );
  }

  if (!setupStatus?.needsSetup) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
        <Card className='w-full max-w-md'>
          <CardHeader className='space-y-1'>
            <div className='flex items-center justify-center'>
              <CheckCircle className='h-8 w-8 text-green-500' />
            </div>
            <CardTitle className='text-2xl font-bold text-center'>
              System Ready
            </CardTitle>
            <CardDescription className='text-center'>
              The admin system is already set up and ready to use
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <Alert className='border-green-200 bg-green-50'>
              <CheckCircle className='h-4 w-4 text-green-600' />
              <AlertDescription className='text-green-800'>
                {setupStatus?.superAdmins} super admin(s) already exist in the
                system.
              </AlertDescription>
            </Alert>

            <Button asChild className='w-full'>
              <a href='/auth/signin'>Sign in to Admin Panel</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <div className='flex items-center justify-center'>
            <Shield className='h-8 w-8 text-blue-500' />
          </div>
          <CardTitle className='text-2xl font-bold text-center'>
            Admin Setup
          </CardTitle>
          <CardDescription className='text-center'>
            Create the first super admin account to get started
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <Alert className='border-blue-200 bg-blue-50'>
            <AlertTriangle className='h-4 w-4 text-blue-600' />
            <AlertDescription className='text-blue-800'>
              This is a one-time setup process. The super admin will have full
              system access.
            </AlertDescription>
          </Alert>

          {error && (
            <Alert variant='destructive'>
              <AlertTriangle className='h-4 w-4' />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className='border-green-200 bg-green-50'>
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
            <Button type='submit' className='w-full' disabled={isCreating}>
              {isCreating ? (
                <>
                  <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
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
