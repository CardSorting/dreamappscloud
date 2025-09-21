import { db } from '@/db'
import { userRoles } from '@/db/schema'
import { eq } from 'drizzle-orm'

async function checkExpiry() {
  try {
    console.log('🔍 Checking user role expiry values...')
    
    const adminUserId = 'hfPm1OdZqJzLtFhX1DutZ'
    
    const roleAssignments = await db
      .select()
      .from(userRoles)
      .where(eq(userRoles.userId, adminUserId))
    
    console.log('Role assignments:', roleAssignments.length)
    
    for (const assignment of roleAssignments) {
      console.log('Assignment:', {
        id: assignment.id,
        userId: assignment.userId,
        roleId: assignment.roleId,
        expiresAt: assignment.expiresAt,
        expiresAtType: typeof assignment.expiresAt,
        expiresAtIsNull: assignment.expiresAt === null,
        expiresAtIsUndefined: assignment.expiresAt === undefined,
      })
    }
    
  } catch (error) {
    console.error('❌ Error checking expiry:', error)
  }
}

checkExpiry()
  .then(() => {
    console.log('\n✨ Check completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Check failed:', error)
    process.exit(1)
  })
