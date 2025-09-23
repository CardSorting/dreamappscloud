const { drizzle } = require('drizzle-orm/better-sqlite3');
const Database = require('better-sqlite3');
require('dotenv').config({ path: '.env.local' });

async function fixMigration() {
  const dbPath = process.env.DATABASE_URL ?? './sqlite.db';
  const sqlite = new Database(dbPath);
  const db = drizzle(sqlite);

  try {
    // Check if __drizzle_migrations table exists
    const result = sqlite
      .prepare(
        `
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='__drizzle_migrations'
    `
      )
      .get();

    if (result) {
      // Insert the migration record to mark it as applied
      sqlite
        .prepare(
          `
        INSERT OR IGNORE INTO __drizzle_migrations (id, hash, created_at) 
        VALUES (?, ?, ?)
      `
        )
        .run('0000_black_sebastian_shaw', Date.now().toString(), Date.now());
      console.log('✅ Migration marked as applied');
    } else {
      console.log('ℹ️  Migration table does not exist, this is normal');
    }
  } catch (error) {
    console.log('ℹ️  Could not update migration table:', error.message);
    console.log('This is normal if the migration system is not initialized');
  } finally {
    sqlite.close();
  }
}

fixMigration();
