# Django Backend Integration

This document describes the integration between the Next.js frontend and the Django backend for the DreamFast AI image generation platform.

## Overview

The integration allows the Next.js frontend to:
- Authenticate users through Django's authentication system
- Generate images using Django's processing pipeline
- Fetch AI models from Django's model management system
- Monitor task status and health through Django's API

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js       │    │   Django        │    │   DreamFast     │
│   Frontend      │◄──►│   Backend       │◄──►│   Pipeline      │
│                 │    │                 │    │                 │
│ - React UI      │    │ - REST API      │    │ - AI Models     │
│ - API Routes    │    │ - Celery Tasks  │    │ - Processing    │
│ - Auth System   │    │ - User Mgmt     │    │ - Waifu2x       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Configuration

### Environment Variables

Add these environment variables to your `.env.local` file:

```bash
# Django Backend Configuration
DJANGO_API_URL=http://localhost:8000
DJANGO_API_TIMEOUT=30000
DJANGO_API_KEY=your-django-api-key-here

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-nextauth-secret-here
```

### Django Backend Setup

1. **Start Django Backend**:
   ```bash
   cd /Users/bozoegg/Desktop/dreamfast_django
   python manage.py runserver
   ```

2. **Create Django User**:
   ```bash
   python manage.py createsuperuser
   ```

3. **Verify API Endpoints**:
   - Health Check: `GET http://localhost:8000/api/health/`
   - Models: `GET http://localhost:8000/api/v1/models/`
   - Generate: `POST http://localhost:8000/api/generate/`

## API Integration

### Authentication

The frontend supports multiple authentication methods:

1. **Django Token Authentication** (Primary)
2. **NextAuth.js Session** (Fallback)
3. **API Key Authentication** (Legacy)

#### Django Authentication Flow

```typescript
// 1. Authenticate with Django
const response = await fetch('/api/auth/django', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password })
})

const { token, user } = await response.json()

// 2. Use token for subsequent requests
const modelsResponse = await fetch('/api/models?useDjangoBackend=true', {
  headers: { 'Authorization': `Token ${token}` }
})
```

### Image Generation

The image generation flow supports both Django backend and local processing:

```typescript
// Generate image using Django backend
const response = await fetch('/api/generate-image', {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Authorization': `Token ${djangoToken}`
  },
  body: JSON.stringify({
    prompt: "a beautiful landscape",
    useDjangoBackend: true,
    model: "DreamFur",
    width: 512,
    height: 512
  })
})

const { taskId, status, backend } = await response.json()
```

### Model Management

Models can be fetched from either source:

```typescript
// Fetch models from Django backend
const modelsResponse = await fetch('/api/models?useDjangoBackend=true', {
  headers: { 'Authorization': `Token ${djangoToken}` }
})

// Fetch models from local database (fallback)
const localModelsResponse = await fetch('/api/models')
```

## API Endpoints

### Frontend API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/django` | POST | Authenticate with Django backend |
| `/api/generate-image` | POST | Generate image (Django or local) |
| `/api/models` | GET | Get AI models (Django or local) |
| `/api/tasks/[taskId]` | GET | Get task status |
| `/api/django-image/[taskId]` | GET | Proxy Django images |
| `/api/health` | GET | Health check (includes Django status) |

### Django Backend Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/models/` | GET | List AI models |
| `/api/v1/tasks/` | GET | List processing tasks |
| `/api/generate/` | POST | Generate image |
| `/api/task/<task_id>/` | GET | Get task status |
| `/api/health/` | GET | Health check |
| `/api/auth/token/` | POST | Get auth token |

## Data Models

### Django Models

- **AIModel**: AI model information and metadata
- **ProcessingTask**: Image generation tasks
- **UserProfile**: Extended user information
- **APIKey**: API key management
- **GenerationHistory**: User generation history

### Frontend Models

- **aiModels**: Local model cache
- **generatedImages**: Generated image tracking
- **users**: NextAuth.js user data
- **apiKeys**: API key management

## Error Handling

The integration includes comprehensive error handling:

1. **Django Backend Unavailable**: Falls back to local processing
2. **Authentication Failure**: Falls back to NextAuth.js
3. **Model Not Found**: Uses fallback models
4. **Task Timeout**: Returns appropriate error messages

## Development

### Running Both Services

1. **Start Django Backend**:
   ```bash
   cd /Users/bozoegg/Desktop/dreamfast_django
   python manage.py runserver
   ```

2. **Start Next.js Frontend**:
   ```bash
   cd /Users/bozoegg/Desktop/dreamappscloud
   npm run dev
   ```

3. **Verify Integration**:
   - Visit `http://localhost:3000/api/health`
   - Check Django backend status in the response

### Testing Authentication

```bash
# Test Django authentication
curl -X POST http://localhost:3000/api/auth/django \
  -H "Content-Type: application/json" \
  -d '{"username":"your-username","password":"your-password"}'

# Test image generation with Django token
curl -X POST http://localhost:3000/api/generate-image \
  -H "Content-Type: application/json" \
  -H "Authorization: Token your-token-here" \
  -d '{"prompt":"test image","useDjangoBackend":true}'
```

## Troubleshooting

### Common Issues

1. **Django Backend Not Responding**:
   - Check if Django server is running on port 8000
   - Verify `DJANGO_API_URL` environment variable
   - Check Django logs for errors

2. **Authentication Failures**:
   - Verify Django user credentials
   - Check Django token authentication setup
   - Ensure proper CORS configuration

3. **Model Loading Issues**:
   - Verify Django model files exist
   - Check Django model configuration
   - Ensure proper file permissions

4. **Image Generation Failures**:
   - Check Django Celery worker status
   - Verify DreamFast pipeline configuration
   - Check Django task queue

### Debug Mode

Enable debug logging by setting:
```bash
DEBUG=true
```

This will provide detailed logs for:
- Django API calls
- Authentication flows
- Error handling
- Fallback mechanisms

## Migration Guide

### From Local-Only to Django Integration

1. **Update Environment Variables**:
   ```bash
   DJANGO_API_URL=http://localhost:8000
   DJANGO_API_TIMEOUT=30000
   ```

2. **Update Frontend Code**:
   - Use `useDjangoBackend=true` parameter
   - Add Django authentication headers
   - Handle Django-specific responses

3. **Test Integration**:
   - Verify authentication works
   - Test image generation
   - Check model loading
   - Monitor health status

## Performance Considerations

1. **Caching**: Django models are cached locally for performance
2. **Fallbacks**: Local processing available if Django is unavailable
3. **Timeouts**: Configurable timeouts for Django API calls
4. **Queue Management**: Both systems support task queuing

## Security

1. **Token Authentication**: Secure Django token-based auth
2. **CORS Configuration**: Proper cross-origin setup
3. **API Key Management**: Secure API key handling
4. **Input Validation**: Comprehensive input sanitization

## Future Enhancements

1. **Real-time Updates**: WebSocket integration for task status
2. **Batch Processing**: Support for multiple image generation
3. **Advanced Caching**: Redis-based caching layer
4. **Monitoring**: Comprehensive monitoring and alerting
5. **Load Balancing**: Multiple Django backend instances
