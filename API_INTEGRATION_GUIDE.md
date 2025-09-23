# API Integration Guide

## Overview

This guide explains how the Next.js frontend integrates with the Django backend API, providing a comprehensive overview of the integration patterns, data flow, and best practices.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Frontend                        │
│                     (Port 3000)                            │
│  ┌─────────────────┐  ┌─────────────────┐                 │
│  │   API Routes    │  │  Django Client  │                 │
│  │  (Proxy Layer)  │  │   (Integration) │                 │
│  └─────────────────┘  └─────────────────┘                 │
└─────────────────────┬───────────────────────────────────────┘
                      │ HTTP API Calls
                      │ (REST Endpoints)
┌─────────────────────▼───────────────────────────────────────┐
│                   Django Backend                           │
│                     (Port 8000)                            │
│  ┌─────────────────┐  ┌─────────────────┐                 │
│  │   REST API      │  │   RBAC System   │                 │
│  │  (DRF Viewsets) │  │  (Permissions)  │                 │
│  └─────────────────┘  └─────────────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

## Integration Patterns

### 1. Proxy Pattern

The Next.js frontend acts as a proxy layer, forwarding requests to the Django backend while adding authentication and data transformation.

**Example: Models API**
```typescript
// Next.js API Route: /app/api/models/route.ts
export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  
  if (!auth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Set Django token
  djangoApiClient.setAuthToken(auth.djangoToken)
  
  // Fetch from Django backend
  const djangoResponse = await djangoApiClient.getModels(architecture)
  
  if (djangoResponse.success && djangoResponse.data) {
    // Transform Django models to frontend format
    const transformedModels = djangoResponse.data.map(djangoModel => ({
      id: djangoModel.id.toString(),
      name: djangoModel.name,
      category: djangoModel.architecture.name,
      // ... transform other fields
    }))

    return NextResponse.json({
      models: transformedModels,
      backend: 'django',
      user: auth.djangoUser.username
    })
  }
}
```

### 2. Authentication Flow

The integration supports multiple authentication methods with fallback mechanisms:

```typescript
// Authentication priority:
// 1. Django Token (Primary)
// 2. NextAuth.js Session (Fallback)
// 3. API Key (Legacy)

export async function authenticateRequest(request: NextRequest) {
  // Try Django token first
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Token ')) {
    const token = authHeader.substring(6)
    const userResponse = await djangoApiClient.getCurrentUser(token)
    if (userResponse.success) {
      return {
        djangoToken: token,
        djangoUser: userResponse.data
      }
    }
  }

  // Fallback to NextAuth.js session
  const session = await getCurrentSession()
  if (session?.user) {
    // Convert NextAuth session to Django token
    const djangoAuth = await djangoApiClient.authenticate(
      session.user.email, 
      session.user.password
    )
    if (djangoAuth.success) {
      return {
        djangoToken: djangoAuth.data.token,
        djangoUser: djangoAuth.data.user
      }
    }
  }

  return null
}
```

### 3. Data Transformation

Django models are transformed to match frontend expectations:

```typescript
// Django Model → Frontend Model
const transformDjangoModel = (djangoModel: DjangoAIModel): FrontendAIModel => ({
  id: djangoModel.id.toString(),
  name: djangoModel.name,
  creator: 'Django Backend',
  category: djangoModel.architecture.name,
  modelType: 'Checkpoint',
  baseModel: djangoModel.architecture.display_name,
  description: `${djangoModel.architecture.display_name} model`,
  longDescription: `AI model for ${djangoModel.architecture.display_name} architecture. File size: ${djangoModel.file_size_gb}GB.`,
  version: '1.0',
  modelPath: djangoModel.file_path,
  images: [],
  tags: [],
  trainedWords: [],
  rating: 4.5,
  ratingCount: 0,
  favoriteCount: 0,
  commentCount: 0,
  nsfw: false,
  isFeatured: djangoModel.is_fallback,
  isEditorChoice: djangoModel.is_fallback,
  isTrending: false,
  isNewRelease: false,
  releaseDate: new Date(djangoModel.created_at),
  lastUpdated: new Date(djangoModel.updated_at),
  createdAt: new Date(djangoModel.created_at),
  updatedAt: new Date(djangoModel.updated_at),
  // Django-specific fields
  djangoModel: {
    architecture: djangoModel.architecture,
    recommendedResolutions: djangoModel.recommended_resolutions,
    recommendedCfg: djangoModel.recommended_cfg,
    recommendedSteps: djangoModel.recommended_steps,
    recommendedSamplers: djangoModel.recommended_samplers,
    predictionType: djangoModel.prediction_type,
    defaultPrompts: djangoModel.default_prompts,
    loadingTimeSeconds: djangoModel.loading_time_seconds,
    memoryUsageMb: djangoModel.memory_usage_mb
  }
})
```

