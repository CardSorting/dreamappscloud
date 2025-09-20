# Port Cleanup and Graceful Shutdown Guide

This guide explains the port cleanup and graceful shutdown system implemented in DreamBees Art to ensure proper resource cleanup when the web application closes.

## 🎯 Overview

The application now includes comprehensive port cleanup and graceful shutdown mechanisms to prevent:
- Port conflicts when restarting the server
- Orphaned processes consuming system resources
- Incomplete cleanup of Redis connections, queues, and database connections

## 🚀 New Scripts

### Development Mode with Port Cleanup

```bash
npm run dev:clean
```

This script:
- ✅ Checks and frees ports 3000, 3001, 8080, 8000 before starting
- ✅ Starts the Next.js development server
- ✅ Handles graceful shutdown on Ctrl+C
- ✅ Automatically cleans up ports on exit
- ✅ Provides colored console output for better visibility

### Production Mode with Port Cleanup

```bash
npm run start:clean
```

This script:
- ✅ Checks and frees required ports before starting
- ✅ Starts the Next.js production server
- ✅ Handles graceful shutdown signals
- ✅ Automatically cleans up ports on exit
- ✅ Extended timeout for production shutdown (15s vs 10s)

## 🛡️ Graceful Shutdown System

### Automatic Initialization

The graceful shutdown system is automatically initialized when:
1. **First API request** is made to the application
2. **Health check endpoint** (`/api/health`) is accessed
3. **Any middleware** processes a request

### Services Handled

The system properly shuts down:

1. **Redis Connections** (10s timeout)
   - Main Redis client
   - Redis subscriber client  
   - Redis publisher client

2. **Queue System** (15s timeout)
   - BullMQ queue manager
   - Active workers
   - Pending jobs

3. **Database Connections** (5s timeout)
   - PostgreSQL connection pool cleanup
   - Drizzle ORM connections

### Signal Handling

The system responds to these signals:
- `SIGINT` - Interrupt signal (Ctrl+C)
- `SIGTERM` - Termination signal
- `SIGUSR2` - User-defined signal 2
- `uncaughtException` - Unhandled exceptions
- `unhandledRejection` - Unhandled promise rejections

## 📊 Health Monitoring

### Health Check Endpoint

Access `/api/health` to check system status:

```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "services": {
    "redis": {
      "healthy": true,
      "latency": 2
    },
    "queue": {
      "healthy": true,
      "activeJobs": 0,
      "waitingJobs": 0,
      "completedJobs": 1250,
      "failedJobs": 3
    }
  },
  "uptime": 3600,
  "memory": {
    "rss": 45678912,
    "heapTotal": 20971520,
    "heapUsed": 12345678,
    "external": 1024000
  },
  "version": "1.0.0"
}
```

## 🔧 Manual Port Cleanup

If you need to manually clean up ports:

```bash
# Kill processes on specific ports
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
lsof -ti:8080 | xargs kill -9
lsof -ti:8000 | xargs kill -9

# Or kill all at once
lsof -ti:3000,3001,8080,8000 | xargs kill -9
```

## 🚨 Troubleshooting

### Port Already in Use

If you see "Port already in use" errors:

1. **Use the cleanup scripts**: `npm run dev:clean` or `npm run start:clean`
2. **Check what's using the port**: `lsof -i:3000`
3. **Kill the process**: `lsof -ti:3000 | xargs kill -9`

### Graceful Shutdown Not Working

If the graceful shutdown isn't working:

1. **Check the logs** for shutdown messages
2. **Verify Redis is running** and accessible
3. **Check queue system status** via `/api/health`
4. **Force kill** if necessary: `pkill -f "next"`

### Redis Connection Issues

If Redis cleanup fails:

1. **Check Redis server status**: `redis-cli ping`
2. **Verify connection settings** in environment variables
3. **Check network connectivity** to Redis server
4. **Review Redis logs** for connection errors

## 📝 Implementation Details

### Files Modified/Created

1. **`lib/gracefulShutdown.ts`** - Core shutdown management system
2. **`lib/serverInit.ts`** - Server initialization and service startup
3. **`app/api/health/route.ts`** - Health check endpoint
4. **`middleware.ts`** - Automatic server initialization
5. **`scripts/dev-with-cleanup.js`** - Development server with cleanup
6. **`scripts/prod-with-cleanup.js`** - Production server with cleanup
7. **`lib/queue/index.ts`** - Updated to use centralized shutdown

### Key Features

- **Centralized shutdown management** - Single point of control
- **Timeout handling** - Prevents hanging on shutdown
- **Detailed logging** - Clear visibility into shutdown process
- **Error handling** - Graceful degradation when services fail
- **Port management** - Automatic port cleanup and conflict resolution
- **Health monitoring** - Real-time system status

## 🎉 Benefits

✅ **No more port conflicts** when restarting the server
✅ **Clean resource cleanup** on application shutdown  
✅ **Better development experience** with automatic port management
✅ **Production-ready** graceful shutdown handling
✅ **Comprehensive monitoring** via health check endpoint
✅ **Detailed logging** for troubleshooting

## 🔄 Migration Guide

### From Regular Scripts

**Before:**
```bash
npm run dev        # Development
npm start          # Production
```

**After:**
```bash
npm run dev:clean  # Development with cleanup
npm run start:clean # Production with cleanup
```

### Environment Variables

No additional environment variables required. The system uses existing:
- `REDIS_URL` or `REDIS_HOST`/`REDIS_PORT`/`REDIS_PASSWORD`
- `DATABASE_URL`
- `PORT` (for production)

## 🚀 Getting Started

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start development server with cleanup**:
   ```bash
   npm run dev:clean
   ```

3. **Check health status**:
   ```bash
   curl http://localhost:3000/api/health
   ```

4. **Stop server** with Ctrl+C - ports will be automatically cleaned up

The system is now ready to handle proper port cleanup and graceful shutdown! 🎉
