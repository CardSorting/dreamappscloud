import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import * as schema from './schema'
import dotenv from 'dotenv'
import path from 'path'

// Load environment variables
dotenv.config({ path: '.env.local' })

// Lazy database connection to avoid initialization during middleware loading
let _db: ReturnType<typeof drizzle> | null = null
let _sqlite: Database.Database | null = null

function getDbPath(): string {
  const dbPath = process.env.DATABASE_URL || path.join(process.cwd(), 'sqlite.db')
  return path.isAbsolute(dbPath) ? dbPath : path.resolve(process.cwd(), dbPath)
}

function ensureDbDirectory(): void {
  const absoluteDbPath = getDbPath()
  const dbDir = path.dirname(absoluteDbPath)

  try {
    const fs = require('fs')
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
  } catch (error) {
    console.warn('Could not ensure database directory exists:', error)
  }
}

function getDatabase(): Database.Database {
  if (!_sqlite) {
    ensureDbDirectory()
    const absoluteDbPath = getDbPath()
    _sqlite = new Database(absoluteDbPath)
  }
  return _sqlite
}

export function getDb() {
  if (!_db) {
    _db = drizzle(getDatabase(), { schema })
  }
  return _db
}

// For backward compatibility, export db as a direct access
// This will work for most cases but may cause issues in middleware
// Use getDb() for explicit lazy loading when needed
export const db = getDb()

// Export schema for use in other files
export * from './schema'
