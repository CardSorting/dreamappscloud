'use client'

import { User } from '@/lib/auth'
import { 
  Users, 
  Database, 
  Activity, 
  AlertTriangle,
  TrendingUp,
  Eye,
  Download,
  Star
} from 'lucide-react'
import Link from 'next/link'

interface AdminDashboardProps {
  user: User
  permissions: {
    canViewAnalytics: boolean
    canManageUsers: boolean
    canManageModels: boolean
    canModerateContent: boolean
    canManageSystem: boolean
  }
}

// Mock data - in a real app, this would come from API calls
const stats = {
  totalUsers: 1247,
  activeUsers: 892,
  totalModels: 156,
  pendingModeration: 23,
  totalDownloads: 45621,
  averageRating: 4.3,
  systemHealth: 98.5,
  storageUsed: 78.2
}

const recentActivity = [
  { id: 1, action: 'New user registered', user: 'john.doe@example.com', time: '2 minutes ago', type: 'user' },
  { id: 2, action: 'Model uploaded', user: 'artist@example.com', time: '15 minutes ago', type: 'model' },
  { id: 3, action: 'Content flagged for review', user: 'System', time: '1 hour ago', type: 'moderation' },
  { id: 4, action: 'User role updated', user: 'admin@example.com', time: '2 hours ago', type: 'admin' },
]

const quickActions = [
  { name: 'Manage Users', href: '/admin/users', icon: Users, color: 'bg-blue-500' },
  { name: 'Review Models', href: '/admin/models', icon: Database, color: 'bg-green-500' },
  { name: 'Content Moderation', href: '/admin/moderation', icon: AlertTriangle, color: 'bg-yellow-500' },
  { name: 'System Settings', href: '/admin/settings', icon: Activity, color: 'bg-purple-500' },
]

export default function AdminDashboard({ user, permissions }: AdminDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user.name?.split(' ')[0] || 'Admin'}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Here's what's happening with your platform today.
        </p>
      </div>

      {/* Stats grid */}
      {permissions.canViewAnalytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalUsers.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-green-600 dark:text-green-400">
                <TrendingUp className="w-4 h-4 mr-1" />
                <span>{stats.activeUsers} active</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Database className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">AI Models</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalModels}</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-yellow-600 dark:text-yellow-400">
                <Eye className="w-4 h-4 mr-1" />
                <span>{stats.pendingModeration} pending review</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Download className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Downloads</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.totalDownloads.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-blue-600 dark:text-blue-400">
                <Star className="w-4 h-4 mr-1" />
                <span>{stats.averageRating}/5 avg rating</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                <Activity className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">System Health</p>
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{stats.systemHealth}%</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${stats.systemHealth}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h2>
            <div className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.name}
                  href={action.href}
                  className="flex items-center p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className={`p-2 rounded-lg ${action.color}`}>
                    <action.icon className="w-4 h-4 text-white" />
                  </div>
                  <span className="ml-3 text-sm font-medium text-gray-900 dark:text-white">
                    {action.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Activity
              </h2>
              <Link 
                href="/admin/logs"
                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'user' ? 'bg-blue-500' :
                    activity.type === 'model' ? 'bg-green-500' :
                    activity.type === 'moderation' ? 'bg-yellow-500' :
                    'bg-purple-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      {permissions.canManageSystem && (
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            System Status
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-400">Database</p>
                <p className="text-xs text-green-600 dark:text-green-300">Operational</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/10 rounded-lg">
              <div>
                <p className="text-sm font-medium text-green-800 dark:text-green-400">API</p>
                <p className="text-xs text-green-600 dark:text-green-300">Operational</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </div>
            <div className="flex items-center justify-between p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg">
              <div>
                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-400">Storage</p>
                <p className="text-xs text-yellow-600 dark:text-yellow-300">{stats.storageUsed}% used</p>
              </div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
