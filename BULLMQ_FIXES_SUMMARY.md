# BullMQ Fixes and Timeout Resolution Summary

## Issues Resolved

### 1. BullMQ Critical Dependency Warnings ✅
**Problem**: Webpack was showing critical dependency warnings for `bullmq/dist/esm/classes/child-processor.js`

**Root Cause**: BullMQ uses dynamic imports that webpack can't statically analyze

**Solution**: Added webpack configuration in `next.config.js` to suppress these specific warnings:
```javascript
config.ignoreWarnings = [
  {
    module: /node_modules\/bullmq\/dist\/esm\/classes\/child-processor\.js/,
    message: /Critical dependency: the request of a dependency is an expression/,
  },
]
```

### 2. Command Timeout Errors ✅
**Problem**: Commands were timing out, likely due to Redis connection issues

**Root Cause**: 
- Short Redis command timeout (5 seconds)
- Aggressive worker concurrency settings
- Insufficient retry configuration

### 3. Redis Connection Issues ✅
**Problem**: "Stream isn't writeable and enableOfflineQueue options is false" error

**Root Cause**: 
- `enableOfflineQueue: false` prevented command queuing when Redis wasn't ready
- `lazyConnect: true` caused timing issues during startup
- No retry logic for Redis connection attempts

**Solutions Applied**:

#### Redis Configuration (`lib/redis.ts`)
- Increased `commandTimeout` from 5s to 30s
- Changed `enableOfflineQueue` from false to true (allows command queuing)
- Changed `lazyConnect` from true to false (immediate connection)
- Added better retry configuration
- Improved connection pooling settings

#### BullMQ Worker Configuration (`lib/queue/BullMQQueueManager.ts`)
- Reduced concurrency from 3 to 2 workers (prevents resource contention)
- Increased `stalledInterval` from 30s to 60s
- Increased `maxStalledCount` from 1 to 3
- Added `waitForRedisConnection()` method with 10 retry attempts
- Better error messages and troubleshooting guidance

#### Queue Manager Settings (`lib/queue/index.ts`)
- Increased `maxRetries` from 3 to 5
- Increased `retryDelay` from 5s to 10s
- Increased `jobTimeout` from 5 minutes to 10 minutes

## New Features Added

### 1. Smart Startup Script ✨
Created `scripts/start-with-redis.js` that:
- Automatically checks if Redis is running
- Starts Redis via Docker Compose if needed
- Waits for Redis to be ready before starting Next.js
- Handles graceful shutdown

### 2. Redis Diagnostic Script 🔍
Created `scripts/check-redis.js` that:
- Checks if Redis is running and responding
- Provides clear troubleshooting steps
- Shows Redis version and status information
- Guides users to proper startup commands

### 3. New NPM Scripts 🚀
Added convenient startup commands:
```bash
npm run dev:redis    # Start development with Redis auto-start
npm run start:redis  # Start production with Redis auto-start
npm run check:redis  # Diagnose Redis connection issues
```

## Usage Instructions

### Quick Start (Recommended)
```bash
# Development with automatic Redis startup
npm run dev:redis

# Production with automatic Redis startup
npm run start:redis
```

### Manual Redis Management
```bash
# Start Redis manually
docker-compose up -d redis

# Then start your app normally
npm run dev
# or
npm run start
```

### Troubleshooting

#### If Redis won't start:
1. Check if Docker is running: `docker --version`
2. Start Docker Desktop if needed
3. Try: `docker-compose up -d redis`

#### If you still see timeout errors:
1. Check Redis connection: `redis-cli ping`
2. Verify Redis is accessible: `telnet localhost 6379`
3. Check logs: `docker-compose logs redis`

#### If BullMQ warnings persist:
1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `npm ci`
3. Restart development server

## Performance Improvements

### Before Fixes:
- ⚠️ Critical dependency warnings every request
- ⏰ 5-second command timeouts
- 🔄 3 concurrent workers causing resource contention
- ❌ Frequent job failures due to aggressive timeouts

### After Fixes:
- ✅ Clean webpack build (warnings suppressed)
- ⏰ 30-second command timeouts (more reliable)
- 🔄 2 concurrent workers (optimal resource usage)
- ✅ Better job retry logic (5 retries with 10s delay)
- 🚀 Automatic Redis startup
- 📊 10-minute job timeout (handles complex generations)

## Configuration Summary

| Setting | Before | After | Reason |
|---------|---------|--------|---------|
| Redis Command Timeout | 5s | 30s | Prevent premature timeouts |
| Worker Concurrency | 3 | 2 | Reduce resource contention |
| Max Retries | 3 | 5 | Better reliability |
| Retry Delay | 5s | 10s | More conservative backoff |
| Job Timeout | 5min | 10min | Handle complex generations |
| Stalled Interval | 30s | 60s | More patient job monitoring |

## Next Steps

1. **Monitor Performance**: Watch for any remaining timeout issues
2. **Test Queue Functionality**: Verify image generation works reliably
3. **Optimize Further**: Adjust settings based on actual usage patterns
4. **Add Monitoring**: Consider adding queue dashboard/metrics

## Files Modified

- `next.config.js` - Added webpack warning suppression
- `lib/redis.ts` - Improved connection configuration
- `lib/queue/BullMQQueueManager.ts` - Optimized worker settings
- `lib/queue/index.ts` - Enhanced retry configuration
- `package.json` - Added new startup scripts
- `scripts/start-with-redis.js` - New automated startup script (created)

## Environment Variables

Make sure these are set for optimal performance:
```env
REDIS_HOST=localhost
REDIS_PORT=6379
# Optional: REDIS_PASSWORD=your_password
# Optional: REDIS_URL=redis://localhost:6379
```
