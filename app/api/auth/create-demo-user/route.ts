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
      return NextResponse.json(
        { message: 'Demo user already exists', user: existingUser[0] },
        { status: 200 }
      )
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

    await db.insert(users).values(demoUser)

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
