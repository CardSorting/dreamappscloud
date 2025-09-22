import { NextRequest } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { validateApiKey, extractApiKeyFromHeader } from '@/lib/apiKeys'

export interface AuthenticatedUser {
  userId: string
  authMethod: 'session' | 'apiKey'
  apiKeyRecord?: any
}

/**
 * Authenticate requests using either session or API key
 */
export async function authenticateRequest(request: NextRequest): Promise<AuthenticatedUser | null> {
  // Try API key authentication first
  const authHeader = request.headers.get('authorization')
  const apiKey = extractApiKeyFromHeader(authHeader)
  
  if (apiKey) {
    const validation = await validateApiKey(apiKey)
    if (validation) {
      return {
        userId: validation.userId,
        authMethod: 'apiKey',
        apiKeyRecord: validation.apiKeyRecord
      }
    }
  }
  
  // Fall back to session authentication
  const session = await getCurrentSession()
  if (session?.user?.id) {
    return {
      userId: session.user.id,
      authMethod: 'session'
    }
  }
  
  return null
}

/**
 * Get authentication info for logging/debugging
 */
export function getAuthInfo(user: AuthenticatedUser): string {
  if (user.authMethod === 'apiKey') {
    return `API Key: ${user.apiKeyRecord?.keyPrefix || 'unknown'}`
  }
  return `Session: ${user.userId}`
}
