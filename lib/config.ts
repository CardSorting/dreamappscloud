/**
 * Configuration management for Django integration
 */

export const config = {
  // Django Backend Configuration
  django: {
    apiUrl: process.env.DJANGO_API_URL ?? 'http://localhost:8000',
    timeout: parseInt(process.env.DJANGO_API_TIMEOUT ?? '30000'),
    apiKey: process.env.DJANGO_API_KEY,
  },

  // Next.js Configuration
  nextjs: {
    baseUrl: process.env.NEXTAUTH_URL ?? 'http://localhost:3000',
    secret: process.env.NEXTAUTH_SECRET,
  },

  // Database Configuration
  database: {
    url: process.env.DATABASE_URL ?? 'file:./sqlite.db',
  },

  // DreamFast Configuration
  dreamfast: {
    pythonPath:
      process.env.DREAMFAST_PYTHON_PATH ??
      '/Users/bozoegg/.pyenv/versions/3.10.12/bin/python3',
    scriptPath:
      process.env.DREAMFAST_SCRIPT_PATH ??
      '/Users/bozoegg/Desktop/dreamfast/production_pipeline.py',
    modelPath:
      process.env.DREAMFAST_MODEL_PATH ??
      '/Users/bozoegg/Desktop/dreamfast/model/sd15/GALFreak.safetensors',
    modelDirectory:
      process.env.DREAMFAST_MODEL_DIRECTORY ??
      '/Users/bozoegg/Desktop/dreamfast/model',
  },

  // Queue Configuration
  queue: {
    redisUrl: process.env.QUEUE_REDIS_URL ?? 'redis://localhost:6379',
    maxWorkers: parseInt(process.env.QUEUE_MAX_WORKERS ?? '4'),
    maxConcurrentJobs: parseInt(process.env.QUEUE_MAX_CONCURRENT_JOBS ?? '2'),
  },

  // File Upload Configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE ?? '10485760'), // 10MB
    uploadDir: process.env.UPLOAD_DIR ?? './public/uploads',
  },

  // Development Configuration
  development: {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    debug: process.env.DEBUG === 'true',
  },
};

/**
 * Validate configuration
 */
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check required Django configuration
  if (!config.django.apiUrl) {
    errors.push('DJANGO_API_URL is required');
  }

  // Check required NextAuth configuration
  if (!config.nextjs.secret) {
    errors.push('NEXTAUTH_SECRET is required');
  }

  // Check DreamFast configuration
  if (!config.dreamfast.pythonPath) {
    errors.push('DREAMFAST_PYTHON_PATH is required');
  }

  if (!config.dreamfast.scriptPath) {
    errors.push('DREAMFAST_SCRIPT_PATH is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get Django API URL with proper formatting
 */
export function getDjangoApiUrl(endpoint: string = ''): string {
  const baseUrl = config.django.apiUrl.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.replace(/^\//, ''); // Remove leading slash

  if (cleanEndpoint) {
    return `${baseUrl}/${cleanEndpoint}`;
  }

  return baseUrl;
}

/**
 * Check if Django backend is enabled
 */
export function isDjangoBackendEnabled(): boolean {
  return (
    !!config.django.apiUrl && config.django.apiUrl !== 'http://localhost:8000'
  );
}

/**
 * Get authentication headers for Django API
 */
export function getDjangoAuthHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Token ${token}`;
  } else if (config.django.apiKey) {
    headers['Authorization'] = `Bearer ${config.django.apiKey}`;
  }

  return headers;
}
