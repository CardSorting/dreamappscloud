import { Redis, RedisOptions } from 'ioredis'

// Redis connection configuration
function getRedisConfig(): RedisOptions {
  const baseConfig: RedisOptions = {
    enableReadyCheck: true,
    maxRetriesPerRequest: null, // BullMQ requires this to be null
    lazyConnect: false, // Changed to false to ensure immediate connection
    keepAlive: 30000,
    connectTimeout: 10000,
    commandTimeout: 30000, // Increased from 5s to 30s to prevent timeouts
    // Add connection pooling for better performance
    family: 4, // Use IPv4
    enableOfflineQueue: true, // Changed to true to allow command queuing
  }

  // If REDIS_URL is provided, we need to parse it and merge with base config
  if (process.env.REDIS_URL) {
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
    }
    
    // Add username if present in URL  
    if (url.username) {
      config.username = url.username
    }
    
    return config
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

// Create Redis instances for different purposes
let redisClient: Redis | null = null
let redisSubscriber: Redis | null = null
let redisPublisher: Redis | null = null

/**
 * Get or create the main Redis client
 */
export function getRedisClient(): Redis {
  if (!redisClient) {
    // redisConfig is now always a RedisOptions object
    redisClient = new Redis(redisConfig)
    
    redisClient.on('connect', () => {
      console.log('✅ Redis client connected')
    })
    
    redisClient.on('error', (error) => {
      console.error('❌ Redis client error:', error)
    })
    
    redisClient.on('close', () => {
      console.log('🔌 Redis client connection closed')
    })
  }
  
  return redisClient
}

/**
 * Get or create Redis subscriber client
 */
export function getRedisSubscriber(): Redis {
  if (!redisSubscriber) {
    // redisConfig is now always a RedisOptions object
    redisSubscriber = new Redis(redisConfig)
    
    redisSubscriber.on('connect', () => {
      console.log('✅ Redis subscriber connected')
    })
    
    redisSubscriber.on('error', (error) => {
      console.error('❌ Redis subscriber error:', error)
    })
  }
  
  return redisSubscriber
}

/**
 * Get or create Redis publisher client
 */
export function getRedisPublisher(): Redis {
  if (!redisPublisher) {
    // redisConfig is now always a RedisOptions object
    redisPublisher = new Redis(redisConfig)
    
    redisPublisher.on('connect', () => {
      console.log('✅ Redis publisher connected')
    })
    
    redisPublisher.on('error', (error) => {
      console.error('❌ Redis publisher error:', error)
    })
  }
  
  return redisPublisher
}

/**
 * Test Redis connection
 */
export async function testRedisConnection(): Promise<{ connected: boolean; error?: string }> {
  try {
    const client = getRedisClient()
    await client.ping()
    return { connected: true }
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Close all Redis connections
 */
export async function closeRedisConnections(): Promise<void> {
  const promises: Promise<any>[] = []
  
  if (redisClient) {
    promises.push(redisClient.quit())
    redisClient = null
  }
  
  if (redisSubscriber) {
    promises.push(redisSubscriber.quit())
    redisSubscriber = null
  }
  
  if (redisPublisher) {
    promises.push(redisPublisher.quit())
    redisPublisher = null
  }
  
  await Promise.all(promises)
  console.log('🔌 All Redis connections closed')
}

/**
 * Health check for Redis
 */
export async function getRedisHealth(): Promise<{
  healthy: boolean
  latency?: number
  error?: string
}> {
  try {
    const client = getRedisClient()
    const start = Date.now()
    await client.ping()
    const latency = Date.now() - start
    
    return {
      healthy: true,
      latency
    }
  } catch (error) {
    return {
      healthy: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
