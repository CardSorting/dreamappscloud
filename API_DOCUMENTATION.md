# DreamFast API Documentation

## Overview

This document provides comprehensive API documentation for the DreamFast AI image generation platform, which consists of a Next.js frontend integrated with a Django backend. The API follows RESTful principles and uses Django REST Framework patterns.

## Base URLs

- **Next.js Frontend API**: `http://localhost:3000/api`
- **Django Backend API**: `http://localhost:8000/api`

## Authentication

The API supports multiple authentication methods:

### 1. Django Token Authentication (Primary)

```http
Authorization: Token <your-token>
```

### 2. API Key Authentication

```http
Authorization: ApiKey <your-api-key>
```

### 3. Session Authentication (Django Sessions)

```http
Cookie: sessionid=<session-id>; csrftoken=<csrf-token>
```

## API Endpoints

### Authentication

#### Django Authentication

```http
POST /api/auth/django
Content-Type: application/json

{
  "username": "string",
  "password": "string"
}
```

**Response:**

```json
{
  "success": true,
  "token": "string",
  "user": {
    "id": 1,
    "username": "string",
    "email": "string",
    "first_name": "string",
    "last_name": "string",
    "is_staff": boolean,
    "is_active": boolean
  }
}
```

#### Token Verification

```http
GET /api/auth/django
Authorization: Token <token>
```

### AI Models

#### List Models

```http
GET /api/models
Authorization: Token <token>
```

**Query Parameters:**

- `search` (string): Search models by name or description
- `category` (string): Filter by category (anime, realistic, furry)
- `modelType` (string): Filter by model type
- `architecture` (string): Filter by architecture (sd15, sdxl, vpred)

**Response:**

```json
{
  "models": [
    {
      "id": "string",
      "name": "string",
      "creator": "string",
      "category": "string",
      "modelType": "string",
      "baseModel": "string",
      "description": "string",
      "longDescription": "string",
      "version": "string",
      "modelPath": "string",
      "images": [],
      "tags": [],
      "trainedWords": [],
      "rating": 4.5,
      "ratingCount": 0,
      "favoriteCount": 0,
      "commentCount": 0,
      "nsfw": false,
      "isFeatured": boolean,
      "isEditorChoice": boolean,
      "isTrending": boolean,
      "isNewRelease": boolean,
      "releaseDate": "2024-01-01T00:00:00Z",
      "lastUpdated": "2024-01-01T00:00:00Z",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z",
      "djangoModel": {
        "architecture": {
          "id": 1,
          "name": "string",
          "display_name": "string",
          "description": "string"
        },
        "recommendedResolutions": [
          {
            "width": 512,
            "height": 512,
            "label": "string"
          }
        ],
        "recommendedCfg": {
          "min": 1.0,
          "max": 20.0,
          "default": 7.0
        },
        "recommendedSteps": {
          "min": 1,
          "max": 50,
          "default": 20
        },
        "recommendedSamplers": ["string"],
        "predictionType": "string",
        "defaultPrompts": ["string"],
        "loadingTimeSeconds": 10.5,
        "memoryUsageMb": 2048
      }
    }
  ],
  "count": 10,
  "backend": "django",
  "source": "django-backend",
  "user": "string"
}
```

### Image Generation

#### Generate Image

```http
POST /api/generate-image
Authorization: Token <token>
Content-Type: application/json

{
  "prompt": "string",
  "negativePrompt": "string",
  "width": 512,
  "height": 512,
  "samplingMethod": "DPM++ 2M",
  "samplingSteps": 20,
  "cfgScale": 7,
  "seed": "string",
  "model": "string",
  "isPublic": true
}
```

**Response:**

```json
{
  "taskId": "string",
  "status": "pending",
  "message": "Task created and queued for processing",
  "backend": "django",
  "user": "string"
}
```

#### Get Task Status

```http
GET /api/tasks/{taskId}
Authorization: Token <token>
```

**Response:**

```json
{
  "task_id": "string",
  "status": "completed",
  "progress_percentage": 100,
  "created_at": "2024-01-01T00:00:00Z",
  "started_at": "2024-01-01T00:00:00Z",
  "completed_at": "2024-01-01T00:00:00Z",
  "output_url": "string",
  "stats": {
    "inference_time": 10.5,
    "waifu2x_time": 5.2,
    "total_time": 15.7,
    "memory_usage_mb": 2048,
    "peak_memory_mb": 3072
  },
  "waifu2x_info": {
    "method": "modern_ai",
    "scale": 2.0,
    "noise_level": 1,
    "style": "art"
  }
}
```

### Admin Management

#### Check Admin Access

```http
GET /api/auth/check-admin-access
Authorization: Token <token>
```

**Response:**

