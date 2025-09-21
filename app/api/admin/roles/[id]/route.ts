import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, getRolePermissions } from '@/lib/rbac'
import { db } from '@/db'
import { roles, rolePermissions, userRoles } from '@/db/schema'
import { eq, count } from 'drizzle-orm'
import { nanoid } from 'nanoid'

// GET /api/admin/roles/[id] - Get role details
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
    const canReadRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_READ)
    if (!canReadRoles) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const roleId = params.id

    // Get role
    const roleData = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1)

    if (roleData.length === 0) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    // Get role permissions
    const rolePerms = await getRolePermissions(roleId)

    // Get user count
    const userCountResult = await db
      .select({ count: count() })
      .from(userRoles)
      .where(eq(userRoles.roleId, roleId))
    
    const userCount = userCountResult[0]?.count || 0

    return NextResponse.json({
      role: {
        ...roleData[0],
        permissions: rolePerms,
        userCount,
      },
    })
  } catch (error) {
    console.error('Error fetching role:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/admin/roles/[id] - Update role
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
    const canUpdateRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_UPDATE)
    if (!canUpdateRoles) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const roleId = params.id
    const body = await request.json()
    const { name, description, permissions: newPermissionIds = [] } = body

    // Check if role exists
    const existingRole = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1)

    if (existingRole.length === 0) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    const role = existingRole[0]

    // Don't allow updating system roles
    if (role.isSystem) {
      return NextResponse.json(
        { error: 'Cannot update system roles' },
        { status: 400 }
      )
    }

    // Update role basic info
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description

    if (Object.keys(updateData).length > 0) {
      await db
        .update(roles)
        .set(updateData)
        .where(eq(roles.id, roleId))
    }

    // Update permissions
    if (newPermissionIds.length >= 0) {
      // Remove all current permissions
      await db
        .delete(rolePermissions)
        .where(eq(rolePermissions.roleId, roleId))

      // Add new permissions
      for (const permissionId of newPermissionIds) {
        await db.insert(rolePermissions).values({
          id: nanoid(),
          roleId,
          permissionId,
        })
      }
    }

    // Get updated role with permissions
    const updatedRole = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1)

    const rolePerms = await getRolePermissions(roleId)

    // Get user count
    const userCountResult = await db
      .select({ count: count() })
      .from(userRoles)
      .where(eq(userRoles.roleId, roleId))
    
    const userCount = userCountResult[0]?.count || 0

    return NextResponse.json({
      role: {
        ...updatedRole[0],
        permissions: rolePerms,
        userCount,
      },
    })
  } catch (error) {
    console.error('Error updating role:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/roles/[id] - Delete role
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
    const canDeleteRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_DELETE)
    if (!canDeleteRoles) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const roleId = params.id

    // Check if role exists
    const existingRole = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1)

    if (existingRole.length === 0) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    const role = existingRole[0]

    // Don't allow deleting system roles
    if (role.isSystem) {
      return NextResponse.json(
        { error: 'Cannot delete system roles' },
        { status: 400 }
      )
    }

    // Check if role has users assigned
    const userCountResult = await db
      .select({ count: count() })
      .from(userRoles)
      .where(eq(userRoles.roleId, roleId))
    
    const userCount = userCountResult[0]?.count || 0

    if (userCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete role with assigned users' },
        { status: 400 }
      )
    }

    // Delete role (cascade will handle permissions)
    await db.delete(roles).where(eq(roles.id, roleId))

    return NextResponse.json({ message: 'Role deleted successfully' })
  } catch (error) {
    console.error('Error deleting role:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
