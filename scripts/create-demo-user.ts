import { config } from 'dotenv'
config({ path: '.env.local' })

import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function createDemoUser() {
  try {
    // Check if demo user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, 'demo@example.com'))
      .limit(1)

    if (existingUser.length > 0) {
      console.log('Demo user already exists')
      return
    }

    // Create demo user
    const newUser = await db.insert(users).values({
      id: 'demo-user-1',
      name: 'Demo User',
      email: 'demo@example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning()

    console.log('Demo user created successfully:', newUser[0])
  } catch (error) {
    console.error('Error creating demo user:', error)
  }
}

createDemoUser()