```json
{
  "hasAdminAccess": true,
  "userId": "string",
  "userEmail": "string",
  "username": "string"
}
```

#### System Setup Check

```http
GET /api/admin/setup/check
```

**Response:**

```json
{
  "needsSetup": false
}
```

#### Create Super Admin

```http
POST /api/admin/setup/create-super-admin
Content-Type: application/json

{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Super admin created successfully",
  "userId": "string"
}
```

### Role Management

#### List Roles

```http
GET /api/admin/roles
Authorization: Token <token>
```

**Response:**

```json
{
  "roles": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "is_system": boolean,
      "color": "string",
      "icon": "string",
      "user_count": 5,
      "permission_count": 10,
      "permissions": [
        {
          "id": "string",
          "name": "string",
          "resource": "string",
          "action": "string",
          "description": "string"
        }
      ],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "availablePermissions": [
    {
      "id": "string",
      "name": "string",
      "resource": "string",
      "action": "string",
      "description": "string"
    }
  ]
}
```

#### Create Role

```http
POST /api/admin/roles
Authorization: Token <token>
Content-Type: application/json

{
  "name": "string",
  "description": "string",
  "permissions": ["permission-id-1", "permission-id-2"]
}
```

**Response:**

```json
{
  "role": {
    "id": "string",
    "name": "string",
    "description": "string",
    "is_system": false,
    "color": "string",
    "icon": "string",
    "user_count": 0,
    "permission_count": 2,
    "permissions": [
      {
        "id": "string",
        "name": "string",
        "resource": "string",
        "action": "string",
        "description": "string"
      }
    ],
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

#### Update Role

```http
PUT /api/admin/roles/{roleId}
Authorization: Token <token>
Content-Type: application/json

{
  "name": "string",
  "description": "string",
  "permissions": ["permission-id-1", "permission-id-2"]
}
```

#### Delete Role

```http
DELETE /api/admin/roles/{roleId}
Authorization: Token <token>
```

**Response:**

```json
{
  "success": true,
  "message": "Role deleted successfully"
}
```

### User Management

#### List Users

```http
GET /api/admin/users
Authorization: Token <token>
```

**Query Parameters:**

- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `search` (string): Search users by name, username, or email

**Response:**

```json
{
  "users": [
    {
      "id": "string",
      "name": "string",
      "username": "string",
      "email": "string",
      "image": null,
      "emailVerified": true,
      "roles": [
        {
          "id": "string",
          "name": "string",
          "description": "string"
        }
      ],
      "rolesCount": 1,
      "isActive": true,
      "dateJoined": "2024-01-01T00:00:00Z",
      "lastLogin": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

#### Update User Roles

```http
PUT /api/admin/users/{userId}/roles
Authorization: Token <token>
Content-Type: application/json

{
  "roles": ["role-id-1", "role-id-2"]
}
```

**Response:**

```json
{
  "success": true,
  "message": "User roles updated successfully",
  "roles": [
    {
      "id": "string",
      "name": "string",
      "description": "string"
    }
  ]
}
```

#### Get User Permissions

```http
GET /api/admin/users/{userId}/permissions
Authorization: Token <token>
```

**Response:**

```json
{
  "permissions": [
    {
      "id": "string",
      "name": "string",
      "resource": "string",
      "action": "string",
      "description": "string"
    }
  ],
  "roles": [
    {
      "id": "string",
      "name": "string",
      "description": "string"
    }
  ]
}
```

### Audit Logs

#### Get Audit Logs

```http
GET /api/admin/audit-logs
Authorization: Token <token>
```

**Query Parameters:**

- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)

**Response:**

```json
{
  "logs": [
    {
      "id": "string",
      "action": "string",
      "performed_by": {
        "id": "string",
        "username": "string",
        "email": "string"
      },
      "target_user": {
        "id": "string",
        "username": "string",
        "email": "string"
      },
      "target_role": {
        "id": "string",
        "name": "string"
      },
      "target_permission": {
        "id": "string",
        "name": "string"
      },
      "details": "string",
      "ip_address": "string",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

### Health Check

#### System Health

```http
GET /api/health
```

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00Z",
  "database": "connected",
  "models": {
    "total": 10,
    "active": 10
  },
  "pipelines": {
    "total": 3,
    "ready": 3
  },
  "queue": {
    "size": 0
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional error details (optional)",
  "code": "ERROR_CODE (optional)"
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error
- `503` - Service Unavailable

## Data Models

### AIModel

```typescript
interface AIModel {
  id: string;
  name: string;
  architecture: {
    id: number;
    name: string;
    display_name: string;
    description: string;
  };
  file_path: string;
  file_size_gb: number;
  is_fallback: boolean;
  is_active: boolean;
  recommended_resolutions: Array<{
    width: number;
    height: number;
    label: string;
  }>;
  recommended_cfg: {
    min: number;
    max: number;
    default: number;
  };
  recommended_steps: {
    min: number;
    max: number;
    default: number;
  };
  recommended_samplers: string[];
  prediction_type?: string;
  default_prompts?: string[];
  loading_time_seconds?: number;
  memory_usage_mb?: number;
  created_at: string;
  updated_at: string;
}
```

### ProcessingTask

```typescript
interface ProcessingTask {
  id: string;
  task_id: string;
  user: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  progress_percentage: number;
  prompt: string;
  negative_prompt?: string;
  width: number;
  height: number;
  num_inference_steps: number;
  guidance_scale: number;
  seed?: number;
  scheduler: string;
  model: AIModel;
  model_config?: ModelConfiguration;
  lora_scale?: number;
  enable_waifu2x: boolean;
  waifu2x_method: string;
  waifu2x_scale: number;
  waifu2x_noise_level: number;
  waifu2x_style: string;
  waifu2x_tta: boolean;
  output_image_path?: string;
  output_image_url?: string;
  model_loading_time?: number;
  inference_time?: number;
  waifu2x_time?: number;
  total_time?: number;
  memory_usage_mb?: number;
  peak_memory_mb?: number;
  error_message?: string;
  error_traceback?: string;
  waifu2x_metadata?: object;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  is_completed: boolean;
  is_failed: boolean;
  is_processing: boolean;
  duration?: number;
}
```

### Role

```typescript
interface Role {
  id: string;
  name: string;
  description: string;
  is_system: boolean;
  color: string;
  icon: string;
  user_count: number;
  permission_count: number;
  permissions: Permission[];
  created_at: string;
  updated_at: string;
}
```

### Permission

```typescript
interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description: string;
}
```

### User

```typescript
interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  image?: string;
  emailVerified: boolean;
  roles: Role[];
  rolesCount: number;
  isActive: boolean;
  dateJoined: string;
  lastLogin?: string;
}
```

## Rate Limiting

The API implements rate limiting based on user subscription tier:

- **Free**: 10 requests/hour, 100 requests/day
- **Basic**: 50 requests/hour, 500 requests/day
- **Pro**: 200 requests/hour, 2000 requests/day
- **Enterprise**: Unlimited

Rate limit headers are included in responses:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## Webhooks

The API supports webhooks for real-time notifications:

### Task Completion Webhook

```http
POST /webhooks/task-completed
Content-Type: application/json
X-Webhook-Signature: <signature>

