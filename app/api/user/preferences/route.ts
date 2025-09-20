import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { db } from '@/db'
import { users, userPreferences } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { randomUUID } from 'crypto'

export async function PATCH(request: NextRequest) {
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
    const body = await request.json()

    // Validate the request body
    const allowedFields = ['notifications', 'emailUpdates', 'darkMode']
    const updateData: any = {}
    
    for (const [key, value] of Object.entries(body)) {
      if (allowedFields.includes(key) && typeof value === 'boolean') {
        updateData[key] = value
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid preferences provided' }, { status: 400 })
    }

    // Check if user preferences exist
    const existingPreferences = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1)
    
    if (existingPreferences.length === 0) {
      // Create new preferences record
      await db.insert(userPreferences).values({
        id: randomUUID(),
        userId,
        notifications: updateData.notifications ?? true,
        emailUpdates: updateData.emailUpdates ?? true,
        darkMode: updateData.darkMode ?? false
      })
    } else {
      // Update existing preferences
      await db.update(userPreferences)
        .set({
          ...updateData,
          updatedAt: new Date()
        })
        .where(eq(userPreferences.userId, userId))
    }

    // Get updated preferences
    const updatedPreferences = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1)

    return NextResponse.json({
      success: true,
      preferences: updatedPreferences[0] || { notifications: true, emailUpdates: true, darkMode: false }
    })
  } catch (error) {
    console.error('Error updating user preferences:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
