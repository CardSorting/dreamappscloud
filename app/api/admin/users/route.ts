import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, getAllRoles, assignRole, removeRole } from '@/lib/rbac'
import { db } from '@/db'
import { users, userRoles, roles } from '@/db/schema'
import { eq, desc, like, or, count } from 'drizzle-orm'
import { nanoid } from 'nanoid'

// GET /api/admin/users - Get all users with pagination and search
export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canReadUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_READ)
    if (!canReadUsers) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const offset = (page - 1) * limit

    // Build query
    let query = db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      emailVerified: users.emailVerified,
    }).from(users)

    // Add search filter
    if (search) {
      query = query.where(
        or(
          like(users.name, `%${search}%`),
          like(users.email, `%${search}%`)
        )
      )
    }

    // Get users with pagination
    const usersData = await query
      .orderBy(desc(users.id))
      .limit(limit)
      .offset(offset)

    // Get total count
    const totalQuery = db.select({ count: count() }).from(users)
    if (search) {
      totalQuery.where(
        or(
          like(users.name, `%${search}%`),
          like(users.email, `%${search}%`)
        )
      )
    }
    const totalResult = await totalQuery
    const total = totalResult[0].count

    // Get roles for each user
    const usersWithRoles = await Promise.all(
      usersData.map(async (user) => {
        const userRolesData = await db
          .select({
            roleId: roles.id,
            roleName: roles.name,
            roleDescription: roles.description,
            assignedAt: userRoles.assignedAt,
          })
          .from(userRoles)
          .innerJoin(roles, eq(userRoles.roleId, roles.id))
          .where(eq(userRoles.userId, user.id))

        return {
          ...user,
          roles: userRolesData,
          rolesCount: userRolesData.length,
        }
      })
    )

    return NextResponse.json({
      users: usersWithRoles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/admin/users - Create a new user (admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canCreateUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_CREATE)
    if (!canCreateUsers) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { name, email, roles: userRoleNames = [] } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    if (existingUser.length > 0) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Create user
    const userId = nanoid()
    await db.insert(users).values({
      id: userId,
      name,
      email,
    })

    // Assign roles if provided
    if (userRoleNames.length > 0) {
      const canManageRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE)
      if (canManageRoles) {
        for (const roleName of userRoleNames) {
          await assignRole(userId, roleName, session.user.id)
        }
      }
    }

    // Get the created user with roles
    const createdUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    const userRolesData = await db
      .select({
        roleId: roles.id,
        roleName: roles.name,
        roleDescription: roles.description,
        assignedAt: userRoles.assignedAt,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId))

    return NextResponse.json({
      user: {
        ...createdUser[0],
        roles: userRolesData,
      },
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
