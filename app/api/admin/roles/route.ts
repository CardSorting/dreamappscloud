import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS, getAllRoles, getAllPermissions, getRolePermissions } from '@/lib/rbac'
import { db } from '@/db'
import { roles, permissions, rolePermissions, userRoles } from '@/db/schema'
import { eq, count } from 'drizzle-orm'
import { nanoid } from 'nanoid'

// GET /api/admin/roles - Get all roles with permissions
export async function GET(request: NextRequest) {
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

    // Get all roles
    const rolesData = await getAllRoles()

    // Get permissions for each role and user count
    const rolesWithDetails = await Promise.all(
      rolesData.map(async (role) => {
        const rolePerms = await getRolePermissions(role.id)
        
        // Get user count for this role
        const userCountResult = await db
          .select({ count: count() })
          .from(userRoles)
          .where(eq(userRoles.roleId, role.id))
        
        const userCount = userCountResult[0]?.count || 0

        return {
          ...role,
          permissions: rolePerms,
          userCount,
        }
      })
    )

    // Also get all available permissions for reference
    const allPermissions = await getAllPermissions()

    return NextResponse.json({
      roles: rolesWithDetails,
      availablePermissions: allPermissions,
    })
  } catch (error) {
    console.error('Error fetching roles:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/admin/roles - Create a new role
export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canCreateRoles = await hasPermission(session.user.id, PERMISSIONS.ROLES_CREATE)
    if (!canCreateRoles) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { name, description, permissions: permissionIds = [] } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Role name is required' },
        { status: 400 }
      )
    }

    // Check if role already exists
    const existingRole = await db
      .select()
      .from(roles)
      .where(eq(roles.name, name))
      .limit(1)

    if (existingRole.length > 0) {
      return NextResponse.json(
        { error: 'Role with this name already exists' },
        { status: 400 }
      )
    }

    // Create role
    const roleId = nanoid()
    await db.insert(roles).values({
      id: roleId,
      name,
      description: description || null,
      isSystem: false,
    })

    // Assign permissions if provided
    if (permissionIds.length > 0) {
      for (const permissionId of permissionIds) {
        await db.insert(rolePermissions).values({
          id: nanoid(),
          roleId,
          permissionId,
        })
      }
    }

    // Get the created role with permissions
    const createdRole = await db
      .select()
      .from(roles)
      .where(eq(roles.id, roleId))
      .limit(1)

    const rolePerms = await getRolePermissions(roleId)

    return NextResponse.json({
      role: {
        ...createdRole[0],
        permissions: rolePerms,
        userCount: 0,
      },
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating role:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
