# Image Generation Queue System (BullMQ + Redis)

This document describes the comprehensive Redis-based queue system using BullMQ implemented for the text-to-image generator in DreamApps2.

## Overview

The queue system provides efficient, scalable image generation processing with the following key features:

- **Redis-based persistence** - Jobs persist across server restarts using Redis
- **Priority-based job queuing** - Jobs are processed based on priority levels with BullMQ
- **Concurrent processing** - Up to 3 concurrent workers processing jobs simultaneously
- **Real-time job monitoring** - Track job status, progress, and completion
- **Automatic database integration** - Completed images are automatically saved to the database
- **Health monitoring** - System health checks and automatic recovery
- **Job retry mechanisms** - Automatic retry with exponential backoff for failed jobs
- **Job cleanup** - Automatic cleanup of old completed and failed jobs

## Architecture

### Core Components

1. **BullMQQueueManager** (`/lib/queue/BullMQQueueManager.ts`)
   - Central coordinator for all queue operations using BullMQ
   - Manages job lifecycle and Redis-based persistence
   - Handles database integration and automatic cleanup
   - Built-in retry mechanisms and job monitoring

2. **Redis Configuration** (`/lib/redis.ts`)
   - Redis connection management with ioredis
   - Connection pooling and health monitoring
   - Separate clients for different purposes (main, subscriber, publisher)

3. **BullMQ Queue** (Redis-based)
   - Priority-based job ordering with Redis persistence
   - Automatic job retry with exponential backoff
   - Job cleanup and retention policies
   - Real-time job status updates

4. **BullMQ Worker** (Built-in)
   - Concurrent job processing (up to 3 workers)
   - Integration with DreamFast pipeline
   - Timeout handling and error recovery
   - Automatic job result persistence

5. **Types** (`/lib/queue/types.ts`)
   - TypeScript interfaces and enums
   - Job status definitions and configuration types
   - BullMQ-specific type definitions

## API Endpoints

### Image Generation
- `POST /api/generate-image` - Submit image generation job
  - Set `useQueue: true` to use queue system
  - Set `priority` for job prioritization (1-4)
  - Returns `jobId` for tracking

### Job Management
- `GET /api/jobs/[id]` - Get job status and result
- `DELETE /api/jobs/[id]` - Cancel a job
- `GET /api/queue/jobs` - List user's jobs with filtering

### Queue Monitoring
- `GET /api/queue/status` - Queue health and statistics
- `GET /api/queue/workers` - Worker pool information
- `GET /api/generate-image` - Service status including queue info

## Job Lifecycle

1. **Submission** - Job added to priority queue
2. **Queuing** - Job waits for available worker
3. **Processing** - Worker executes image generation
4. **Completion** - Result saved to database automatically
5. **Cleanup** - Old jobs removed after 24 hours

## Job Priorities

- `URGENT (4)` - Highest priority, processed first
- `HIGH (3)` - High priority
- `NORMAL (2)` - Default priority
- `LOW (1)` - Lowest priority

## Setup and Configuration

### Prerequisites

1. **Redis Server** - Required for BullMQ queue persistence
2. **Docker** (optional) - For easy Redis setup

### Quick Start

1. **Start Redis using Docker:**
   ```bash
   # Start Redis with Docker Compose
   docker-compose up -d redis
   
   # Or use the provided script
   ./scripts/start-redis.sh
   ```

2. **Environment Variables:**
   ```bash
   # Add to your .env.local file
   
   # Option 1: Use Redis URL (recommended for external Redis)
   REDIS_URL=redis://:438de0379529144a51c7dee55ce74d9b1240cf4eca6b5ada@108.175.14.173:6379
   
   # Option 2: Individual settings (for local Redis)
   # REDIS_HOST=localhost
   # REDIS_PORT=6379
   # REDIS_PASSWORD=your-redis-password
   ```

3. **Start the Application:**
   ```bash
   npm run dev
   ```

### Configuration

Default BullMQ configuration in `/lib/queue/index.ts`:

```typescript
{
  maxQueueSize: 500,           // Maximum jobs in queue
  defaultPriority: NORMAL,     // Default job priority
  maxRetries: 3,              // Maximum retry attempts
  retryDelay: 5000,           // Delay between retries (ms)
  jobTimeout: 300000,         // Job timeout (5 minutes)
  cleanupInterval: 300000,    // Cleanup interval (5 minutes)
  persistJobs: true           // Redis-based persistence
}
```

BullMQ Worker configuration:
```typescript
{
  concurrency: 3,             // Up to 3 concurrent jobs
  maxStalledCount: 1,         // Max stalled job count
  stalledInterval: 30000,     // Check for stalled jobs (30s)
  removeOnComplete: 100,      // Keep last 100 completed jobs
  removeOnFail: 50,          // Keep last 50 failed jobs
}
```

