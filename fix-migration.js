const { drizzle } = require('drizzle-orm/postgres-js')
const postgres = require('postgres')
require('dotenv').config({ path: '.env.local' })

async function fixMigration() {
  const client = postgres(process.env.DATABASE_URL)
  const db = drizzle(client)
  
  try {
    // Check if __drizzle_migrations table exists
    const result = await client`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'drizzle' 
        AND table_name = '__drizzle_migrations'
      );
    `
    
    if (result[0].exists) {
      // Insert the migration record to mark it as applied
      await client`
        INSERT INTO drizzle.__drizzle_migrations (id, hash, created_at) 
        VALUES ('0000_lush_moonstone', '${Date.now()}', ${Date.now()})
        ON CONFLICT (id) DO NOTHING;
      `
      console.log('✅ Migration marked as applied')
    } else {
      console.log('ℹ️  Migration table does not exist, this is normal')
    }
  } catch (error) {
    console.log('ℹ️  Could not update migration table:', error.message)
    console.log('This is normal if the migration system is not initialized')
  } finally {
    await client.end()
  }
}

fixMigration()
