import { db } from '@/db'
import { users, userRoles, roles, rolePermissions, permissions } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function debugRoles() {
  try {
    console.log('🔍 Debugging role assignments...')
    
    // Find the admin user
    const adminUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, 'admin-6c35a6f4@dreamappscloud.com'))
    
    if (adminUsers.length === 0) {
      console.log('❌ Admin user not found!')
      return
    }
    
    const adminUser = adminUsers[0]
    console.log('✅ Admin user:', adminUser.email, 'ID:', adminUser.id)
    
    // Check all user role assignments
    console.log('\n📋 All user role assignments:')
    const allUserRoles = await db
      .select({
        id: userRoles.id,
        userId: userRoles.userId,
        roleId: userRoles.roleId,
        assignedAt: userRoles.assignedAt,
        expiresAt: userRoles.expiresAt,
        roleName: roles.name,
      })
      .from(userRoles)
      .leftJoin(roles, eq(userRoles.roleId, roles.id))
      .where(eq(userRoles.userId, adminUser.id))
    
    console.log('Total role assignments:', allUserRoles.length)
    for (const assignment of allUserRoles) {
      console.log(`   - Role: ${assignment.roleName}`)
      console.log(`     Role ID: ${assignment.roleId}`)
      console.log(`     User ID: ${assignment.userId}`)
      console.log(`     Assigned: ${assignment.assignedAt}`)
      console.log(`     Expires: ${assignment.expiresAt || 'Never'}`)
      console.log('')
    }
    
    // Check all roles
    console.log('📋 All roles in system:')
    const allRoles = await db.select().from(roles)
    for (const role of allRoles) {
      console.log(`   - ${role.name} (ID: ${role.id})`)
    }
    
    // Check role permissions for super_admin
    console.log('\n🔑 Super admin role permissions:')
    const superAdminRole = allRoles.find(r => r.name === 'super_admin')
    if (superAdminRole) {
      const rolePerms = await db
        .select({
          permissionName: permissions.name,
          permissionResource: permissions.resource,
          permissionAction: permissions.action,
        })
        .from(rolePermissions)
        .leftJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
        .where(eq(rolePermissions.roleId, superAdminRole.id))
      
      console.log(`Super admin has ${rolePerms.length} permissions:`)
      for (const perm of rolePerms.slice(0, 10)) { // Show first 10
        console.log(`   - ${perm.permissionName}`)
      }
      if (rolePerms.length > 10) {
        console.log(`   ... and ${rolePerms.length - 10} more`)
      }
    }
    
  } catch (error) {
    console.error('❌ Error debugging roles:', error)
  }
}

debugRoles()
  .then(() => {
    console.log('\n✨ Debug completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Debug failed:', error)
    process.exit(1)
  })
