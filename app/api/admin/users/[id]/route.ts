import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, assignRole, removeRole } from '@/lib/rbac'
import { db } from '@/db'
import { users, userRoles, roles } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

// GET /api/admin/users/[id] - Get user details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const userId = params.id

    // Get user
    const userData = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (userData.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get user roles
    const userRolesData = await db
      .select({
        roleId: roles.id,
        roleName: roles.name,
        roleDescription: roles.description,
        assignedAt: userRoles.assignedAt,
        assignedBy: userRoles.assignedBy,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId))

    return NextResponse.json({
      user: {
        ...userData[0],
        roles: userRolesData,
      },
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/admin/users/[id] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canUpdateUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_UPDATE)
    if (!canUpdateUsers) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userId = params.id
    const body = await request.json()
    const { name, email, roles: newRoleNames = [] } = body

    // Check if user exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (existingUser.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Update user basic info
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email

    if (Object.keys(updateData).length > 0) {
      await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId))
    }

    // Update roles if user has permission
    const canManageRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_MANAGE)
    if (canManageRoles && newRoleNames.length >= 0) {
      // Get current roles
      const currentRoles = await db
        .select({ roleName: roles.name })
        .from(userRoles)
        .innerJoin(roles, eq(userRoles.roleId, roles.id))
        .where(eq(userRoles.userId, userId))

      const currentRoleNames = currentRoles.map(r => r.roleName)

      // Remove roles that are no longer assigned
      for (const currentRole of currentRoleNames) {
        if (!newRoleNames.includes(currentRole)) {
          await removeRole(userId, currentRole)
        }
      }

      // Add new roles
      for (const newRole of newRoleNames) {
        if (!currentRoleNames.includes(newRole)) {
          await assignRole(userId, newRole, session.user.id)
        }
      }
    }

    // Get updated user with roles
    const updatedUser = await db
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
        assignedBy: userRoles.assignedBy,
      })
      .from(userRoles)
      .innerJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, userId))

    return NextResponse.json({
      user: {
        ...updatedUser[0],
        roles: userRolesData,
      },
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canDeleteUsers = await hasPermission(session.user.id, PERMISSIONS.USERS_DELETE)
    if (!canDeleteUsers) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const userId = params.id

    // Don't allow deleting yourself
    if (userId === session.user.id) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      )
    }

    // Check if user exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (existingUser.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Delete user (cascade will handle related records)
    await db.delete(users).where(eq(users.id, userId))

    return NextResponse.json({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