## API Endpoints Mapping

### Frontend → Django Mapping

| Frontend Endpoint | Django Endpoint | Purpose |
|------------------|-----------------|---------|
| `GET /api/models` | `GET /api/v1/models/` | List AI models |
| `POST /api/generate-image` | `POST /api/generate/` | Generate image |
| `GET /api/tasks/{id}` | `GET /api/task/{id}/` | Get task status |
| `GET /api/auth/check-admin-access` | `GET /api/auth/check-admin-access/` | Check admin access |
| `GET /api/admin/roles` | `GET /api/admin/roles/` | List roles |
| `POST /api/admin/roles` | `POST /api/admin/roles/` | Create role |
| `GET /api/admin/users` | `GET /api/admin/users/` | List users |

### RBAC Integration

The RBAC system is fully integrated between frontend and backend:

```typescript
// Frontend RBAC check
const canCreateRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE)
if (!canCreateRoles) {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

// Django RBAC decorator
@rbac_required(Permissions.ROLES_CREATE)
@require_http_methods(["POST"])
def create_role(request):
    # Role creation logic
    pass
```

## Error Handling

### Consistent Error Responses

Both frontend and backend return consistent error formats:

```typescript
// Frontend error response
{
  "error": "Error message",
  "details": "Additional details (optional)",
  "backend": "django" // or "nextjs"
}

// Django error response
{
  "error": "Error message",
  "details": "Additional details (optional)"
}
```

### Fallback Mechanisms

The integration includes comprehensive fallback mechanisms:

```typescript
// Django backend unavailable → Local processing
try {
  const djangoResponse = await djangoApiClient.generateImage(request)
  if (djangoResponse.success) {
    return NextResponse.json(djangoResponse.data)
  }
} catch (error) {
  console.log('Django backend unavailable, falling back to local processing')
  // Fallback to local processing
  return await localImageGeneration(request)
}

// Authentication failure → NextAuth.js fallback
try {
  const djangoAuth = await djangoApiClient.authenticate(username, password)
  if (djangoAuth.success) {
    return NextResponse.json(djangoAuth.data)
  }
} catch (error) {
  // Fallback to NextAuth.js
  return await nextAuthSignIn(username, password)
}
```

## Data Flow Examples

### 1. Image Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant NextJS
    participant Django
    participant Celery
    participant DreamFast

    User->>NextJS: POST /api/generate-image
    NextJS->>NextJS: Authenticate request
    NextJS->>Django: POST /api/generate/
    Django->>Django: Validate request
    Django->>Celery: Queue task
    Django->>NextJS: Return task_id
    NextJS->>User: Return task_id
    
    Celery->>DreamFast: Process image
    DreamFast->>Celery: Return result
    Celery->>Django: Update task status
    
    User->>NextJS: GET /api/tasks/{task_id}
    NextJS->>Django: GET /api/task/{task_id}/
    Django->>NextJS: Return task status
    NextJS->>User: Return task status
```

### 2. Admin Role Management Flow

```mermaid
sequenceDiagram
    participant Admin
    participant NextJS
    participant Django
    participant Database

    Admin->>NextJS: GET /api/admin/roles
    NextJS->>NextJS: Check RBAC permissions
    NextJS->>Django: GET /api/admin/roles/
    Django->>Django: Check RBAC permissions
    Django->>Database: Query roles
    Database->>Django: Return roles
    Django->>NextJS: Return roles
    NextJS->>Admin: Return roles

    Admin->>NextJS: POST /api/admin/roles
    NextJS->>NextJS: Check RBAC permissions
    NextJS->>Django: POST /api/admin/roles/
    Django->>Django: Check RBAC permissions
    Django->>Database: Create role
    Database->>Django: Confirm creation
    Django->>NextJS: Return created role
    NextJS->>Admin: Return created role
