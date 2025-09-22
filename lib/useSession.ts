'use client'

import { useSession as useNextAuthSession } from 'next-auth/react'
import { useMemo } from 'react'
import { User, Session } from './auth'

export function useSession() {
  const { data: session, status } = useNextAuthSession()

  // Transform NextAuth session to match our existing interface
  const transformedSession: Session | null = useMemo(() => {
    if (!session) return null
    
    return {
      user: {
        id: session.user?.id || '',
        name: session.user?.name || null,
        email: session.user?.email || null,
        image: session.user?.image || null,
        avatar: session.user?.image || null, // Map image to avatar for compatibility
      },
      expires: session.expires,
    }
  }, [session?.user?.id, session?.user?.name, session?.user?.email, session?.user?.image, session?.expires])

  return {
    session: transformedSession,
    user: transformedSession?.user || null,
    status: status === 'loading' ? 'loading' : 
            status === 'authenticated' ? 'authenticated' : 'unauthenticated'
  }
}