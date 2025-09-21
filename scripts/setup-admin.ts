import { db } from '@/db'
import { users } from '@/db/schema'
import { initializeRBAC, assignRole, DEFAULT_ROLES } from '@/lib/rbac'
import { nanoid } from 'nanoid'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'

// Generate secure random password
function generateSecurePassword(length = 20): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let password = ''
  for (let i = 0; i < length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

// Generate secure email
function generateAdminEmail(): string {
  const domains = ['dreamappscloud.com', 'admin.local', 'localhost']
  const randomSuffix = crypto.randomBytes(4).toString('hex')
  return `admin-${randomSuffix}@${domains[0]}`
}

async function setupAdmin() {
  try {
    console.log('🚀 Creating secure admin user and setting up RBAC system...')
    
    // Step 1: Initialize RBAC system (roles, permissions, and role-permission mappings)
    console.log('📋 Initializing RBAC system...')
    await initializeRBAC()
    console.log('✅ RBAC system initialized successfully!')
    
    // Step 2: Generate secure credentials
    console.log('🔐 Generating secure credentials...')
    const adminEmail = generateAdminEmail()
    const adminPassword = generateSecurePassword(20)
    const hashedPassword = await bcrypt.hash(adminPassword, 12)
    
    // Step 3: Create admin user
    console.log('👤 Creating admin user...')
    
    const adminUser = {
      id: nanoid(),
      name: 'Super Administrator',
      email: adminEmail,
      emailVerified: new Date(),
      password: hashedPassword, // Store hashed password
    }
    
    // Insert admin user
    await db.insert(users).values(adminUser)
    console.log(`✅ Admin user created: ${adminUser.email}`)
    
    // Step 4: Assign super_admin role
    console.log('🔐 Assigning super_admin role...')
    const roleAssigned = await assignRole(adminUser.id, DEFAULT_ROLES.SUPER_ADMIN)
    
    if (roleAssigned) {
      console.log('✅ Super admin role assigned successfully!')
    } else {
      console.log('⚠️ Role assignment may have already existed')
    }
    
    // Step 5: Display secure login information
    console.log('\n🎉 Setup completed successfully!')
    console.log('\n📋 SECURE Admin Credentials:')
    console.log(`   Email: ${adminEmail}`)
    console.log(`   Password: ${adminPassword}`)
    console.log(`   Name: ${adminUser.name}`)
    console.log(`   User ID: ${adminUser.id}`)
    console.log(`   Password Hash: ${hashedPassword}`)
    
    console.log('\n🔐 SECURITY INSTRUCTIONS:')
    console.log('   1. SAVE THESE CREDENTIALS SECURELY - they will not be shown again!')
    console.log('   2. The password is already hashed and stored in the database')
    console.log('   3. Authentication system updated to use bcrypt verification')
    console.log('   4. Consider enabling 2FA for admin accounts in production')
    
    console.log('\n🔑 Login Instructions:')
    console.log('   1. Start your app: npm run dev')
    console.log('   2. Go to /auth/signin')
    console.log('   3. Use the credentials shown above')
    console.log('   4. Access admin panel at /admin')
    
    console.log('\n⚠️ IMPORTANT: Store these credentials in a secure password manager!')
    
  } catch (error) {
    console.error('❌ Error setting up admin:', error)
    process.exit(1)
  }
}

// Run the setup
setupAdmin()
  .then(() => {
    console.log('\n✨ Admin setup completed!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error)
    process.exit(1)
  })
