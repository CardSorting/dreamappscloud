/**
 * Django Schema Types for Frontend
 *
 * This file defines TypeScript interfaces that match the Django backend models.
 * Since we're using Django as the primary backend, we don't need local database tables.
 * Instead, we use these types for type safety when working with Django API responses.
 */

// Django User Model (from django.contrib.auth.models.User)
export interface DjangoUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_active: boolean;
  date_joined: string;
  last_login: string | null;
}

// Django Category
export interface DjangoCategory {
  id: string;
  name: string;
  icon: string;
  app_count: number;
  featured_apps: string[];
  created_at: string;
  updated_at: string;
}

// Django Review
export interface DjangoReview {
  id: string;
  model: string;
  user_name: string;
  user_avatar: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  helpful: number;
  created_at: string;
  updated_at: string;
}

// Django Model Architecture
export interface DjangoModelArchitecture {
  id: number;
  name: 'sd15' | 'sdxl' | 'vpred';
  display_name: string;
  description: string;
  created_at: string;
}

// Django AI Model
export interface DjangoAIModel {
  id: string; // Changed to string for UUID
  name: string;
  slug: string;
  creator: string;
  category: DjangoCategory | null;
  architecture: DjangoModelArchitecture;
  file_path: string;
  file_size_gb: number;
  is_fallback: boolean;
  is_active: boolean;

  // Frontend-compatible fields
  description: string;
  long_description: string;
  version: string;
  model_type: string;
  base_model: string;
  images: string[];
  tags: string[];
  trained_words: string[];
  rating: number;
  rating_count: number;
  favorite_count: number;
  comment_count: number;
  nsfw: boolean;
  is_featured: boolean;
  is_editor_choice: boolean;
  is_trending: boolean;
  is_new_release: boolean;
  release_date: string;
  last_updated: string;

  // Backend-specific fields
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
  prediction_type: string;
  default_prompts: Record<string, any>;
  loading_time_seconds: number;
  memory_usage_mb: number;
  created_at: string;
  updated_at: string;
}

