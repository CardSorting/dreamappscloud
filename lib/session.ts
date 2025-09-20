// Compatibility layer for migration to NextAuth
// This file provides compatibility exports for any remaining imports

import { getCurrentSession, getCurrentUser, User, Session } from './auth'

// Re-export NextAuth functions with old names for compatibility
export { getCurrentSession, getCurrentUser }

// Legacy type exports
export type LocalUser = User
export type LocalSession = Session

// Deprecated functions - these will throw errors to help identify remaining usage
export async function createUser(): Promise<never> {
  throw new Error('createUser is deprecated. Use NextAuth providers instead.')
}

export async function createSession(): Promise<never> {
  throw new Error('createSession is deprecated. NextAuth handles sessions automatically.')
}

export async function getSession(): Promise<never> {
  throw new Error('getSession is deprecated. Use getCurrentSession from @/lib/auth instead.')
}

export async function initializeLocalSession(): Promise<never> {
  throw new Error('initializeLocalSession is deprecated. NextAuth handles authentication automatically.')
}

export async function getOrCreateDefaultUser(): Promise<never> {
  throw new Error('getOrCreateDefaultUser is deprecated. Use NextAuth providers instead.')
}

export function setSessionCookie(): never {
  throw new Error('setSessionCookie is deprecated. NextAuth handles cookies automatically.')
}

export function clearSessionCookie(): never {
  throw new Error('clearSessionCookie is deprecated. NextAuth handles cookies automatically.')
}

export async function validateSessionFromRequest(): Promise<never> {
  throw new Error('validateSessionFromRequest is deprecated. Use NextAuth middleware instead.')
}
