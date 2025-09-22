import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import * as schema from './schema'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: '.env.local' })

// Create SQLite database connection
const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), 'sqlite.db')
const sqlite = new Database(dbPath)

export const db = drizzle(sqlite, { schema })

// Export schema for use in other files
export * from './schema'