```

## Configuration

### Environment Variables

```bash
# Django Backend Configuration
DJANGO_API_URL=http://localhost:8000
DJANGO_API_TIMEOUT=30000
DJANGO_API_KEY=your-django-api-key-here

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-here

# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/dreamfast_db
```

### Django Client Configuration

```typescript
// lib/djangoApiClient.ts
export class DjangoApiClient {
  private baseURL: string
  private timeout: number
  private authToken: string | null = null

  constructor() {
    this.baseURL = process.env.DJANGO_API_URL || 'http://localhost:8000'
    this.timeout = parseInt(process.env.DJANGO_API_TIMEOUT || '30000')
  }

  setAuthToken(token: string) {
    this.authToken = token
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    }

    if (this.authToken) {
      headers['Authorization'] = `Token ${this.authToken}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: AbortSignal.timeout(this.timeout),
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}`,
          data: null
        }
      }

      return {
        success: true,
        data,
        error: null
      }
    } catch (error) {
      return {
        success: false,
        error: error.message,
        data: null
      }
    }
  }
}
```

## Testing

### Integration Tests

```typescript
// tests/api/integration.test.ts
describe('Django Integration', () => {
  test('should authenticate with Django backend', async () => {
    const response = await fetch('/api/auth/django', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    })

    const data = await response.json()
    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.token).toBeDefined()
    expect(data.user).toBeDefined()
  })

  test('should generate image via Django backend', async () => {
    const authResponse = await authenticateWithDjango()
    const token = authResponse.token

    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      },
      body: JSON.stringify({
        prompt: 'a beautiful landscape',
        width: 512,
        height: 512
      })
    })

    const data = await response.json()
    expect(response.status).toBe(202)
    expect(data.taskId).toBeDefined()
    expect(data.backend).toBe('django')
  })
})
```

### End-to-End Tests

```typescript
// tests/e2e/admin.test.ts
describe('Admin Panel Integration', () => {
  test('should manage roles through Django backend', async () => {
    // Login as admin
    await page.goto('/admin-setup')
    await page.fill('[name="username"]', 'admin')
    await page.fill('[name="password"]', 'admin123')
    await page.click('button[type="submit"]')

    // Navigate to roles
    await page.goto('/admin/roles')
    await expect(page.locator('h1')).toContainText('Role Management')

    // Create new role
    await page.click('button:has-text("Create Role")')
    await page.fill('[name="name"]', 'Test Role')
    await page.fill('[name="description"]', 'Test role description')
    await page.click('button:has-text("Create")')

    // Verify role was created
    await expect(page.locator('text=Test Role')).toBeVisible()
  })
})
```

## Monitoring and Debugging

### Logging

```typescript
// lib/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data)
  },
  error: (message: string, error?: any) => {
    console.error(`[ERROR] ${message}`, error)
  },
  debug: (message: string, data?: any) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, data)
    }
  }
}

// Usage in API routes
export async function POST(request: NextRequest) {
  logger.info('Django image generation request', { user: auth.djangoUser.username })
  
  try {
    const djangoResponse = await djangoApiClient.generateImage(djangoRequest)
    logger.info('Django generation successful', { taskId: djangoResponse.data.task_id })
    return NextResponse.json(djangoResponse.data)
  } catch (error) {
    logger.error('Django generation failed', error)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}
```

### Health Checks

```typescript
// app/api/health/route.ts
export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      nextjs: 'healthy',
      django: 'unknown',
      database: 'unknown'
    }
  }

  // Check Django backend
  try {
    const djangoHealth = await djangoApiClient.healthCheck()
    health.services.django = djangoHealth.success ? 'healthy' : 'unhealthy'
  } catch (error) {
    health.services.django = 'unhealthy'
  }

  // Check database
  try {
    await db.query('SELECT 1')
    health.services.database = 'healthy'
  } catch (error) {
    health.services.database = 'unhealthy'
  }

  const overallStatus = Object.values(health.services).every(status => status === 'healthy')
  health.status = overallStatus ? 'healthy' : 'degraded'

  return NextResponse.json(health, { 
    status: overallStatus ? 200 : 503 
  })
}
```

## Performance Optimization

### Caching

```typescript
// lib/cache.ts
import { Redis } from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await redis.get(key)
      return value ? JSON.parse(value) : null
    } catch (error) {
      return null
    }
  },

  async set(key: string, value: any, ttl: number = 3600): Promise<void> {
    try {
      await redis.setex(key, ttl, JSON.stringify(value))
    } catch (error) {
      // Cache failure shouldn't break the app
    }
  }
}

