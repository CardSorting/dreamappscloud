import { db } from '@/db'
import { users, userRoles, roles } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { assignRole, DEFAULT_ROLES, getUserRoles } from '@/lib/rbac'
import { nanoid } from 'nanoid'

async function fixAdminUser() {
  try {
    console.log('🔧 Fixing admin user role assignment...')
    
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
    console.log('✅ Found admin user:', adminUser.email)
    
    // Check if super_admin role exists
    const superAdminRoles = await db
      .select()
      .from(roles)
      .where(eq(roles.name, DEFAULT_ROLES.SUPER_ADMIN))
    
    if (superAdminRoles.length === 0) {
      console.log('❌ Super admin role not found! Need to initialize RBAC first.')
      return
    }
    
    console.log('✅ Super admin role exists')
    
    // Check current roles
    const currentRoles = await getUserRoles(adminUser.id)
    console.log('Current roles:', currentRoles.length)
    
    // Assign super_admin role
    console.log('🔐 Assigning super_admin role...')
    const roleAssigned = await assignRole(adminUser.id, DEFAULT_ROLES.SUPER_ADMIN)
    
    if (roleAssigned) {
      console.log('✅ Super admin role assigned successfully!')
    } else {
      console.log('⚠️ Role may already be assigned, let me check...')
      
      // Check if role assignment exists but wasn't detected
      const roleAssignments = await db
        .select()
        .from(userRoles)
        .where(eq(userRoles.userId, adminUser.id))
      
      console.log('Role assignments in database:', roleAssignments.length)
      
      if (roleAssignments.length === 0) {
        // Manually create the role assignment
        console.log('🔧 Manually creating role assignment...')
        const superAdminRole = superAdminRoles[0]
        
        await db.insert(userRoles).values({
          id: nanoid(),
          userId: adminUser.id,
          roleId: superAdminRole.id,
          assignedBy: adminUser.id, // Self-assigned
        })
        
        console.log('✅ Role assignment created manually!')
      }
    }
    
    // Verify the fix
    console.log('\n🔍 Verifying fix...')
    const updatedRoles = await getUserRoles(adminUser.id)
    console.log('Updated roles:', updatedRoles.length)
    
    for (const role of updatedRoles) {
      console.log(`   - ${role.name}: ${role.description}`)
    }
    
    console.log('\n✅ Admin user should now have access to the admin panel!')
    console.log('Try logging in again at /auth/signin')
    
  } catch (error) {
    console.error('❌ Error fixing admin user:', error)
  }
}

fixAdminUser()
  .then(() => {
    console.log('\n✨ Fix completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Fix failed:', error)
    process.exit(1)
  })
