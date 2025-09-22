import crypto from 'crypto'
import { nanoid } from 'nanoid'
import { db } from '@/db'
import { apiKeys, ApiKey, NewApiKey } from '@/db/schema'
import { eq } from 'drizzle-orm'

/**
 * Generate a secure API key with format: sk-{prefix}-{random}
 * Example: sk-abc12345-def67890ghijklmnop
 */
export function generateApiKey(): { key: string; prefix: string; hash: string } {
  // Generate a random prefix (8 characters)
  const prefix = crypto.randomBytes(4).toString('hex')
  
  // Generate the main key part (24 characters)
  const keyPart = crypto.randomBytes(12).toString('hex')
  
  // Combine to create the full key
  const fullKey = `sk-${prefix}-${keyPart}`
  
  // Create hash for storage
  const hash = crypto.createHash('sha256').update(fullKey).digest('hex')
  
  return {
    key: fullKey,
    prefix: `sk-${prefix}`,
    hash
  }
}

/**
 * Hash an API key for storage
 */
export function hashApiKey(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex')
}

/**
 * Create a new API key for a user
 */
export async function createApiKey(
  userId: string,
  name: string,
  expiresAt?: Date
): Promise<{ apiKey: string; keyRecord: ApiKey }> {
  const { key, prefix, hash } = generateApiKey()
  
  const newApiKey: NewApiKey = {
    id: nanoid(),
    userId,
    name,
    keyHash: hash,
    keyPrefix: prefix,
    expiresAt,
    createdAt: new Date(),
    updatedAt: new Date()
  }
  
  const [createdKey] = await db.insert(apiKeys).values(newApiKey).returning()
  
  return {
    apiKey: key, // Return the plain key only once
    keyRecord: createdKey
  }
}

/**
 * Validate an API key and return the associated user
 */
export async function validateApiKey(key: string): Promise<{ userId: string; apiKeyRecord: ApiKey } | null> {
  const hash = hashApiKey(key)
  
  const [apiKeyRecord] = await db
    .select()
    .from(apiKeys)
    .where(eq(apiKeys.keyHash, hash))
    .limit(1)
  
  if (!apiKeyRecord) {
    return null
  }
  
  // Check if key is active
  if (!apiKeyRecord.isActive) {
    return null
  }
  
  // Check expiration
  if (apiKeyRecord.expiresAt && new Date() > apiKeyRecord.expiresAt) {
    return null
  }
  
  // Update usage stats
  await db
    .update(apiKeys)
    .set({
      lastUsed: new Date(),
      usageCount: apiKeyRecord.usageCount + 1,
      updatedAt: new Date()
    })
    .where(eq(apiKeys.id, apiKeyRecord.id))
  
  return {
    userId: apiKeyRecord.userId,
    apiKeyRecord
  }
}

/**
 * Get all API keys for a user
 */
export async function getUserApiKeys(userId: string): Promise<ApiKey[]> {
  return await db
    .select()
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .orderBy(apiKeys.createdAt)
}

/**
 * Revoke an API key
 */
export async function revokeApiKey(keyId: string, userId: string): Promise<boolean> {
  const result = await db
    .update(apiKeys)
    .set({
      isActive: false,
      updatedAt: new Date()
    })
    .where(eq(apiKeys.id, keyId))
    .where(eq(apiKeys.userId, userId))
  
  return result.changes > 0
}

/**
 * Delete an API key permanently
 */
export async function deleteApiKey(keyId: string, userId: string): Promise<boolean> {
  const result = await db
    .delete(apiKeys)
    .where(eq(apiKeys.id, keyId))
    .where(eq(apiKeys.userId, userId))
  
  return result.changes > 0
}

/**
 * Extract API key from Authorization header
 */
export function extractApiKeyFromHeader(authHeader: string | null): string | null {
  if (!authHeader) {
    return null
  }
  
  // Support both "Bearer sk-..." and "sk-..." formats
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7)
  }
  
  if (authHeader.startsWith('sk-')) {
    return authHeader
  }
  
  return null
}
