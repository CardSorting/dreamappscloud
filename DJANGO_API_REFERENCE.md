# Django Backend API Reference

## Overview

This document provides a comprehensive reference for the Django backend API that powers the DreamFast AI image generation platform. The API follows Django REST Framework conventions and provides both RESTful endpoints and legacy CLI-compatible endpoints.

## Base URL

```
http://localhost:8000/api
```

## Authentication

### Token Authentication
```http
Authorization: Token <your-token>
```

### API Key Authentication
```http
Authorization: ApiKey <your-api-key>
```

### Session Authentication
```http
Cookie: sessionid=<session-id>
```

## API Endpoints

### Core API (v1)

#### Models
```http
GET /api/v1/models/
```
List all available AI models.

**Query Parameters:**
- `architecture` (string): Filter by architecture (sd15, sdxl, vpred)

**Response:**
```json
{
  "count": 10,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "DreamFur",
      "architecture": {
        "id": 1,
        "name": "vpred",
        "display_name": "VPred",
        "description": "VPrediction architecture"
      },
      "architecture_name": "vpred",
      "file_path": "/models/vpred/DreamFur.safetensors",
      "file_size_gb": 2.1,
      "is_fallback": true,
      "is_active": true,
      "recommended_resolutions": [
        {"width": 512, "height": 512, "label": "Square"},
        {"width": 768, "height": 512, "label": "Landscape"}
      ],
      "recommended_resolutions_display": [
        "512x512 (Square)",
        "768x512 (Landscape)"
      ],
      "recommended_cfg": {"min": 1.0, "max": 20.0, "default": 7.0},
      "cfg_range": "1.0-20.0 (default: 7.0)",
      "recommended_steps": {"min": 1, "max": 50, "default": 20},
      "steps_range": "1-50 (default: 20)",
      "recommended_samplers": ["DPM++ 2M", "Euler a", "DDIM"],
      "prediction_type": "v_prediction",
      "default_prompts": ["furry", "anthropomorphic"],
      "loading_time_seconds": 10.5,
      "memory_usage_mb": 2048,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Tasks
```http
GET /api/v1/tasks/
POST /api/v1/tasks/
GET /api/v1/tasks/{id}/
PUT /api/v1/tasks/{id}/
DELETE /api/v1/tasks/{id}/
```

**GET /api/v1/tasks/** - List processing tasks
**Query Parameters:**
- `status` (string): Filter by status (pending, processing, completed, failed)

**POST /api/v1/tasks/** - Create a new processing task
```json
{
  "prompt": "a beautiful landscape",
  "negative_prompt": "blurry, low quality",
  "width": 512,
  "height": 512,
  "num_inference_steps": 20,
  "guidance_scale": 7.0,
  "seed": 42,
  "scheduler": "DPM++ 2M",
  "model_id": 1,
  "model_config_id": 1,
  "lora_scale": 1.0,
  "enable_waifu2x": true,
  "waifu2x_method": "modern_ai",
  "waifu2x_scale": 2.0,
  "waifu2x_noise_level": 1,
  "waifu2x_style": "art",
  "waifu2x_tta": false
}
```

**Response:**
```json
{
  "id": 1,
  "task_id": "uuid-string",
  "user": 1,
  "status": "pending",
  "priority": 0,
  "progress_percentage": 0,
  "prompt": "a beautiful landscape",
  "negative_prompt": "blurry, low quality",
  "width": 512,
  "height": 512,
  "num_inference_steps": 20,
  "guidance_scale": 7.0,
  "seed": 42,
  "scheduler": "DPM++ 2M",
  "model": {
    "id": 1,
    "name": "DreamFur",
    "architecture": {
      "id": 1,
      "name": "vpred",
      "display_name": "VPred"
    },
    "file_path": "/models/vpred/DreamFur.safetensors",
    "file_size_gb": 2.1,
    "is_fallback": true,
    "is_active": true
  },
  "model_config": null,
  "lora_scale": 1.0,
  "enable_waifu2x": true,
  "waifu2x_method": "modern_ai",
  "waifu2x_scale": 2.0,
  "waifu2x_noise_level": 1,
  "waifu2x_style": "art",
  "waifu2x_tta": false,
  "output_image_path": null,
  "output_image_url": null,
  "model_loading_time": null,
  "inference_time": null,
  "waifu2x_time": null,
  "total_time": null,
  "memory_usage_mb": null,
  "peak_memory_mb": null,
  "error_message": null,
  "error_traceback": null,
  "waifu2x_metadata": null,
  "created_at": "2024-01-01T00:00:00Z",
  "started_at": null,
  "completed_at": null,
  "is_completed": false,
  "is_failed": false,
  "is_processing": false,
  "duration": null
}
```

### Legacy CLI-Compatible Endpoints

#### Generate Image
```http
POST /api/generate/
Content-Type: application/json
```

**Request Body:**
```json
{
  "prompt": "a beautiful landscape",
  "negative_prompt": "blurry, low quality",
  "width": 512,
  "height": 512,
  "steps": 20,
  "cfg_scale": 7.0,
  "seed": 42,
  "scheduler": "DPM++ 2M",
  "model_name": "DreamFur",
  "enable_waifu2x": true,
  "waifu2x_method": "modern_ai",
  "waifu2x_scale": 2.0,
  "waifu2x_noise_level": 1,
  "waifu2x_style": "art",
  "waifu2x_tta": false
}
```

**Response:**
```json
{
  "success": true,
  "task_id": "uuid-string",
  "status": "pending",
  "message": "Task created and queued for processing"
}
```

#### List Models
```http
GET /api/models/
```

**Response:**
```json
{
  "success": true,
  "available_models": {
    "DreamFur": {
      "name": "DreamFur",
      "path": "/models/vpred/DreamFur.safetensors",
      "size_gb": 2.1,
      "architecture": "vpred",
      "is_fallback": true,
      "recommended_resolutions": [
        {"width": 512, "height": 512, "label": "Square"}
      ],
      "recommended_cfg": {"min": 1.0, "max": 20.0, "default": 7.0},
      "recommended_steps": {"min": 1, "max": 50, "default": 20},
      "recommended_samplers": ["DPM++ 2M", "Euler a"],
      "prediction_type": "v_prediction",
      "default_prompts": ["furry", "anthropomorphic"]
    }
  },
  "model_count": 1,
  "model_directory": "/models",
  "architectures": ["sd15", "sdxl", "vpred"]
}
```

#### Task Status
```http
GET /api/task/{task_id}/
```

**Response:**
```json
{
  "task_id": "uuid-string",
  "status": "completed",
  "progress_percentage": 100,
  "created_at": "2024-01-01T00:00:00Z",
  "started_at": "2024-01-01T00:00:00Z",
  "completed_at": "2024-01-01T00:00:00Z",
  "output_url": "/media/generated/image.png",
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

### RBAC API Endpoints

#### Check Admin Access
```http
GET /api/auth/check-admin-access/
```

**Response:**
```json
{
  "hasAdminAccess": true,
  "userId": "1",
  "userEmail": "admin@example.com",
  "username": "admin"
}
```

#### System Setup Check
```http
GET /api/admin/setup/check/
```

**Response:**
```json
{
  "needsSetup": false
}
```

#### Create Super Admin
```http
POST /api/admin/setup/create-super-admin/
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@example.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Super admin created successfully",
  "userId": "1"
}
```

#### Role Management
```http
GET /api/admin/roles/
POST /api/admin/roles/
PUT /api/admin/roles/{role_id}/
DELETE /api/admin/roles/{role_id}/
```

**GET /api/admin/roles/** - List all roles
**Response:**
```json
{
  "roles": [
    {
      "id": "uuid-string",
      "name": "Super Admin",
      "description": "Full system access",
      "is_system": true,
      "color": "#ef4444",
      "icon": "shield-check",
      "user_count": 1,
      "permission_count": 31,
      "permissions": [
        {
          "id": "uuid-string",
          "name": "users.create",
          "resource": "users",
          "action": "create",
          "description": "Create new users"
        }
      ],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "availablePermissions": [
    {
      "id": "uuid-string",
      "name": "users.create",
      "resource": "users",
      "action": "create",
      "description": "Create new users"
    }
  ]
}
```

**POST /api/admin/roles/** - Create a new role
```json
{
  "name": "Content Moderator",
  "description": "Can moderate content and manage users",
  "permissions": ["permission-id-1", "permission-id-2"]
}
```

#### User Management
```http
GET /api/admin/users/
PUT /api/admin/users/{user_id}/roles/
GET /api/admin/users/{user_id}/permissions/
```

**GET /api/admin/users/** - List all users
**Query Parameters:**
- `page` (int): Page number
- `limit` (int): Items per page
- `search` (string): Search term

**Response:**
```json
{
  "users": [
    {
      "id": "1",
      "name": "Admin User",
      "username": "admin",
      "email": "admin@example.com",
      "image": null,
      "emailVerified": true,
      "roles": [
        {
          "id": "uuid-string",
          "name": "Super Admin",
          "description": "Full system access"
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
    "total": 1,
    "pages": 1
  }
}
```

**PUT /api/admin/users/{user_id}/roles/** - Update user roles
```json
{
  "roles": ["role-id-1", "role-id-2"]
}
```

#### Audit Logs
```http
GET /api/admin/audit-logs/
```

**Query Parameters:**
- `page` (int): Page number
- `limit` (int): Items per page

**Response:**
```json
{
  "logs": [
    {
      "id": "uuid-string",
      "action": "role_assigned",
      "performed_by": {
        "id": "1",
        "username": "admin",
        "email": "admin@example.com"
      },
      "target_user": {
        "id": "2",
        "username": "user",
        "email": "user@example.com"
      },
      "target_role": {
        "id": "uuid-string",
        "name": "Content Moderator"
      },
      "target_permission": null,
      "details": "Assigned role 'Content Moderator' to user 'user'",
      "ip_address": "127.0.0.1",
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
```http
GET /api/health/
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

### API Info
```http
GET /api/info/
```

**Response:**
```json
{
  "name": "DreamFast API",
  "version": "1.0.0",
  "description": "AI Image Generation API with Waifu2x Enhancement",
  "endpoints": {
    "models": "/api/v1/models/",
    "tasks": "/api/v1/tasks/",
    "generate": "/api/generate/",
    "health": "/api/health/"
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional error details (optional)"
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

## Authentication Endpoints

### Get Auth Token
```http
POST /api/auth/token/
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "9944b09199c62bcf9418ad846dd0e4bbdfc6ee4b"
}
```

## Data Models

### AIModel
```python
class AIModel(models.Model):
    name = models.CharField(max_length=200)
    architecture = models.ForeignKey(ModelArchitecture, on_delete=models.CASCADE)
    file_path = models.CharField(max_length=500)
    file_size_gb = models.FloatField()
    is_fallback = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    recommended_resolutions = models.JSONField(default=list)
    recommended_cfg = models.JSONField(default=dict)
    recommended_steps = models.JSONField(default=dict)
    recommended_samplers = models.JSONField(default=list)
    prediction_type = models.CharField(max_length=50, blank=True)
    default_prompts = models.JSONField(default=list)
    loading_time_seconds = models.FloatField(null=True, blank=True)
    memory_usage_mb = models.IntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
```

### ProcessingTask
```python
class ProcessingTask(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    task_id = models.UUIDField(default=uuid.uuid4, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    priority = models.IntegerField(default=0)
    progress_percentage = models.IntegerField(default=0)
    
    # Generation parameters
    prompt = models.TextField()
    negative_prompt = models.TextField(blank=True)
    width = models.IntegerField(default=512)
    height = models.IntegerField(default=512)
    num_inference_steps = models.IntegerField(default=20)
    guidance_scale = models.FloatField(default=7.0)
    seed = models.IntegerField(null=True, blank=True)
    scheduler = models.CharField(max_length=50, default='DPM++ 2M')
    model = models.ForeignKey(AIModel, on_delete=models.CASCADE)
    model_config = models.ForeignKey(ModelConfiguration, on_delete=models.SET_NULL, null=True, blank=True)
    lora_scale = models.FloatField(default=1.0)
    
    # Waifu2x parameters
    enable_waifu2x = models.BooleanField(default=True)
    waifu2x_method = models.CharField(max_length=50, default='modern_ai')
    waifu2x_scale = models.FloatField(default=2.0)
    waifu2x_noise_level = models.IntegerField(default=1)
    waifu2x_style = models.CharField(max_length=50, default='art')
    waifu2x_tta = models.BooleanField(default=False)
    
    # Output
    output_image_path = models.CharField(max_length=500, blank=True)
    output_image_url = models.URLField(blank=True)
    
    # Performance metrics
    model_loading_time = models.FloatField(null=True, blank=True)
    inference_time = models.FloatField(null=True, blank=True)
    waifu2x_time = models.FloatField(null=True, blank=True)
    total_time = models.FloatField(null=True, blank=True)
    memory_usage_mb = models.IntegerField(null=True, blank=True)
    peak_memory_mb = models.IntegerField(null=True, blank=True)
    
    # Error handling
    error_message = models.TextField(blank=True)
    error_traceback = models.TextField(blank=True)
    waifu2x_metadata = models.JSONField(default=dict)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
```

## Rate Limiting

Rate limiting is implemented based on user subscription tier:

- **Free**: 10 requests/hour, 100 requests/day
- **Basic**: 50 requests/hour, 500 requests/day
- **Pro**: 200 requests/hour, 2000 requests/day
- **Enterprise**: Unlimited

Rate limit headers:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## WebSocket Support

Real-time task status updates via WebSocket:

```javascript
const ws = new WebSocket('ws://localhost:8000/ws/tasks/')
ws.onmessage = function(event) {
    const data = JSON.parse(event.data)
    console.log('Task update:', data)
}
```

## SDK Examples

### Python
```python
import requests

# Authenticate
response = requests.post('http://localhost:8000/api/auth/token/', {
    'username': 'admin',
    'password': 'admin123'
})
token = response.json()['token']

# Generate image
headers = {'Authorization': f'Token {token}'}
response = requests.post('http://localhost:8000/api/generate/', {
    'prompt': 'a beautiful landscape',
    'width': 512,
    'height': 512
}, headers=headers)

task_id = response.json()['task_id']

# Check status
status_response = requests.get(f'http://localhost:8000/api/task/{task_id}/', headers=headers)
print(status_response.json())
```

### JavaScript
```javascript
// Authenticate
const authResponse = await fetch('http://localhost:8000/api/auth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
})
const { token } = await authResponse.json()

// Generate image
const generateResponse = await fetch('http://localhost:8000/api/generate/', {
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

const { task_id } = await generateResponse.json()

// Check status
const statusResponse = await fetch(`http://localhost:8000/api/task/${task_id}/`, {
    headers: { 'Authorization': `Token ${token}` }
})
const status = await statusResponse.json()
console.log(status)
```

## Testing

### Django REST Framework Browsable API
Visit `http://localhost:8000/api/` to access the browsable API interface.

### cURL Examples
```bash
# Get auth token
curl -X POST http://localhost:8000/api/auth/token/ \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Generate image
curl -X POST http://localhost:8000/api/generate/ \
  -H "Content-Type: application/json" \
  -H "Authorization: Token your-token-here" \
  -d '{"prompt":"a beautiful landscape","width":512,"height":512}'

# Check task status
curl -X GET http://localhost:8000/api/task/task-id-here/ \
  -H "Authorization: Token your-token-here"

# List models
curl -X GET http://localhost:8000/api/v1/models/ \
  -H "Authorization: Token your-token-here"
```

## Documentation

- **Swagger UI**: `http://localhost:8000/api/docs/`
- **ReDoc**: `http://localhost:8000/api/redoc/`
- **Schema**: `http://localhost:8000/api/schema/`

## Changelog

### Version 1.0.0 (2024-01-01)
- Initial Django backend release
- RESTful API with Django REST Framework
- RBAC system implementation
- Image generation with Celery task queue
- Waifu2x enhancement integration
- Comprehensive error handling
- Rate limiting implementation
- WebSocket support for real-time updates
