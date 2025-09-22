import { db } from '@/db'
import { users, userRoles, roles, rolePermissions, permissions } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { hasPermission, PERMISSIONS, getUserRoles, getUserPermissions } from '@/lib/rbac'

async function checkAdminUser() {
  try {
    console.log('🔍 Checking admin user setup...')
    
    // Find any admin user (users with admin email pattern)
    const adminUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, 'admin-be72ec15@dreamappscloud.com'))
    
    if (adminUsers.length === 0) {
      console.log('❌ Admin user not found!')
      return
    }
    
    const adminUser = adminUsers[0]
    console.log('✅ Admin user found:', adminUser.email)
    console.log('   User ID:', adminUser.id)
    console.log('   Name:', adminUser.name)
    console.log('   Password set:', adminUser.password ? 'Yes' : 'No')
    
    // Check user roles
    console.log('\n📋 Checking user roles...')
    const userRolesData = await getUserRoles(adminUser.id)
    console.log('   Roles assigned:', userRolesData.length)
    
    for (const role of userRolesData) {
      console.log(`   - ${role.name}: ${role.description}`)
    }
    
    // Check permissions
    console.log('\n🔑 Checking permissions...')
    const userPermissions = await getUserPermissions(adminUser.id)
    console.log('   Permissions assigned:', userPermissions.length)
    
    // Check specific admin permissions
    const hasAdminAccess = await hasPermission(adminUser.id, PERMISSIONS.ADMIN_ACCESS)
    const hasAdminDashboard = await hasPermission(adminUser.id, PERMISSIONS.ADMIN_DASHBOARD)
    const hasUsersRead = await hasPermission(adminUser.id, PERMISSIONS.USERS_READ)
    const hasRolesRead = await hasPermission(adminUser.id, PERMISSIONS.ROLES_READ)
    
    console.log('\n🎯 Key Admin Permissions:')
    console.log(`   ADMIN_ACCESS: ${hasAdminAccess ? '✅' : '❌'}`)
    console.log(`   ADMIN_DASHBOARD: ${hasAdminDashboard ? '✅' : '❌'}`)
    console.log(`   USERS_READ: ${hasUsersRead ? '✅' : '❌'}`)
    console.log(`   ROLES_READ: ${hasRolesRead ? '✅' : '❌'}`)
    
    if (!hasAdminAccess) {
      console.log('\n❌ PROBLEM: User does not have ADMIN_ACCESS permission!')
      console.log('   This is required to access the admin panel.')
    } else {
      console.log('\n✅ Admin user setup looks correct!')
    }
    
    // List all permissions for debugging
    console.log('\n📝 All user permissions:')
    for (const permission of userPermissions) {
      console.log(`   - ${permission}`)
    }
    
  } catch (error) {
    console.error('❌ Error checking admin user:', error)
  }
}

checkAdminUser()
  .then(() => {
    console.log('\n✨ Admin check completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Check failed:', error)
    process.exit(1)
  })
