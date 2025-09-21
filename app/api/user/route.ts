import { NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { db } from '@/db'
import { users, userPreferences } from '@/db/schema'
import { eq } from 'drizzle-orm'

export async function GET() {
  try {
    const session = await getCurrentSession()
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user from database
    const user = await db.select().from(users).where(eq(users.id, session.user.id)).limit(1)
    
    if (user.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const userId = user[0]!.id

    // Get user preferences
    const preferences = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1)
    

    return NextResponse.json({
      user: {
        ...user[0]!,
        preferences: preferences[0] || { emailUpdates: true, darkMode: false },
        wishlist: [] // TODO: Implement wishlist
      }
    })
  } catch (error) {
    console.error('Error fetching user data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
