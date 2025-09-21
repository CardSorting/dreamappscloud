import { Redis, RedisOptions } from 'ioredis'

// Redis connection configuration
function getRedisConfig(): RedisOptions {
  const baseConfig: RedisOptions = {
    maxRetriesPerRequest: null, // BullMQ requires this to be null
    lazyConnect: true, // Use lazy connect to avoid blocking server startup
    keepAlive: 30000,
    connectTimeout: 10000, // 10 seconds for initial connection
    commandTimeout: 30000, // Increased to 30 seconds to prevent timeouts
    retryDelayOnFailover: 1000,
    family: 4, // Use IPv4
    enableOfflineQueue: true, // Enable for resilience
    // Connection pooling and reliability
    db: 0,
    showFriendlyErrorStack: false, // Reduce logging noise
    // Retry strategy
    retryDelayOnClusterDown: 1000,
    retryDelayOnFailover: 1000,
    enableReadyCheck: false, // Disable to prevent connection issues
    // Simplified retry strategy
    retryStrategy: (times: number) => {
      if (times > 3) return null; // Stop retrying after 3 attempts
      const delay = Math.min(times * 1000, 3000); // Max 3 second delay
      return delay;
    },
  }

  // If REDIS_URL is provided, we need to parse it and merge with base config
  if (process.env.REDIS_URL) {
    try {
      // Parse Redis URL to extract connection details
      const url = new URL(process.env.REDIS_URL)

      const config: RedisOptions = {
        ...baseConfig,
        host: url.hostname,
        port: parseInt(url.port) || 6379,
      }

      // Add password if present in URL
      if (url.password) {
        config.password = url.password
        console.log(`🔧 Redis password configured from URL`)
      }

      // Add username if present in URL
      if (url.username && url.username !== 'default') {
        config.username = url.username
        console.log(`🔧 Redis username configured: ${url.username}`)
      }

      console.log(`🔧 Redis configured from URL: ${url.hostname}:${url.port}`)
      return config
    } catch (error) {
      console.error('❌ Failed to parse REDIS_URL:', error)
      console.log('📋 Falling back to environment variables')
    }
  }
  
  // Fallback to individual environment variables
  const config: RedisOptions = {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    ...baseConfig
  }

  // Only add password if it exists
  if (process.env.REDIS_PASSWORD) {
    config.password = process.env.REDIS_PASSWORD
  }

  return config
}

const redisConfig = getRedisConfig()

// Export the config for BullMQ
export { redisConfig }

// Redis connection state
interface RedisConnectionState {
  client: Redis | null
  subscriber: Redis | null
  publisher: Redis | null
  isHealthy: boolean
  lastHealthCheck: number
}

const connectionState: RedisConnectionState = {
  client: null,
  subscriber: null,
  publisher: null,
  isHealthy: false,
  lastHealthCheck: 0
}

/**
 * Create a new Redis connection with proper error handling
 */
function createRedisConnection(name: string): Redis {
  const redis = new Redis(redisConfig)

  redis.on('connect', () => {
    console.log(`✅ Redis ${name} connected`)
    connectionState.isHealthy = true
  })

  redis.on('ready', () => {
    console.log(`✅ Redis ${name} ready`)
    connectionState.isHealthy = true
  })

  redis.on('error', (error) => {
    if (error.message.includes('Command timed out')) {
      console.warn(`⏰ Redis ${name} command timeout - this is normal under load`)
    } else {
      console.error(`❌ Redis ${name} error:`, error.message)
    }
    connectionState.isHealthy = false
  })

  redis.on('close', () => {
    console.log(`🔌 Redis ${name} connection closed`)
    connectionState.isHealthy = false
  })

  redis.on('reconnecting', () => {
    console.log(`🔄 Redis ${name} reconnecting...`)
  })

  return redis
}

/**
 * Get or create the main Redis client with health checking
 */
export function getRedisClient(): Redis {
  if (!connectionState.client) {
    connectionState.client = createRedisConnection('client')
  }

  return connectionState.client
}

/**
 * Get or create Redis subscriber client
 */
export function getRedisSubscriber(): Redis {
  if (!connectionState.subscriber) {
    connectionState.subscriber = createRedisConnection('subscriber')
  }

  return connectionState.subscriber
}

/**
 * Get or create Redis publisher client
 */
export function getRedisPublisher(): Redis {
  if (!connectionState.publisher) {
    connectionState.publisher = createRedisConnection('publisher')
  }

  return connectionState.publisher
}

/**
 * Test Redis connection with timeout and proper error handling
 */
export async function testRedisConnection(): Promise<{ connected: boolean; error?: string }> {
  try {
    const client = getRedisClient()

    // Use a timeout to prevent hanging
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Connection timeout')), 5000)
    })

    // Try to connect and ping
    await Promise.race([
      client.ping(),
      timeoutPromise
    ])

    connectionState.isHealthy = true
    connectionState.lastHealthCheck = Date.now()
    return { connected: true }
  } catch (error) {
    connectionState.isHealthy = false
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Close all Redis connections gracefully
 */
export async function closeRedisConnections(): Promise<void> {
  const promises: Promise<void>[] = []

  if (connectionState.client) {
    promises.push(connectionState.client.quit().catch(() => {}))
    connectionState.client = null
  }

  if (connectionState.subscriber) {
    promises.push(connectionState.subscriber.quit().catch(() => {}))
    connectionState.subscriber = null
  }

  if (connectionState.publisher) {
    promises.push(connectionState.publisher.quit().catch(() => {}))
    connectionState.publisher = null
  }

  await Promise.allSettled(promises)
  connectionState.isHealthy = false
  console.log('🔌 All Redis connections closed')
}

/**
 * Health check for Redis with caching
 */
export async function getRedisHealth(): Promise<{
  healthy: boolean
  latency?: number
  error?: string
}> {
  // Use cached health status if recent
  const now = Date.now()
  if (now - connectionState.lastHealthCheck < 30000) { // 30 seconds cache
    return {
      healthy: connectionState.isHealthy,
      latency: connectionState.isHealthy ? 0 : undefined,
      error: connectionState.isHealthy ? undefined : 'Cached unhealthy status'
    }
  }

  try {
    const client = getRedisClient()
    const start = Date.now()

    // Add timeout to prevent hanging
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Health check timeout')), 3000)
    })

    await Promise.race([client.ping(), timeoutPromise])

    const latency = Date.now() - start
    connectionState.isHealthy = true
    connectionState.lastHealthCheck = now

    return { healthy: true, latency }
  } catch (error) {
    connectionState.isHealthy = false
    connectionState.lastHealthCheck = now

    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Check if Redis is available (cached result)
 */
export function isRedisAvailable(): boolean {
  return connectionState.isHealthy
}

/**
 * Safe Redis operation wrapper
 */
export async function safeRedisOperation<T>(
  operation: (client: Redis) => Promise<T>,
  fallback?: T
): Promise<T | undefined> {
  try {
    if (!connectionState.isHealthy) {
      return fallback
    }

    const client = getRedisClient()
    return await operation(client)
  } catch (error) {
    console.warn('Redis operation failed:', error instanceof Error ? error.message : error)
    connectionState.isHealthy = false
    return fallback
  }
}
