'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Github, Mail, UserPlus } from 'lucide-react'
import Link from 'next/link'

export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [demoUserCreated, setDemoUserCreated] = useState(false)
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  // Check if system needs admin setup and redirect accordingly
  useEffect(() => {
    const checkSystemSetup = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/admin/setup/check/`)
        const data = await response.json()
        if (response.ok && data.needsSetup) {
          setNeedsAdminSetup(true)
          // If system needs setup and user is trying to access admin, redirect to setup
          if (callbackUrl.startsWith('/admin')) {
            router.push('/admin-setup')
            return
          }
        }
        // Note: We don't handle admin access attempts here anymore since middleware
        // now redirects admin routes to signin without callbackUrl for security
      } catch (error) {
        console.warn('Could not check system setup status:', error)
      }
    }
    checkSystemSetup()
  }, [callbackUrl, router])

  // Create demo user if it doesn't exist
  useEffect(() => {
    const createDemoUser = async () => {
      try {
        const response = await fetch('/api/auth/create-demo-user', {
          method: 'POST',
        })
        const data = await response.json()
        if (response.ok && data.message.includes('created')) {
          setDemoUserCreated(true)
        }
      } catch (error) {
        console.warn('Could not create demo user:', error)
      }
    }
    createDemoUser()
  }, [])

  // Handle OAuth redirect
  useEffect(() => {
    const handleOAuthRedirect = async () => {
      const oauthParam = searchParams.get('oauth')
      if (oauthParam === 'true') {
        // Check if user has admin access after OAuth sign-in
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/auth/check-admin-access/`)
          const data = await response.json()
          
          if (response.ok && data.hasAdminAccess) {
            // If callbackUrl is an admin route, redirect there; otherwise go to admin dashboard
            const isAdminCallback = callbackUrl.startsWith('/admin')
            router.push(isAdminCallback ? callbackUrl : '/admin')
          } else {
            router.push(callbackUrl)
          }
        } catch (error) {
          console.warn('Could not check admin access after OAuth, using default redirect:', error)
          router.push(callbackUrl)
        }
      }
    }
    
    handleOAuthRedirect()
  }, [searchParams, router, callbackUrl])

  const handleCredentialsSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Use NextAuth credentials provider which now authenticates against Django
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        // Provide more specific error messages based on the error type
        if (result.error === 'CredentialsSignin') {
          setError('Invalid email or password. Please check your credentials and try again.')
        } else if (result.error === 'CallbackRouteError') {
          setError('There was a problem with the authentication process. Please try again.')
        } else {
          setError('Sign in failed. Please try again or use a different sign-in method.')
        }
      } else if (result?.ok) {
        // Check if user has admin access and redirect accordingly
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'}/api/auth/check-admin-access/`)
          const data = await response.json()
          
          if (response.ok && data.hasAdminAccess) {
            // If callbackUrl is an admin route, redirect there; otherwise go to admin dashboard
            const isAdminCallback = callbackUrl.startsWith('/admin')
            router.push(isAdminCallback ? callbackUrl : '/admin')
          } else {
            // If no callbackUrl (likely admin access attempt), redirect to home
            // If callbackUrl exists, redirect there
            router.push(callbackUrl === '/' ? '/' : callbackUrl)
          }
        } catch (error) {
          console.warn('Could not check admin access, using default redirect:', error)
          router.push(callbackUrl === '/' ? '/' : callbackUrl)
        }
      } else {
        setError('Sign in failed. Please try again.')
      }
    } catch (_error) {
      setError('An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOAuthSignIn = (provider: string) => {
    // For OAuth, we'll let NextAuth handle the redirect and then check admin access
    // The callback will be handled by the NextAuth configuration
    signIn(provider, { callbackUrl: '/auth/signin?oauth=true' })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
        <div className="space-y-1 p-6 pb-4">
          <h1 className="text-2xl font-bold text-center">Welcome back</h1>
          <p className="text-center text-gray-600">
            Sign in to your DreamBees Art account
          </p>
        </div>
        <div className="space-y-4 p-6 pt-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <form onSubmit={handleCredentialsSignIn} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
              <input
                id="email"
                type="email"
                placeholder="demo@example.com"
                value={email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
              <input
                id="password"
                type="password"
                placeholder="demo123"
                value={password}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in with Email'}
            </button>
          </form>

          <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-md">
            <strong>Demo credentials:</strong><br />
            Email: demo@example.com<br />
            Password: demo123
            {demoUserCreated && (
              <div className="mt-2 text-xs text-green-600 flex items-center">
                <UserPlus className="h-3 w-3 mr-1" />
                Demo user created automatically
              </div>
            )}
          </div>

          {needsAdminSetup && (
            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-md border border-blue-200">
              <strong>Admin Setup Required</strong><br />
              The system needs to be set up with an admin user before you can access the admin panel.
              <Link href="/admin-setup" className="block mt-2 text-blue-600 hover:text-blue-500 font-medium">
                → Go to Admin Setup
              </Link>
            </div>
          )}


          {error && error.includes('Invalid email or password') && (
            <div className="text-sm text-gray-600 bg-yellow-50 p-3 rounded-md border border-yellow-200">
              <strong>Don't have an account?</strong><br />
              If you're trying to sign in for the first time, you may need to create an account first. 
              Try using Google or GitHub sign-in, or create a new account.
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">Or continue with</span>
            </div>
          </div>

          <div className="grid gap-2">
            {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
              <button
                onClick={() => handleOAuthSignIn('google')}
                className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center"
              >
                <Mail className="mr-2 h-4 w-4" />
                Google
              </button>
            )}
            {process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID && (
              <button
                onClick={() => handleOAuthSignIn('github')}
                className="w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center"
              >
                <Github className="mr-2 h-4 w-4" />
                GitHub
              </button>
            )}
          </div>

          <div className="text-center text-sm">
            <span className="text-gray-600">Don&apos;t have an account? </span>
            <Link
              href="/auth/signup"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}