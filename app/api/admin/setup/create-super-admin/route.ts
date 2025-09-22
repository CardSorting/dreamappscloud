import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/db'
import { users, userRoles, roles } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import { nanoid } from 'nanoid'
import { DEFAULT_ROLES, initializeRBAC } from '@/lib/rbac'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }

    // Check if super admin already exists
    const superAdminRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, DEFAULT_ROLES.SUPER_ADMIN))
      .limit(1)

    if (superAdminRole.length > 0) {
      const existingSuperAdmins = await db
        .select()
        .from(userRoles)
        .where(eq(userRoles.roleId, superAdminRole[0].id))

      if (existingSuperAdmins.length > 0) {
        return NextResponse.json(
          { error: 'Super admin already exists. Setup is not needed.' },
          { status: 409 }
        )
      }
    }

    // Check if user with this email already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 409 }
      )
    }

    // Initialize RBAC system first
    await initializeRBAC()

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create super admin user
    const superAdminUser = {
      id: nanoid(),
      email,
      name,
      password: hashedPassword,
      image: null,
      emailVerified: new Date(),
    }

    await db.insert(users).values(superAdminUser)

    // Get the super admin role
    const superAdminRoleData = await db
      .select()
      .from(roles)
      .where(eq(roles.name, DEFAULT_ROLES.SUPER_ADMIN))
      .limit(1)

    if (superAdminRoleData.length === 0) {
      throw new Error('Super admin role not found after initialization')
    }

    // Assign super admin role to the user
    await db.insert(userRoles).values({
      id: nanoid(),
      userId: superAdminUser.id,
      roleId: superAdminRoleData[0].id,
    })

    // Return success (don't return password hash)
    const { password: _, ...userWithoutPassword } = superAdminUser
    return NextResponse.json(
      { 
        message: 'Super admin created successfully',
        user: userWithoutPassword,
        setupComplete: true
      },
      { status: 201 }
    )

  } catch (error) {
    console.error('Super admin creation error:', error)
    return NextResponse.json(
      { error: 'An error occurred while creating super admin. Please try again.' },
      { status: 500 }
    )
  }
}