// Usage in API routes
export async function GET(request: NextRequest) {
  const cacheKey = `models:${architecture || 'all'}`
  
  // Try cache first
  const cachedModels = await cache.get(cacheKey)
  if (cachedModels) {
    return NextResponse.json(cachedModels)
  }

  // Fetch from Django
  const djangoResponse = await djangoApiClient.getModels(architecture)
  if (djangoResponse.success) {
    // Cache for 1 hour
    await cache.set(cacheKey, djangoResponse.data, 3600)
    return NextResponse.json(djangoResponse.data)
  }
}
```

### Request Batching

```typescript
// lib/requestBatcher.ts
class RequestBatcher {
  private batches = new Map<string, Promise<any>>()

  async batch<T>(key: string, request: () => Promise<T>): Promise<T> {
    if (this.batches.has(key)) {
      return this.batches.get(key)!
    }

    const promise = request().finally(() => {
      this.batches.delete(key)
    })

    this.batches.set(key, promise)
    return promise
  }
}

const batcher = new RequestBatcher()

// Usage
export async function GET(request: NextRequest) {
  const cacheKey = `models:${architecture}`
  
  return batcher.batch(cacheKey, async () => {
    const djangoResponse = await djangoApiClient.getModels(architecture)
    return NextResponse.json(djangoResponse.data)
  })
}
```

## Security Considerations

### Input Validation

```typescript
// lib/validation.ts
import { z } from 'zod'

const generateImageSchema = z.object({
  prompt: z.string().min(1).max(1000),
  negativePrompt: z.string().max(1000).optional(),
  width: z.number().min(64).max(2048),
  height: z.number().min(64).max(2048),
  samplingSteps: z.number().min(1).max(100),
  cfgScale: z.number().min(1).max(30),
  seed: z.string().optional(),
  model: z.string().optional()
})

export async function POST(request: NextRequest) {
  const body = await request.json()
  
  // Validate input
  const validation = generateImageSchema.safeParse(body)
  if (!validation.success) {
    return NextResponse.json({
      error: 'Invalid input',
      details: validation.error.errors
    }, { status: 400 })
  }

  // Proceed with validated data
  const validatedData = validation.data
  // ...
}
```

### Rate Limiting

```typescript
// lib/rateLimiter.ts
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

const ratelimit = new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
})

export async function POST(request: NextRequest) {
  const ip = request.ip ?? '127.0.0.1'
  const { success } = await ratelimit.limit(ip)

  if (!success) {
    return NextResponse.json({
      error: 'Rate limit exceeded'
    }, { status: 429 })
  }

  // Proceed with request
}
```

## Troubleshooting

### Common Issues

1. **Django Backend Not Responding**
   ```bash
   # Check Django server status
   curl http://localhost:8000/api/health/
   
   # Check Django logs
   tail -f /path/to/django/logs/django.log
   ```

2. **Authentication Failures**
   ```bash
   # Test Django authentication directly
   curl -X POST http://localhost:8000/api/auth/token/ \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin123"}'
   ```

3. **CORS Issues**
   ```python
   # Django settings.py
   CORS_ALLOWED_ORIGINS = [
       "http://localhost:3000",
       "http://127.0.0.1:3000",
   ]
   ```

4. **Database Connection Issues**
   ```bash
   # Check database connection
   python manage.py dbshell
   ```

### Debug Mode

Enable debug logging by setting:
```bash
DEBUG=true
NODE_ENV=development
```

This will provide detailed logs for:
- Django API calls
- Authentication flows
- Error handling
- Fallback mechanisms

## Best Practices

1. **Always use authentication** for protected endpoints
2. **Implement proper error handling** with fallback mechanisms
3. **Cache frequently accessed data** to improve performance
4. **Validate all input** before processing
5. **Use rate limiting** to prevent abuse
6. **Monitor API health** and performance
7. **Log important events** for debugging
8. **Test integration thoroughly** with both unit and e2e tests

## Conclusion

The integration between Next.js frontend and Django backend provides a robust, scalable architecture for the DreamFast AI image generation platform. The proxy pattern ensures seamless communication while maintaining security and performance. The comprehensive error handling and fallback mechanisms ensure high availability and reliability.
