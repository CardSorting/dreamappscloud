'use client'

import { useSession, signIn } from 'next-auth/react'
import { useEffect } from 'react'

export default function AutoLogin() {
  const { data: session, status } = useSession()

  useEffect(() => {
    // For local development, automatically sign in if not authenticated
    if (status === 'unauthenticated') {
      console.log('Auto-signing in for local development...')
      signIn('local', { callbackUrl: window.location.href })
    }
  }, [status])

  // Don't render anything - this is just for auto-login logic
  return null
}