// Django LoRA Adapter
export interface DjangoLoRAAdapter {
  id: number;
  name: string;
  file_path: string;
  adapter_name: string;
  architecture: number | null;
  lora_scale_min: number;
  lora_scale_max: number;
  lora_scale_default: number;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Django Model Configuration
export interface DjangoModelConfiguration {
  id: number;
  name: string;
  description: string;
  model: number;
  lora_adapter: number | null;
  lora_scale: number;
  default_width: number;
  default_height: number;
  default_steps: number;
  default_cfg_scale: number;
  default_scheduler: string;
  enable_waifu2x: boolean;
  waifu2x_method: string;
  waifu2x_scale: number;
  waifu2x_noise_level: number;
  waifu2x_style: 'art' | 'photo' | 'face';
  is_active: boolean;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

// Django Processing Task
export interface DjangoProcessingTask {
  id: number;
  task_id: string;
  user: number | null;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  progress_percentage: number;
  prompt: string;
  negative_prompt: string;
  width: number;
  height: number;
  num_inference_steps: number;
  guidance_scale: number;
  seed: number | null;
  scheduler: string;
  model: number;
  model_config: number | null;
  lora_scale: number | null;
  enable_waifu2x: boolean;
  waifu2x_method: string;
  waifu2x_scale: number;
  waifu2x_noise_level: number;
  waifu2x_style: string;
  waifu2x_tta: boolean;
  output_image_path: string;
  output_image_url: string;
  model_loading_time: number;
  inference_time: number;
  waifu2x_time: number;
  total_time: number;
  memory_usage_mb: number;
  peak_memory_mb: number;
  error_message: string;
  error_traceback: string;
  waifu2x_metadata: Record<string, any>;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
}

// Django Processing Queue
export interface DjangoProcessingQueue {
  id: number;
  task: number;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  queue_position: number;
  estimated_wait_time: number;
  scheduled_at: string | null;
  created_at: string;
}

// Django User Profile
export interface DjangoUserProfile {
  id: number;
  user: number;
  default_model: DjangoAIModel | null;
  default_configuration: DjangoModelConfiguration | null;
  default_width: number;
  default_height: number;
  default_steps: number;
  default_cfg_scale: number;
  default_scheduler: string;
  enable_waifu2x_by_default: boolean;
  default_waifu2x_method: string;
  default_waifu2x_scale: number;
  total_generations: number;
  total_images_generated: number;
  total_processing_time: number;
  max_concurrent_tasks: number;
  daily_generation_limit: number;
  monthly_generation_limit: number;
  subscription_tier: 'free' | 'basic' | 'pro' | 'enterprise';
  subscription_expires_at: string | null;
  is_premium_user: boolean;
  remaining_daily_generations: number;
  created_at: string;
  updated_at: string;
}

// Django Generation History
export interface DjangoGenerationHistory {
  id: number;
  user: number;
  task: number;
  is_favorite: boolean;
  rating: number | null;
  tags: string[];
  notes: string;
  is_public: boolean;
  share_token: string;
  created_at: string;
}

// Django API Key
export interface DjangoAPIKey {
  id: number;
  name: string;
  user: number;
  key: string;
  can_generate_images: boolean;
  can_manage_models: boolean;
  can_access_admin: boolean;
  requests_per_hour: number;
  requests_per_day: number;
  total_requests: number;
  last_used_at: string | null;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

// Django API Log
export interface DjangoAPILog {
  id: number;
  user: number | null;
  api_key: number | null;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  request_data: Record<string, any>;
  status_code: number;
  response_data: Record<string, any>;
  response_time_ms: number;
  error_message: string;
  error_traceback: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

// Django System Notification
export interface DjangoSystemNotification {
  id: number;
  title: string;
  message: string;
  notification_type: 'info' | 'warning' | 'error' | 'maintenance';
  target_users: number[];
  target_subscription_tiers: string[];
  is_active: boolean;
  show_on_login: boolean;
  show_in_api: boolean;
  start_at: string;
  end_at: string | null;
  created_at: string;
  updated_at: string;
}

// Frontend-specific types that map to Django models
export interface FrontendAIModel {
  id: string;
  name: string;
  creator: string;
  category: string;
  modelType: string;
  baseModel: string;
  description: string;
  longDescription: string;
  version: string;
  modelPath: string;
  images: string[];
  tags: string[];
  trainedWords: string[];
  rating: number;
  ratingCount: number;
  favoriteCount: number;
  commentCount: number;
  nsfw: boolean;
  isFeatured: boolean;
  isEditorChoice: boolean;
  isTrending: boolean;
  isNewRelease: boolean;
  releaseDate: Date;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
  // Django-specific fields
  djangoModel?: {
    architecture: DjangoModelArchitecture;
    recommendedResolutions: Array<{
      width: number;
      height: number;
      label: string;
    }>;
    recommendedCfg: { min: number; max: number; default: number };
    recommendedSteps: { min: number; max: number; default: number };
    recommendedSamplers: string[];
    predictionType: string;
    defaultPrompts: Record<string, any>;
    loadingTimeSeconds: number;
    memoryUsageMb: number;
  };
}

export interface FrontendGeneratedImage {
  id: string;
  userId: string;
  prompt: string;
  negativePrompt?: string;
  imagePath: string;
  filename: string;
  model: string;
  width: number;
  height: number;
  samplingMethod: string;
  samplingSteps: number;
  cfgScale: number;
  seed?: string;
  likes: number;
  isPublic: boolean;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
  // Django task reference
  djangoTaskId?: string;
  djangoTask?: DjangoProcessingTask;
}

export interface FrontendUser {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  // Django user reference
  djangoUserId?: number;
  djangoUser?: DjangoUser;
  djangoProfile?: DjangoUserProfile;
}

// API Response types
export interface DjangoAPIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  status: number;
}

export interface DjangoPaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Generation request/response types
export interface DjangoGenerationRequest {
  prompt: string;
  negative_prompt?: string;
  width?: number;
  height?: number;
  steps?: number;
  cfg_scale?: number;
  seed?: number;
  scheduler?: string;
  model_name?: string;
  enable_waifu2x?: boolean;
  waifu2x_method?: string;
  waifu2x_scale?: number;
  waifu2x_noise_level?: number;
  waifu2x_style?: string;
  waifu2x_tta?: boolean;
}

export interface DjangoGenerationResponse {
  success: boolean;
  task_id: string;
  status: string;
  message: string;
}

export interface DjangoTaskStatusResponse {
  task_id: string;
  status: string;
  progress_percentage: number;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  output_url?: string;
  stats?: {
    inference_time: number;
    waifu2x_time: number;
    total_time: number;
    memory_usage_mb: number;
    peak_memory_mb: number;
  };
  waifu2x_info?: Record<string, any>;
  error?: string;
}

export interface DjangoHealthResponse {
  status: string;
  timestamp: string;
  database: string;
  models: {
    total: number;
    active: number;
  };
  pipelines: {
    total: number;
    ready: number;
  };
  queue: {
    size: number;
  };
}