Redis connection configuration:
```typescript
{
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  retryDelayOnFailover: 100,
  enableReadyCheck: true,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  keepAlive: 30000
}
```

## Usage Examples

### Frontend Integration

```typescript
// Submit job to queue
const response = await fetch('/api/generate-image', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: "A beautiful landscape",
    useQueue: true,
    priority: 2
  })
})

const { jobId } = await response.json()

// Poll for completion
const checkStatus = async () => {
  const statusResponse = await fetch(`/api/jobs/${jobId}`)
  const job = await statusResponse.json()
  
  if (job.status === 'completed') {
    // Use job.result.imagePath
  } else if (job.status === 'processing') {
    // Continue polling
    setTimeout(checkStatus, 2000)
  }
}
```

### Queue Monitoring

```typescript
// Get queue statistics
const response = await fetch('/api/queue/status')
const { stats, health } = await response.json()

console.log(`Queue size: ${stats.pendingJobs}`)
console.log(`Active workers: ${stats.activeWorkers}`)
console.log(`Healthy: ${health.healthy}`)
```

## Features

### Automatic Database Integration
- Completed jobs are automatically saved to the database
- No manual intervention required
- Handles file path conversion for web serving

### Health Monitoring
- Worker health checks every 30 seconds
- Automatic worker recycling for memory management
- Queue size monitoring and alerts

### Error Handling
- Automatic job retry with exponential backoff
- Worker timeout protection
- Graceful failure handling with user feedback

### Resource Management
- Memory usage tracking
- Automatic cleanup of old jobs
- Worker pool scaling based on demand

### Real-time Updates
- Job status polling
- Progress tracking
- Event-driven architecture

## Performance Benefits

1. **Concurrent Processing** - Multiple workers process jobs simultaneously
2. **Resource Optimization** - Dynamic worker scaling based on demand
3. **Priority Handling** - Important jobs processed first
4. **Memory Management** - Automatic cleanup and worker recycling
5. **Error Recovery** - Robust retry mechanisms and timeout handling

## Monitoring and Debugging

### Queue Statistics
- Total jobs processed
- Success/failure rates
- Average processing times
- Queue throughput (jobs per minute)

### Worker Metrics
- Active/idle worker counts
- Memory usage per worker
- Jobs processed per worker
- Worker health status

### System Health
- Overall system health status
- Issue identification and reporting
- Performance metrics and trends

## Redis Management

### Redis Commander (Web UI)

Access the Redis web interface at http://localhost:8081 when running:
```bash
docker-compose up -d redis-commander
```

### Manual Redis Commands

```bash
# Connect to Redis CLI
docker-compose exec redis redis-cli

# View all keys
KEYS *

# Monitor real-time commands
MONITOR

# View queue statistics
HGETALL bull:image-generation:stats

# View active jobs
LRANGE bull:image-generation:active 0 -1
```

### Monitoring and Debugging

1. **Queue Health Check:**
   - GET `/api/queue/status` - Overall queue health and statistics

2. **Job Monitoring:**
   - GET `/api/jobs/{jobId}` - Individual job status
   - GET `/api/queue/jobs` - User's job history

3. **Redis Logs:**
   ```bash
   docker-compose logs -f redis
   ```

## Migration from In-Memory Queue

The system has been migrated from an in-memory queue to Redis-based BullMQ:

### Key Changes:
- ✅ **Persistence**: Jobs survive server restarts
- ✅ **Scalability**: Can handle higher job volumes
- ✅ **Reliability**: Built-in retry mechanisms
- ✅ **Monitoring**: Better job tracking and statistics
- ✅ **Concurrency**: Improved concurrent job processing

### Breaking Changes:
- Queue methods are now async (await required)
- Job data structure slightly modified for BullMQ compatibility
- Redis dependency required for operation

## Future Enhancements

Potential improvements for the queue system:

1. **Advanced Scheduling** - Cron-like job scheduling with BullMQ Pro
2. **Batch Processing** - Multiple image generation in single job
3. **WebSocket Updates** - Real-time job status updates via Socket.io
4. **Queue Partitioning** - Separate queues for different job types
5. **Advanced Metrics** - Detailed analytics with BullMQ metrics
6. **Job Dependencies** - Job chaining and dependencies with BullMQ flows
7. **Resource Limits** - Per-user job limits and quotas
8. **Horizontal Scaling** - Multiple worker instances across servers

## Integration Notes

The queue system is designed to work seamlessly with the existing DreamApps2 infrastructure:

- **Session Management** - Integrates with user sessions
- **Database Schema** - Uses existing `generatedImages` table
- **File Storage** - Works with current image storage system
- **API Consistency** - Maintains existing API contracts

The system is production-ready and provides significant improvements in:
- Concurrent request handling
- Resource utilization
- User experience
- System reliability
- Monitoring capabilities
