import { NextResponse } from 'next/server'
import { db } from '@/db'
import { users, userRoles, roles } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { DEFAULT_ROLES } from '@/lib/rbac'

export async function GET() {
  try {
    // Check if any super admin exists
    const superAdminRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, DEFAULT_ROLES.SUPER_ADMIN))
      .limit(1)

    if (superAdminRole.length === 0) {
      return NextResponse.json({ 
        needsSetup: true, 
        message: 'No super admin role found. System needs initialization.' 
      })
    }

    const superAdminUsers = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
      })
      .from(userRoles)
      .innerJoin(users, eq(userRoles.userId, users.id))
      .where(eq(userRoles.roleId, superAdminRole[0].id))

    if (superAdminUsers.length === 0) {
      return NextResponse.json({ 
        needsSetup: true, 
        message: 'No super admin users found. System needs setup.' 
      })
    }

    return NextResponse.json({ 
      needsSetup: false, 
      message: 'System is already set up.',
      superAdmins: superAdminUsers.length 
    })

  } catch (error) {
    console.error('Setup check error:', error)
    return NextResponse.json(
      { error: 'Failed to check system setup status' },
      { status: 500 }
    )
  }
}
