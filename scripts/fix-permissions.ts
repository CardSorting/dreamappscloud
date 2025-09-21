import { db } from '@/db'
import { roles, permissions, rolePermissions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { PERMISSIONS, ROLE_PERMISSIONS, DEFAULT_ROLES } from '@/lib/rbac'
import { nanoid } from 'nanoid'

async function fixPermissions() {
  try {
    console.log('🔧 Fixing role permissions...')
    
    // Get all roles
    const allRoles = await db.select().from(roles)
    console.log('Roles found:', allRoles.length)
    
    // Get all permissions
    const allPermissions = await db.select().from(permissions)
    console.log('Permissions found:', allPermissions.length)
    
    if (allPermissions.length === 0) {
      console.log('❌ No permissions found! Creating permissions first...')
      
      // Create all permissions
      const permissionEntries = Object.values(PERMISSIONS).map(permission => {
        const [resource, action] = permission.split(':')
        return {
          id: nanoid(),
          name: permission,
          resource,
          action,
          description: `${action} access for ${resource}`,
        }
      })

      console.log(`Creating ${permissionEntries.length} permissions...`)
      for (const permission of permissionEntries) {
        try {
          await db.insert(permissions).values(permission)
        } catch (error) {
          // Permission might already exist, continue
          console.log(`Permission ${permission.name} might already exist`)
        }
      }
      
      // Re-fetch permissions
      const newPermissions = await db.select().from(permissions)
      console.log('✅ Permissions created:', newPermissions.length)
    }
    
    // Now assign permissions to roles
    console.log('\n🔑 Assigning permissions to roles...')
    
    for (const [roleName, rolePermissionNames] of Object.entries(ROLE_PERMISSIONS)) {
      const role = allRoles.find(r => r.name === roleName)
      if (!role) {
        console.log(`⚠️ Role ${roleName} not found, skipping...`)
        continue
      }
      
      console.log(`\nAssigning permissions to ${roleName}...`)
      
      // Clear existing permissions for this role
      await db.delete(rolePermissions).where(eq(rolePermissions.roleId, role.id))
      
      let assignedCount = 0
      for (const permissionName of rolePermissionNames) {
        const permission = await db
          .select()
          .from(permissions)
          .where(eq(permissions.name, permissionName))
          .limit(1)

        if (permission.length === 0) {
          console.log(`   ⚠️ Permission ${permissionName} not found`)
          continue
        }

        const permissionId = permission[0].id

        try {
          await db.insert(rolePermissions).values({
            id: nanoid(),
            roleId: role.id,
            permissionId: permissionId,
          })
          assignedCount++
        } catch (error) {
          console.log(`   ⚠️ Failed to assign ${permissionName}`)
        }
      }
      
      console.log(`   ✅ Assigned ${assignedCount} permissions to ${roleName}`)
    }
    
    // Verify super_admin permissions
    console.log('\n🔍 Verifying super_admin permissions...')
    const superAdminRole = allRoles.find(r => r.name === DEFAULT_ROLES.SUPER_ADMIN)
    if (superAdminRole) {
      const superAdminPerms = await db
        .select({
          permissionName: permissions.name,
        })
        .from(rolePermissions)
        .leftJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, superAdminRole.id))
      
      console.log(`Super admin now has ${superAdminPerms.length} permissions`)
      
      // Check for admin access specifically
      const hasAdminAccess = superAdminPerms.some(p => p.permissionName === PERMISSIONS.ADMIN_ACCESS)
      console.log(`Has ADMIN_ACCESS: ${hasAdminAccess ? '✅' : '❌'}`)
    }
    
    console.log('\n✅ Permission fix completed!')
    console.log('The admin user should now have access to the admin panel.')
    
  } catch (error) {
    console.error('❌ Error fixing permissions:', error)
  }
}

fixPermissions()
  .then(() => {
    console.log('\n✨ Fix completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Fix failed:', error)
    process.exit(1)
  })
