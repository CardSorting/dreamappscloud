import { sqliteTable, text, integer, real, blob, numeric, primaryKey } from 'drizzle-orm/sqlite-core'

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull(),
  appCount: integer('app_count').notNull(),
  featuredApps: text('featured_apps').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const aiModels = sqliteTable('ai_models', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  creator: text('creator').notNull(),
  category: text('category').notNull(),
  modelType: text('model_type').notNull(), // Checkpoint, LORA
  baseModel: text('base_model').notNull(), // Stable Diffusion, SDXL, etc.
  
  // Model details
  description: text('description').notNull(),
  longDescription: text('long_description').notNull(),
  version: text('version').notNull(),
  size: text('size').notNull(),
  modelPath: text('model_path'), // Local path to the model file
  
  // AI Model specific
  trainedWords: text('trained_words'),
  tags: text('tags').notNull(),
  images: text('images').notNull(),
  
  // Ratings and stats
  rating: real('rating').notNull().default(0),
  ratingCount: integer('rating_count').notNull().default(0),
  downloadCount: integer('download_count').notNull().default(0),
  favoriteCount: integer('favorite_count').notNull().default(0),
  commentCount: integer('comment_count').notNull().default(0),
  
  // Status flags
  nsfw: integer('nsfw', { mode: 'boolean' }).notNull().default(false),
  isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
  isEditorChoice: integer('is_editor_choice', { mode: 'boolean' }).notNull().default(false),
  isTrending: integer('is_trending', { mode: 'boolean' }).notNull().default(false),
  isNewRelease: integer('is_new_release', { mode: 'boolean' }).notNull().default(false),
  isBuiltIn: integer('is_built_in', { mode: 'boolean' }).notNull().default(false),
  
  // Timestamps
  releaseDate: integer('release_date', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  lastUpdated: integer('last_updated', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const reviews = sqliteTable('reviews', {
  id: text('id').primaryKey(),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  userName: text('user_name').notNull(),
  userAvatar: text('user_avatar').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  date: text('date').notNull(),
  helpful: integer('helpful').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

// Local session management tables
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  emailVerified: integer('emailVerified', { mode: 'timestamp' }),
  image: text('image'),
  // Legacy fields for compatibility
  avatar: text('avatar'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

// NextAuth.js required tables
export const accounts = sqliteTable('accounts', {
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
}, (account) => ({
  compoundKey: primaryKey({
    columns: [account.provider, account.providerAccountId],
  }),
}))

export const sessions = sqliteTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: integer('expires', { mode: 'timestamp' }).notNull(),
})

export const verificationTokens = sqliteTable('verificationTokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull(),
  expires: integer('expires', { mode: 'timestamp' }).notNull(),
}, (vt) => ({
  compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
}))

// User preferences and data tables
export const userPreferences = sqliteTable('user_preferences', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  notifications: integer('notifications', { mode: 'boolean' }).notNull().default(true),
  emailUpdates: integer('email_updates', { mode: 'boolean' }).notNull().default(true),
  darkMode: integer('dark_mode', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const userDownloads = sqliteTable('user_downloads', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  downloadDate: integer('download_date', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  installDate: integer('install_date', { mode: 'timestamp' }),
  isInstalled: integer('is_installed', { mode: 'boolean' }).notNull().default(true),
  version: text('version').notNull(),
  size: text('size').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const userPurchases = sqliteTable('user_purchases', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  purchaseDate: integer('purchase_date', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  price: real('price').notNull(),
  paymentMethod: text('payment_method').notNull(),
  transactionId: text('transaction_id').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const userWishlist = sqliteTable('user_wishlist', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const userNotifications = sqliteTable('user_notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull().$type<'model_update' | 'new_release' | 'featured' | 'review_response' | 'wishlist_featured'>(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  modelId: text('model_id').references(() => aiModels.id, { onDelete: 'cascade' }),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

export const generatedImages = sqliteTable('generated_images', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  prompt: text('prompt').notNull(),
  negativePrompt: text('negative_prompt'),
  imagePath: text('image_path').notNull(), // Path to the saved image file in public directory
  filename: text('filename').notNull(), // Original filename
  model: text('model').notNull(),
  width: integer('width').notNull().default(512),
  height: integer('height').notNull().default(512),
  samplingMethod: text('sampling_method').notNull().default('Euler a'),
  samplingSteps: integer('sampling_steps').notNull().default(20),
  cfgScale: real('cfg_scale').notNull().default(7),
  seed: text('seed'),
  likes: integer('likes').notNull().default(0),
  isPublic: integer('is_public', { mode: 'boolean' }).notNull().default(true),
  isFavorite: integer('is_favorite', { mode: 'boolean' }).notNull().default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date())
})

// Type exports for TypeScript
export type Category = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert
export type AIModel = typeof aiModels.$inferSelect
export type NewAIModel = typeof aiModels.$inferInsert
export type Review = typeof reviews.$inferSelect
export type NewReview = typeof reviews.$inferInsert

// Legacy App type for backward compatibility
export type App = AIModel
export type NewApp = NewAIModel

// Local session types
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Session = typeof sessions.$inferSelect
export type NewSession = typeof sessions.$inferInsert

// User data types
export type UserPreference = typeof userPreferences.$inferSelect
export type NewUserPreference = typeof userPreferences.$inferInsert
export type UserDownload = typeof userDownloads.$inferSelect
export type NewUserDownload = typeof userDownloads.$inferInsert
export type UserPurchase = typeof userPurchases.$inferSelect
export type NewUserPurchase = typeof userPurchases.$inferInsert
export type UserWishlistItem = typeof userWishlist.$inferSelect
export type NewUserWishlistItem = typeof userWishlist.$inferInsert
export type UserNotification = typeof userNotifications.$inferSelect
export type NewUserNotification = typeof userNotifications.$inferInsert
export type GeneratedImage = typeof generatedImages.$inferSelect
export type NewGeneratedImage = typeof generatedImages.$inferInsert
