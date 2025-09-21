import { NextRequest, NextResponse } from 'next/server'
import { getCurrentSession } from '@/lib/auth'
import { hasPermission, PERMISSIONS } from '@/lib/rbac'
import { db } from '@/db'
import { users, aiModels, generatedImages, userRoles, roles } from '@/db/schema'
import { count, desc, eq, gte, sql } from 'drizzle-orm'

// GET /api/admin/dashboard - Get dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getCurrentSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check permissions
    const canViewDashboard = await hasPermission(session.user.id, PERMISSIONS.ADMIN_DASHBOARD)
    if (!canViewDashboard) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get basic statistics
    const [
      totalUsersResult,
      totalModelsResult,
      totalImagesResult,
      recentUsersResult,
    ] = await Promise.all([
      // Total users
      db.select({ count: count() }).from(users),
      
      // Total AI models
      db.select({ count: count() }).from(aiModels),
      
      // Total generated images
      db.select({ count: count() }).from(generatedImages),
      
      // Users created in the last 30 days
      db.select({ count: count() })
        .from(users)
        .where(gte(sql`${users.id}`, sql`NOW() - INTERVAL '30 days'`)),
    ])

    // Get recent activity (last 10 users)
    const recentUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        image: users.image,
        emailVerified: users.emailVerified,
      })
      .from(users)
      .orderBy(desc(users.id))
      .limit(10)

    // Get role distribution
    const roleDistribution = await db
      .select({
        roleName: roles.name,
        userCount: count(userRoles.userId),
      })
      .from(roles)
      .leftJoin(userRoles, eq(roles.id, userRoles.roleId))
      .groupBy(roles.id, roles.name)

    // Get models by category (top 5)
    const modelsByCategory = await db
      .select({
        category: aiModels.category,
        count: count(),
      })
      .from(aiModels)
      .groupBy(aiModels.category)
      .orderBy(desc(count()))
      .limit(5)

    // Get recent models
    const recentModels = await db
      .select({
        id: aiModels.id,
        name: aiModels.name,
        creator: aiModels.creator,
        category: aiModels.category,
        rating: aiModels.rating,
        createdAt: aiModels.createdAt,
      })
      .from(aiModels)
      .orderBy(desc(aiModels.createdAt))
      .limit(5)

    // Calculate some derived statistics
    const totalUsers = totalUsersResult[0]?.count || 0
    const totalModels = totalModelsResult[0]?.count || 0
    const totalImages = totalImagesResult[0]?.count || 0
    const recentUsersCount = recentUsersResult[0]?.count || 0

    // Calculate growth rate (mock calculation for now)
    const userGrowthRate = totalUsers > 0 ? Math.round((recentUsersCount / totalUsers) * 100) : 0

    // Mock some additional statistics that would come from monitoring
    const systemStats = {
      uptime: '99.9%',
      responseTime: '145ms',
      errorRate: '0.1%',
      storageUsed: 78.2,
      memoryUsage: 65.4,
      cpuUsage: 23.1,
    }

    return NextResponse.json({
      statistics: {
        totalUsers,
        totalModels,
        totalImages,
        recentUsers: recentUsersCount,
        userGrowthRate,
      },
      recentActivity: {
        users: recentUsers,
        models: recentModels,
      },
      analytics: {
        roleDistribution,
        modelsByCategory,
      },
      system: systemStats,
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
