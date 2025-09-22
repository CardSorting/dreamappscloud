import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { nanoid } from 'nanoid'

export async function POST(request: NextRequest) {
  try {
    const demoEmail = 'demo@example.com'
    
    // Check if demo user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, demoEmail))
      .limit(1)

    if (existingUser.length > 0) {
      // Return existing user without password
      const existingUserData = existingUser[0]
      if (existingUserData) {
        const { password: _, ...userWithoutPassword } = existingUserData
        return NextResponse.json(
          { message: 'Demo user already exists', user: userWithoutPassword },
          { status: 200 }
        )
      }
    }

    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 12)
    
    const demoUser = {
      id: nanoid(),
      email: demoEmail,
      name: 'Demo User',
      password: hashedPassword,
      image: null,
      emailVerified: new Date(),
    }

    try {
      await db.insert(users).values(demoUser)
    } catch (insertError: any) {
      // Handle unique constraint violation
      if (insertError.code === 'SQLITE_CONSTRAINT_UNIQUE' && insertError.message?.includes('email')) {
        // User was created by another request, fetch the existing user
        const existingUser = await db
          .select()
          .from(users)
          .where(eq(users.email, demoEmail))
          .limit(1)
        
        if (existingUser.length > 0) {
          const existingUserData = existingUser[0]
          if (existingUserData) {
            const { password: _, ...userWithoutPassword } = existingUserData
            return NextResponse.json(
              { message: 'Demo user already exists', user: userWithoutPassword },
              { status: 200 }
            )
          }
        }
      }
      throw insertError
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = demoUser
    return NextResponse.json(
      { 
        message: 'Demo user created successfully',
        user: userWithoutPassword 
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Demo user creation error:', error)
    return NextResponse.json(
      { error: 'An error occurred while creating demo user' },
      { status: 500 }
    )
  }
}
