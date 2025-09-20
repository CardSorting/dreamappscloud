import { NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { db } from '@/db'
import { users, userPreferences, userDownloads, userPurchases, userNotifications } from '@/db/schema'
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
    
    // Get user downloads
    const downloads = await db.select().from(userDownloads).where(eq(userDownloads.userId, userId))
    
    // Get user purchases
    const purchases = await db.select().from(userPurchases).where(eq(userPurchases.userId, userId))
    
    // Get user notifications
    const notifications = await db.select().from(userNotifications).where(eq(userNotifications.userId, userId))

    return NextResponse.json({
      user: {
        ...user[0]!,
        preferences: preferences[0] || { notifications: true, emailUpdates: true, darkMode: false },
        totalDownloads: downloads.length,
        purchases: purchases,
        downloads: downloads,
        wishlist: [] // TODO: Implement wishlist
      },
      downloads: downloads,
      purchases: purchases,
      notifications: notifications
    })
  } catch (error) {
    console.error('Error fetching user data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
