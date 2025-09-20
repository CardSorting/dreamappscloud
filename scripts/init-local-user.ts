import { db } from '../db'
import { users } from '../db/schema'
import { eq } from 'drizzle-orm'

async function initializeLocalUser() {
  console.log('Checking for existing users...')
  
  const existingUsers = await db.select().from(users).limit(1)
  
  if (existingUsers.length > 0) {
    console.log('Local user already exists:', existingUsers[0])
    return
  }
  
  console.log('Creating default local user...')
  
  const userId = crypto.randomUUID()
  
  const newUser = await db.insert(users).values({
    id: userId,
    name: 'dreamer',
    avatar: null,
  }).returning()
  
  console.log('Created local user:', newUser[0])
}

// Run if called directly
if (require.main === module) {
  initializeLocalUser()
    .then(() => {
      console.log('Local user initialization complete')
      process.exit(0)
    })
    .catch((error) => {
      console.error('Error initializing local user:', error)
      process.exit(1)
    })
}

export { initializeLocalUser }
