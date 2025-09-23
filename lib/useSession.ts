'use client';

import { useDjangoSessionContext } from '@/components/SessionProvider';
import type { Session } from './auth';

export function useSession() {
  const djangoSession = useDjangoSessionContext();

  // Transform Django session to match our existing interface
  const transformedSession: Session | null = djangoSession.session
    ? {
        user: {
          id: djangoSession.session.user.id.toString(),
          name: djangoSession.session.user.username,
          email: djangoSession.session.user.email,
          image: null, // Django doesn&apos;t provide profile images by default
          avatar: null,
        },
        expires: djangoSession.session.expires,
      }
    : null;

  return {
    session: transformedSession,
    user: transformedSession?.user ?? null,
    status: djangoSession.status,
    error: djangoSession.error,
    signIn: djangoSession.signIn,
    signOut: djangoSession.signOut,
    refreshSession: djangoSession.refreshSession,
    isLoading: djangoSession.isLoading,
  };
}
