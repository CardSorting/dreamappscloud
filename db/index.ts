import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import * as schema from './schema'
import { join } from 'path'

// Create SQLite database connection
const sqlite = new Database(join(process.cwd(), 'local.db'))
export const db = drizzle(sqlite, { schema })

// Export schema for use in other files
export * from './schema'
