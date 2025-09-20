# BullMQ Migration Guide

This guide explains how to migrate from the in-memory queue system to the new Redis-based BullMQ queue system.

## Migration Summary

✅ **Completed Migration Steps:**

1. **Dependencies Installed**
   - `bullmq` - Redis-based queue system
   - `ioredis` - Redis client for Node.js
   - `@types/ioredis` - TypeScript types

2. **Redis Configuration**
   - Created `/lib/redis.ts` with connection management
   - Added environment variables for Redis configuration
   - Created Docker Compose setup for easy Redis deployment

3. **BullMQ Queue Manager**
   - Created `/lib/queue/BullMQQueueManager.ts` to replace `QueueManager.ts`
   - Implemented all existing queue functionality with Redis persistence
   - Added automatic database integration for completed jobs
   - Built-in retry mechanisms with exponential backoff

4. **API Updates**
   - Updated all queue-related API endpoints to use async methods
   - Maintained backward compatibility with existing API contracts
   - Enhanced job status tracking and monitoring

5. **Development Setup**
   - Docker Compose configuration for Redis
   - Redis Commander web UI for queue monitoring
   - Startup scripts for easy development

## Key Improvements

### Persistence
- **Before**: Jobs lost on server restart
- **After**: Jobs persist in Redis, survive restarts

### Scalability
- **Before**: Limited to single process
- **After**: Can scale across multiple workers/processes

### Reliability
- **Before**: Manual retry logic
- **After**: Built-in retry with exponential backoff

### Monitoring
- **Before**: Basic in-memory statistics
- **After**: Comprehensive job tracking with Redis persistence

### Concurrency
- **Before**: Worker pool management required
- **After**: Built-in concurrent processing (3 workers by default)

## Setup Instructions

### 1. Start Redis

**Option A: Using Docker (Recommended)**
```bash
# Start Redis
docker-compose up -d redis

# Start Redis with web UI
docker-compose up -d redis redis-commander
```

**Option B: Using the startup script**
```bash
./scripts/start-redis.sh
```

**Option C: Install Redis locally**
```bash
# macOS
brew install redis
redis-server

# Ubuntu
sudo apt install redis-server
sudo systemctl start redis
```

### 2. Environment Configuration

Add to your `.env.local` file:
```bash
# Redis Configuration - Option 1: Use Redis URL (recommended for external Redis)
REDIS_URL=redis://:438de0379529144a51c7dee55ce74d9b1240cf4eca6b5ada@108.175.14.173:6379

# Redis Configuration - Option 2: Individual settings (for local Redis)
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_PASSWORD=your-password
```

### 3. Start the Application

```bash
npm run dev
```

The queue system will automatically:
- Connect to Redis
- Start BullMQ workers
- Begin processing queued jobs

## Monitoring and Management

### Redis Commander Web UI
- URL: http://localhost:8081
- View queues, jobs, and Redis data in real-time

### API Endpoints
- `GET /api/queue/status` - Queue health and statistics
- `GET /api/jobs/{jobId}` - Individual job status
- `GET /api/queue/jobs` - User's job history

### Redis CLI Commands
```bash
# Connect to Redis
docker-compose exec redis redis-cli

# View all BullMQ keys
KEYS bull:*

# Monitor real-time Redis commands
MONITOR

# View queue statistics
HGETALL bull:image-generation:stats
```

## Code Changes

### Queue Manager Usage
```typescript
// Before (synchronous)
const job = queueManager.getJob(jobId)
const stats = queueManager.getStats()

// After (asynchronous)
const job = await queueManager.getJob(jobId)
const stats = await queueManager.getStats()
```

### Job Processing
- Jobs are now processed by BullMQ workers automatically
- Database integration happens automatically on job completion
- Retry logic is handled by BullMQ with exponential backoff

## Testing the Migration

### 1. Basic Functionality Test
```bash
# Submit a test job
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "A beautiful landscape",
    "useQueue": true,
    "priority": 2
  }'
```

### 2. Monitor Job Processing
```bash
# Check queue status
curl http://localhost:3000/api/queue/status

# Check specific job
curl http://localhost:3000/api/jobs/{jobId}
```

### 3. Redis Persistence Test
1. Submit several jobs
2. Restart the application
3. Verify jobs are still in queue and processing continues

## Troubleshooting

### Redis Connection Issues
```bash
# Test Redis connectivity
docker-compose exec redis redis-cli ping
# Should return: PONG

# Check Redis logs
docker-compose logs redis
```

### Queue Not Processing Jobs
```bash
# Check queue status
curl http://localhost:3000/api/queue/status

# Check application logs for BullMQ errors
npm run dev
```

### High Memory Usage
```bash
# Clean old jobs
docker-compose exec redis redis-cli
> EVAL "return redis.call('del', unpack(redis.call('keys', 'bull:*')))" 0
```

## Rollback Plan

If needed, you can temporarily rollback to the in-memory queue:

1. **Revert the queue manager import:**
   ```typescript
   // In /lib/queue/index.ts
   import { QueueManager } from './QueueManager'  // Instead of BullMQQueueManager
   ```

2. **Update configuration:**
   ```typescript
   persistJobs: false  // Disable Redis persistence
   ```

3. **Revert API endpoint changes:**
   ```typescript
   // Remove 'await' from synchronous methods
   const job = queueManager.getJob(jobId)  // Remove await
   ```

## Performance Considerations

### Redis Memory Usage
- Completed jobs: Kept for 24 hours (configurable)
- Failed jobs: Kept for 7 days (configurable)
- Active monitoring via `removeOnComplete` and `removeOnFail` settings

### Worker Concurrency
- Default: 3 concurrent workers
- Adjustable via BullMQ worker configuration
- Monitor CPU and memory usage to optimize

### Network Latency
- Redis should be on the same network/server for best performance
- Use connection pooling for high-throughput scenarios

## Next Steps

1. **Monitor Performance**: Watch Redis memory usage and job throughput
2. **Optimize Settings**: Adjust concurrency and retention policies based on usage
3. **Add Monitoring**: Consider adding Redis monitoring tools for production
4. **Scale Horizontally**: Add more worker processes as needed

## Support

- **BullMQ Documentation**: https://docs.bullmq.io/
- **Redis Documentation**: https://redis.io/documentation
- **Queue System Documentation**: See `QUEUE_SYSTEM.md`
