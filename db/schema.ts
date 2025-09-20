import { pgTable, text, integer, real, boolean, timestamp, primaryKey } from 'drizzle-orm/pg-core'

export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull(),
  appCount: integer('app_count').notNull(),
  featuredApps: text('featured_apps').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const aiModels = pgTable('ai_models', {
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
  nsfw: boolean('nsfw').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  isEditorChoice: boolean('is_editor_choice').notNull().default(false),
  isTrending: boolean('is_trending').notNull().default(false),
  isNewRelease: boolean('is_new_release').notNull().default(false),
  isBuiltIn: boolean('is_built_in').notNull().default(false),
  
  // Timestamps
  releaseDate: timestamp('release_date').notNull().defaultNow(),
  lastUpdated: timestamp('last_updated').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  userName: text('user_name').notNull(),
  userAvatar: text('user_avatar').notNull(),
  rating: integer('rating').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  date: text('date').notNull(),
  helpful: integer('helpful').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

// Local session management tables
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  emailVerified: timestamp('emailVerified'),
  image: text('image'),
  // Legacy fields for compatibility
  avatar: text('avatar'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

// NextAuth.js required tables
export const accounts = pgTable('accounts', {
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: timestamp('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
}, (account) => ({
  compoundKey: primaryKey({
    columns: [account.provider, account.providerAccountId],
  }),
}))

export const sessions = pgTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires').notNull(),
})

export const verificationTokens = pgTable('verificationTokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull(),
  expires: timestamp('expires').notNull(),
}, (vt) => ({
  compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
}))

// User preferences and data tables
export const userPreferences = pgTable('user_preferences', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  notifications: boolean('notifications').notNull().default(true),
  emailUpdates: boolean('email_updates').notNull().default(true),
  darkMode: boolean('dark_mode').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const userDownloads = pgTable('user_downloads', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  downloadDate: timestamp('download_date').notNull().defaultNow(),
  installDate: timestamp('install_date'),
  isInstalled: boolean('is_installed').notNull().default(true),
  version: text('version').notNull(),
  size: text('size').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const userPurchases = pgTable('user_purchases', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  purchaseDate: timestamp('purchase_date').notNull().defaultNow(),
  price: real('price').notNull(),
  paymentMethod: text('payment_method').notNull(),
  transactionId: text('transaction_id').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const userWishlist = pgTable('user_wishlist', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  modelId: text('model_id').notNull().references(() => aiModels.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').notNull().defaultNow()
})

export const userNotifications = pgTable('user_notifications', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull().$type<'model_update' | 'new_release' | 'featured' | 'review_response' | 'wishlist_featured'>(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  modelId: text('model_id').references(() => aiModels.id, { onDelete: 'cascade' }),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
})

export const generatedImages = pgTable('generated_images', {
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
  isPublic: boolean('is_public').notNull().default(true),
  isFavorite: boolean('is_favorite').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow()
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