{
  "task_id": "string",
  "status": "completed",
  "output_url": "string",
  "user_id": "string"
}
```

## SDK Examples

### JavaScript/TypeScript

```typescript
import { DreamFastAPI } from '@dreamfast/api-client';

const api = new DreamFastAPI({
  baseURL: 'http://localhost:3000/api',
  token: 'your-token-here',
});

// Generate an image
const task = await api.generateImage({
  prompt: 'a beautiful landscape',
  width: 512,
  height: 512,
  model: 'DreamFur',
});

// Check task status
const status = await api.getTaskStatus(task.taskId);

// List models
const models = await api.getModels({
  category: 'anime',
  search: 'dream',
});
```

### Python

```python
from dreamfast_api import DreamFastClient

client = DreamFastClient(
    base_url='http://localhost:3000/api',
    token='your-token-here'
)

# Generate an image
task = client.generate_image(
    prompt='a beautiful landscape',
    width=512,
    height=512,
    model='DreamFur'
)

# Check task status
status = client.get_task_status(task.task_id)

# List models
models = client.get_models(category='anime', search='dream')
```

## Testing

### Postman Collection

A Postman collection is available for testing all endpoints:

- Import the collection from `/docs/postman/DreamFast-API.postman_collection.json`
- Set up environment variables for authentication
- Run the collection to test all endpoints

### cURL Examples

```bash
# Authenticate
curl -X POST http://localhost:3000/api/auth/django \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Generate image
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Token your-token-here" \
  -d '{"prompt":"a beautiful landscape","width":512,"height":512}'

# Check task status
curl -X GET http://localhost:3000/api/tasks/task-id-here \
  -H "Authorization: Token your-token-here"
```

## Changelog

### Version 1.0.0 (2024-01-01)

- Initial API release
- Django backend integration
- RBAC system implementation
- Image generation with Waifu2x enhancement
- Admin management interface
- Comprehensive error handling
- Rate limiting implementation

## Support

For API support and questions:

- Documentation: [API Documentation](http://localhost:3000/api/docs)
- Issues: [GitHub Issues](https://github.com/your-repo/issues)
- Email: support@dreamfast.ai

## License

This API is proprietary software. Unauthorized use is prohibited.
