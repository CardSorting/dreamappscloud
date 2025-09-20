import { Redis, RedisOptions } from 'ioredis'

// Redis connection configuration
function getRedisConfig(): string | RedisOptions {
  const baseConfig: RedisOptions = {
    enableReadyCheck: true,
    maxRetriesPerRequest: null, // BullMQ requires this to be null
    lazyConnect: true,
    keepAlive: 30000,
    connectTimeout: 10000,
    commandTimeout: 5000,
  }

  // If REDIS_URL is provided, use it directly
  if (process.env.REDIS_URL) {
    return process.env.REDIS_URL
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
    // If redisConfig is a string (URL), pass it directly
    if (typeof redisConfig === 'string') {
      redisClient = new Redis(redisConfig)
    } else {
      // If redisConfig is an object, use it directly
      redisClient = new Redis(redisConfig)
    }
    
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
    // If redisConfig is a string (URL), pass it directly
    if (typeof redisConfig === 'string') {
      redisSubscriber = new Redis(redisConfig)
    } else {
      // If redisConfig is an object, use it directly
      redisSubscriber = new Redis(redisConfig)
    }
    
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
    // If redisConfig is a string (URL), pass it directly
    if (typeof redisConfig === 'string') {
      redisPublisher = new Redis(redisConfig)
    } else {
      // If redisConfig is an object, use it directly
      redisPublisher = new Redis(redisConfig)
    }
    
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
